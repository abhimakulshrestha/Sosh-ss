import { NextRequest, NextResponse } from 'next/server';
import { serverSupabase } from '@/lib/supabase/server';
import { isRole } from '@/lib/types';
import { isWorkspaceData } from '@/lib/workspace-state';

type Context = { params: Promise<{ role: string }> };
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });

export async function GET(_request: NextRequest, { params }: Context) {
  const { role } = await params;
  if (!isRole(role)) return json({ error: 'Unknown workspace.' }, 404);
  const client = await serverSupabase();
  const user = client ? (await client.auth.getUser()).data.user : null;
  if (!client || !user) return json({ error: 'Please sign in again.' }, 401);
  const { data, error } = await client.from('workspace_drafts').select('data,revision').eq('owner_id', user.id).eq('role', role).maybeSingle();
  if (error) return json({ error: 'Unable to load cloud draft. Your local work is unchanged.' }, 503);
  if (data && !isWorkspaceData(data.data)) return json({ error: 'This cloud draft is not compatible with this version.' }, 422);
  return json(data || { data: null, revision: null });
}

export async function POST(request: NextRequest, { params }: Context) {
  // Next normalizes loopback names in nextUrl; Host preserves the browser's actual origin.
  if (request.headers.get('origin') !== `${request.nextUrl.protocol}//${request.headers.get('host')}`) return json({ error: 'Invalid request origin.' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return json({ error: 'JSON required.' }, 415);
  const { role } = await params;
  if (!isRole(role)) return json({ error: 'Unknown workspace.' }, 404);
  const client = await serverSupabase();
  const user = client ? (await client.auth.getUser()).data.user : null;
  if (!client || !user) return json({ error: 'Please sign in again.' }, 401);
  const reader = request.body?.getReader();
  if (!reader) return json({ error: 'Missing draft.' }, 400);
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > 220000) { await reader.cancel(); return json({ error: 'Draft is too large. Export it before reducing its size.' }, 413); }
    chunks.push(value);
  }
  let body;
  try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { return json({ error: 'Invalid JSON.' }, 400); }
  if (!body || !isWorkspaceData(body.data) || !(body.revision === null || (Number.isSafeInteger(body.revision) && body.revision >= 0 && body.revision < 2147483647))) return json({ error: 'Invalid workspace draft.' }, 400);
  const revision = body.revision === null ? 0 : body.revision + 1;
  const row = { owner_id: user.id, role, data: body.data, revision, updated_at: new Date().toISOString() };
  // The revision predicate makes concurrent saves atomic; a conflict never overwrites newer work.
  const result = body.revision === null
    ? await client.from('workspace_drafts').insert(row).select('revision').single()
    : await client.from('workspace_drafts').update(row).eq('owner_id', user.id).eq('role', role).eq('revision', body.revision).select('revision').maybeSingle();
  if (result.error?.code === '23505' || (!result.error && !result.data)) return json({ error: 'The cloud draft changed elsewhere. Export your local work, then restore the cloud copy before saving again.' }, 409);
  if (result.error) return json({ error: 'Cloud save failed. Your local draft is still available.' }, 503);
  return json({ revision });
}
