import { NextRequest } from 'next/server';
import { privateJson as json, readLimited, sameOrigin, signedIn } from '@/lib/api';
import { profileFields, profileWrite } from '@/lib/profile';
import { isRole } from '@/lib/types';

type Context = { params: Promise<{ role: string }> };
export async function GET(_request: NextRequest, { params }: Context) {
  const { role } = await params;
  if (!isRole(role)) return json({ error: 'Unknown profile.' }, 404);
  try {
    const auth = await signedIn(); if (!auth) return json({ error: 'Please sign in.' }, 401);
    const { data, error } = await auth.client.from('user_profiles').select('*').eq('owner_id', auth.user.id).eq('role', role).maybeSingle();
    if (error) return json({ error: 'Account profile storage is unavailable. Your local details are preserved.' }, 503);
    if (!data) return json({ profile: null, revision: null, accountEmail: auth.user.email });
    const { owner_id: _owner, role: _role, revision, created_at: _created, updated_at: _updated, avatar_path, ...fields } = data;
    return json({ profile: { ...profileFields.parse(fields), avatar_path }, revision, accountEmail: auth.user.email });
  } catch { return json({ error: 'Could not load the account profile.' }, 503); }
}
export async function PUT(request: NextRequest, { params }: Context) {
  if (!sameOrigin(request)) return json({ error: 'Invalid request origin.' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return json({ error: 'JSON required.' }, 415);
  const { role } = await params; if (!isRole(role)) return json({ error: 'Unknown profile.' }, 404);
  try {
    const auth = await signedIn(); if (!auth) return json({ error: 'Please sign in.' }, 401);
    let parsed;
    try { parsed = profileWrite.parse(JSON.parse((await readLimited(request, 16000)).toString('utf8'))); }
    catch { return json({ error: 'Invalid profile. Check field lengths, contact details, timezone and HTTPS links.' }, 400); }
    const { profile, revision } = parsed;
    const row = { ...profile, owner_id: auth.user.id, role, revision: revision === null ? 0 : revision + 1, updated_at: new Date().toISOString() };
    const result = revision === null
      ? await auth.client.from('user_profiles').insert(row).select('revision,avatar_path').single()
      : await auth.client.from('user_profiles').update(row).eq('owner_id', auth.user.id).eq('role', role).eq('revision', revision).select('revision,avatar_path').maybeSingle();
    if (result.error?.code === '23505' || (!result.error && !result.data)) return json({ error: 'This profile changed elsewhere. Keep your text, then reload the saved profile before trying again.' }, 409);
    if (result.error) return json({ error: 'Profile could not be saved. Your edits remain in the form.' }, 503);
    return json({ profile: { ...profile, avatar_path: result.data!.avatar_path }, revision: result.data!.revision });
  } catch { return json({ error: 'Profile service is temporarily unavailable.' }, 503); }
}
