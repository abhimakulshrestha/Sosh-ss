// Explicit local integration check: only the provisioned fictional demo accounts are modified.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
const require = createRequire(new URL('../apps/web/package.json', import.meta.url));
const sharp = require('sharp');
const base = 'http://127.0.0.1:3000';
let checks = 0;
for (const role of ['creator', 'brand', 'manager']) {
  const login = await fetch(`${base}/api/demo-login`, { method: 'POST', headers: { Origin: base, 'Content-Type': 'application/json' }, body: JSON.stringify({ role }) });
  assert.equal(login.status, 200, `${role} login`);
  const cookie = login.headers.getSetCookie().map(value => value.split(';')[0]).join('; ');
  assert.ok(cookie); checks++;
  const request = (path, init = {}) => fetch(base + path, { ...init, headers: { Cookie: cookie, Origin: base, ...init.headers } });
  const url = `/api/profile/${role}`;
  const response = await request(url); assert.equal(response.status, 200);
  const original = await response.json(); assert.equal(original.accountEmail, `${role}@soshss-demo.example`); assert.ok(original.profile.avatar_path); checks++;
  const { avatar_path, ...fields } = original.profile;
  const put = (profile, revision) => request(url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ profile, revision }) });
  const edited = await put({ ...fields, city: 'Demo verification city' }, original.revision); assert.equal(edited.status, 200);
  const saved = await edited.json(); assert.equal(saved.profile.city, 'Demo verification city'); checks++;
  try {
    assert.equal((await put(fields, original.revision)).status, 409); checks++;
    const reload = await (await request(url)).json(); assert.equal(reload.profile.city, 'Demo verification city'); checks++;
  } finally { assert.equal((await put(fields, saved.revision)).status, 200, 'Restore fictional profile fields'); }
  const avatar = await request(`${url}/avatar`); assert.equal(avatar.status, 200); assert.match(avatar.headers.get('content-type'), /image\/webp/);
  const metadata = await sharp(Buffer.from(await avatar.arrayBuffer())).metadata(); assert.equal(metadata.width, 512); checks++;
  const workspace = await request(`/api/workspace/${role}`); assert.equal(workspace.status, 200); assert.ok((await workspace.json()).data.projects.length); checks++;
  assert.equal((await request(url, { method: 'PUT', headers: { Origin: 'https://example.invalid', 'Content-Type': 'application/json' }, body: '{}' })).status, 403); checks++;
}
assert.equal((await fetch(base + '/api/profile/creator')).status, 401); checks++;
assert.equal((await fetch(base + '/api/profile/creator/avatar')).status, 401); checks++;
await mkdir(new URL('../artifacts/', import.meta.url), { recursive: true });
await writeFile(new URL('../artifacts/demo-avatar.png', import.meta.url), await sharp({ create: { width: 800, height: 600, channels: 3, background: '#a68bea' } }).png().toBuffer());
console.log(`${checks} authenticated account, persistence, conflict, photo and origin checks passed. Fictional fields restored.`);
