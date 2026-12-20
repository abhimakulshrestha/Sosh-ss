import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { profileFields, profileWrite, profileContext, avatarOwned } from '../apps/web/src/lib/profile.ts';
import { prepareAvatar } from '../apps/web/src/lib/avatar.ts';
import { isWorkspaceData } from '../apps/web/src/lib/workspace-state.ts';
import { contextCurrent } from '../apps/web/src/lib/ai/state.ts';
import { initialData } from '../apps/web/src/lib/sample-data.ts';
import { reserveSharedUsage, UsageLimitError } from '../apps/web/src/lib/ai/shared-usage.ts';
const require = createRequire(new URL('../apps/web/package.json', import.meta.url));
const sharp = require('sharp');

test('profile fields remain compatible with old drafts and validate optional details', () => {
  const data = initialData('creator'); const profile = profileFields.parse(data.profile);
  assert.equal(profile.availability, 'unspecified'); assert.equal(isWorkspaceData({ ...data, profile }), true);
  for (const bad of [{ contact_email: 'not-email' }, { website: 'javascript:alert(1)' }, { website: 'https://user:password@example.com' }, { timezone: 'Mars/Center' }, { languages: Array(21).fill('English') }, { socials: [{ platform: 'test', url: 'http://example.com' }] }]) assert.equal(profileFields.safeParse({ ...profile, ...bad }).success, false);
  assert.equal(profileWrite.safeParse({ profile: { ...profile, owner_id: crypto.randomUUID() }, revision: 0 }).success, false);
  assert.equal(profileWrite.safeParse({ profile: { ...profile, avatar_path: 'another-user/photo.webp' }, revision: 0 }).success, false);
  assert.equal(profileWrite.safeParse({ profile, revision: -1 }).success, false);
});
test('AI profile context excludes contact details, social links, photo and location extras', () => {
  const data = initialData('creator'); data.profile = { ...profileFields.parse(data.profile), contact_email: 'private@example.com', contact_phone: '+91 1234567890', city: 'Private city', avatar_path: 'private/photo.webp' };
  const context = profileContext(data.profile);
  assert.deepEqual(Object.keys(context), ['name', 'bio', 'country', 'specialty']);
  assert.equal(JSON.stringify(context).includes('private'), false);
  const input = { context: { projects: [], profile: context, notes: [], events: [] } };
  assert.equal(contextCurrent(input, data), true); data.profile.contact_phone = ''; assert.equal(contextCurrent(input, data), true);
  data.profile.bio += ' edited'; assert.equal(contextCurrent(input, data), false);
});
test('photo paths are restricted to the current user and role', () => {
  const owner = crypto.randomUUID(); const path = `${owner}/creator/${crypto.randomUUID()}.webp`;
  assert.equal(avatarOwned(path, owner, 'creator'), true);
  assert.equal(avatarOwned(path, crypto.randomUUID(), 'creator'), false);
  assert.equal(avatarOwned(path, owner, 'brand'), false);
  assert.equal(avatarOwned(`${owner}/creator/../../other.webp`, owner, 'creator'), false);
});
test('photo processing decodes and re-encodes images, resizes and strips metadata', async () => {
  const source = await sharp({ create: { width: 900, height: 600, channels: 3, background: '#a18ac3' } }).withMetadata({ exif: { IFD0: { Artist: 'Fixture metadata' } } }).jpeg().toBuffer();
  const bytes = await prepareAvatar(source); const info = await sharp(bytes).metadata();
  assert.equal(info.format, 'webp'); assert.equal(info.width, 512); assert.equal(info.height, 512); assert.equal(info.exif, undefined); assert.equal(info.icc, undefined);
  await assert.rejects(() => prepareAvatar(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>')), /Unsupported/);
  await assert.rejects(() => prepareAvatar(Buffer.alloc(5 * 1024 * 1024 + 1)), /5 MB/);
  await assert.rejects(() => prepareAvatar(Buffer.from([255,216,255,0,0])));
});
test('shared usage reserves before calls, finishes by ID and fails closed on meter errors', async () => {
  const seen = []; const client = { rpc: async (name, args) => { seen.push({ name, args }); return { error: null }; } };
  const id = crypto.randomUUID(); const finish = await reserveSharedUsage(client, id, true); await finish();
  assert.deepEqual(seen, [{ name: 'reserve_ai_usage', args: { p_request: id, p_agent: true } }, { name: 'finish_ai_usage', args: { p_request: id } }]);
  await assert.rejects(() => reserveSharedUsage({ rpc: async () => ({ error: { code: 'P0001', message: 'Daily model-step allowance reached' } }) }, id, false), UsageLimitError);
  await assert.rejects(() => reserveSharedUsage({ rpc: async () => ({ error: { code: 'PGRST202', message: 'Private database detail' } }) }, id, false), /Shared usage meter unavailable/);
});
import { workspaceContent } from '../apps/web/src/lib/workspace-state.ts';
test('cloud comparison ignores JSONB key order and profile hydration, but preserves workspace edits', () => {
  const one = { projects: [{ id: 'one', title: 'Draft' }], saved: [], profile: { name: 'Local' } };
  const two = { profile: { name: 'Account' }, saved: [], projects: [{ title: 'Draft', id: 'one' }] };
  assert.equal(workspaceContent(one), workspaceContent(two));
  two.projects[0].title = 'Edited';
  assert.notEqual(workspaceContent(one), workspaceContent(two));
});
