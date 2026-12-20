// Explicit local provisioning tool. Admin credentials are read into memory and never written to the app or logs.
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { randomBytes, randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import { initialData } from '../apps/web/src/lib/sample-data.ts';
import { profileFields } from '../apps/web/src/lib/profile.ts';
const require = createRequire(new URL('../apps/web/package.json', import.meta.url));
const { createClient } = require('@supabase/supabase-js');
const sharp = require('sharp');

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
if (url !== 'https://usjsmmcuecrusremvhwi.supabase.co') throw new Error('Unexpected project. Refusing to provision accounts.');
const envPath = new URL('../apps/web/.env.local', import.meta.url);
function saveEnv(key, value) {
  let source = readFileSync(envPath, 'utf8'); const pattern = new RegExp('^' + key + '=.*$', 'm');
  source = pattern.test(source) ? source.replace(pattern, key + '=' + value) : source.trimEnd() + '\n' + key + '=' + value + '\n';
  writeFileSync(envPath, source);
}
try {
  const raw = execSync('npx --yes supabase@2.122.0 projects api-keys --project-ref usjsmmcuecrusremvhwi --reveal --output json', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 60000 });
  const payload = JSON.parse(raw); const keys = Array.isArray(payload) ? payload : payload.api_keys || payload.apiKeys || payload.keys || payload.data;
  if (!Array.isArray(keys)) throw new Error('Unrecognized CLI response. No keys were logged.');
  const adminKey = keys.find(key => key.name === 'service_role')?.api_key || keys.find(key => key.type === 'secret')?.api_key;
  if (!adminKey) throw new Error('No server admin key available. No keys were logged.');
  const admin = createClient(url, adminKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const listed = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (listed.error) throw new Error('Cannot inspect demo account names.');
  for (const [role, name, color] of [['creator', 'Maya Chen — Creator demo', '#a68dc9'], ['brand', 'Aura Studio — Brand demo', '#d5aa90'], ['manager', 'Orbit Creative — Manager demo', '#92b5a9']]) {
    const email = `${role}@soshss-demo.example`; const prefix = `DEMO_${role.toUpperCase()}`;
    let user = listed.data.users.find(user => user.email === email);
    let password = process.env[`${prefix}_PASSWORD`]; let created = false;
    if (user && user.app_metadata.sosh_demo !== 'v1') throw new Error('Existing account is not a managed demo; refusing to change it.');
    if (!user) {
      password = randomBytes(30).toString('base64url');
      const result = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: name, role }, app_metadata: { sosh_demo: 'v1' } });
      if (result.error) throw new Error(`Could not create ${role} demo account (${result.error.code || result.error.status}).`);
      user = result.data.user; created = true;
    } else if (!password) {
      password = randomBytes(30).toString('base64url');
      const result = await admin.auth.admin.updateUserById(user.id, { password });
      if (result.error) throw new Error('Could not recover the managed demo login.');
    }
    saveEnv(`${prefix}_EMAIL`, email); saveEnv(`${prefix}_PASSWORD`, password);
    if (created) {
      const profile = profileFields.parse({ ...initialData(role).profile, name, city: 'Mumbai', timezone: 'Asia/Kolkata', languages: ['English', 'Hindi'], industries: ['Lifestyle', 'Technology'], services: role === 'creator' ? ['Short-form video', 'Photography'] : role === 'brand' ? ['Product storytelling', 'UGC campaigns'] : ['Campaign management', 'Creator coordination'], availability: 'open', company: role === 'creator' ? '' : name, bio: 'Fictional demo profile for testing sosh’ss. No real person, offer or commercial agreement is represented.' });
      const avatar_path = `${user.id}/${role}/${randomUUID()}.webp`;
      const photo = await sharp({ create: { width: 512, height: 512, channels: 3, background: color } }).webp().toBuffer();
      const uploaded = await admin.storage.from('profile-photos').upload(avatar_path, photo, { contentType: 'image/webp' });
      if (uploaded.error) throw new Error('Demo photo upload failed.');
      const saved = await admin.from('user_profiles').update({ ...profile, avatar_path, revision: 1 }).eq('owner_id', user.id).eq('role', role);
      if (saved.error) throw new Error('Demo profile seed failed.');
      const data = initialData(role); data.profile = { ...profile, avatar_path };
      const workspace = await admin.from('workspace_drafts').insert({ owner_id: user.id, role, data });
      if (workspace.error) throw new Error('Demo workspace seed failed.');
    }
    console.log(JSON.stringify({ role, email, created, passwords: 'stored only in ignored local env file' }));
  }
  saveEnv('ENABLE_DEMO_LOGIN', 'true');
} catch (error) {
  // Never print an exec error: it can include secret CLI stdout.
  console.error(error?.stdout || error?.stderr ? 'Supabase CLI credential lookup failed. No credentials were logged.' : String(error.message).slice(0, 240));
  process.exitCode = 1;
}
