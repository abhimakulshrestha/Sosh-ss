import { NextRequest } from 'next/server';
import { privateJson as json, readLimited, sameOrigin, signedIn } from '@/lib/api';
import { prepareAvatar } from '@/lib/avatar';
import { avatarOwned } from '@/lib/profile';
import { isRole } from '@/lib/types';

export const runtime = 'nodejs';
type Context = { params: Promise<{ role: string }> };
export async function GET(_request: NextRequest, { params }: Context) {
  const { role } = await params; if (!isRole(role)) return json({ error: 'Not found.' }, 404);
  try {
    const auth = await signedIn(); if (!auth) return json({ error: 'Please sign in.' }, 401);
    const { data, error } = await auth.client.from('user_profiles').select('avatar_path').eq('owner_id', auth.user.id).eq('role', role).maybeSingle();
    if (error) return json({ error: 'Photo unavailable.' }, 503);
    if (!data?.avatar_path || !avatarOwned(data.avatar_path, auth.user.id, role)) return json({ error: 'No photo.' }, 404);
    const image = await auth.client.storage.from('profile-photos').download(data.avatar_path);
    if (image.error) return json({ error: 'Photo unavailable.' }, 404);
    return new Response(image.data, { headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' } });
  } catch { return json({ error: 'Photo service is temporarily unavailable.' }, 503); }
}
async function change(request: NextRequest, context: Context, remove: boolean) {
  if (!sameOrigin(request)) return json({ error: 'Invalid request origin.' }, 403);
  const { role } = await context.params; if (!isRole(role)) return json({ error: 'Unknown profile.' }, 404);
  const revisionText = request.headers.get('if-match');
  if (!revisionText || !/^\d{1,10}$/.test(revisionText) || Number(revisionText) >= 2147483647) return json({ error: 'Save your profile first, then upload a photo.' }, 400);
  try {
    const auth = await signedIn(); if (!auth) return json({ error: 'Please sign in.' }, 401);
    const { data: current, error } = await auth.client.from('user_profiles').select('avatar_path,revision').eq('owner_id', auth.user.id).eq('role', role).maybeSingle();
    if (error) return json({ error: 'Photo storage is unavailable.' }, 503);
    if (!current || current.revision !== Number(revisionText)) return json({ error: 'The profile changed. Reload it before changing the photo.' }, 409);
    let path: string | null = null;
    if (!remove) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(request.headers.get('content-type') || '')) return json({ error: 'Choose a JPEG, PNG or WebP photo.' }, 415);
      let bytes; try { bytes = await prepareAvatar(await readLimited(request, 5 * 1024 * 1024)); } catch { return json({ error: 'Invalid image. Use a still JPEG, PNG or WebP under 5 MB and 20 megapixels.' }, 400); }
      path = `${auth.user.id}/${role}/${crypto.randomUUID()}.webp`;
      const uploaded = await auth.client.storage.from('profile-photos').upload(path, bytes, { contentType: 'image/webp', upsert: false });
      if (uploaded.error) return json({ error: 'Photo upload failed. The previous photo is unchanged.' }, 503);
    }
    const updated = await auth.client.from('user_profiles').update({ avatar_path: path, revision: current.revision + 1, updated_at: new Date().toISOString() }).eq('owner_id', auth.user.id).eq('role', role).eq('revision', current.revision).select('revision,avatar_path').maybeSingle();
    if (updated.error || !updated.data) {
      if (path) await auth.client.storage.from('profile-photos').remove([path]);
      return json({ error: 'The photo could not be attached. Reload the profile before trying again.' }, updated.error ? 503 : 409);
    }
    let cleanupPending = false;
    if (current.avatar_path && avatarOwned(current.avatar_path, auth.user.id, role)) { const old = await auth.client.storage.from('profile-photos').remove([current.avatar_path]); cleanupPending = !!old.error; }
    return json({ ...updated.data, cleanupPending });
  } catch { return json({ error: 'Photo service is temporarily unavailable.' }, 503); }
}
export async function PUT(request: NextRequest, context: Context) { return change(request, context, false); }
export async function DELETE(request: NextRequest, context: Context) { return change(request, context, true); }
