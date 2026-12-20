import { NextRequest } from 'next/server';
import { privateJson as json, readLimited, sameOrigin } from '@/lib/api';
import { serverSupabase } from '@/lib/supabase/server';
import { isRole, roles } from '@/lib/types';

function enabled(request: NextRequest) {
  return process.env.NODE_ENV === 'development' && process.env.ENABLE_DEMO_LOGIN === 'true' && ['127.0.0.1', 'localhost', '[::1]'].includes(request.nextUrl.hostname);
}
export async function GET(request: NextRequest) { return json({ enabled: enabled(request) && roles.every(role => !!process.env[`DEMO_${role.toUpperCase()}_PASSWORD`]) }); }
export async function POST(request: NextRequest) {
  if (!enabled(request)) return json({ error: 'Demo account login is available only on this local development server.' }, 404);
  if (!sameOrigin(request)) return json({ error: 'Invalid request origin.' }, 403);
  try {
    const { role } = JSON.parse((await readLimited(request, 1000)).toString('utf8'));
    if (!isRole(role)) return json({ error: 'Unknown demo account.' }, 400);
    const email = process.env[`DEMO_${role.toUpperCase()}_EMAIL`]; const password = process.env[`DEMO_${role.toUpperCase()}_PASSWORD`];
    const client = await serverSupabase();
    if (!client || !email || !password) return json({ error: 'The demo accounts have not been provisioned.' }, 503);
    const result = await client.auth.signInWithPassword({ email, password });
    if (result.error || result.data.user?.app_metadata.sosh_demo !== 'v1') { await client.auth.signOut(); return json({ error: 'Demo login failed.' }, 401); }
    return json({ path: `/app/${role}/dashboard` });
  } catch { return json({ error: 'Unable to sign in to the demo account.' }, 503); }
}
