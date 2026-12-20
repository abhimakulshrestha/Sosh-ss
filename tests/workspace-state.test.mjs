import test from 'node:test';
import assert from 'node:assert/strict';
import { isWorkspaceData, normalizeWorkspace } from '../apps/web/src/lib/workspace-state.ts';
import { initialData, resetSample } from '../apps/web/src/lib/sample-data.ts';

test('each role starts with a valid independent workspace', () => {
  for (const role of ['creator', 'brand', 'manager']) assert.equal(isWorkspaceData(initialData(role)), true);
  const first = initialData('creator'); first.projects[0].title = 'Changed';
  assert.notEqual(first.projects[0].title, initialData('creator').projects[0].title);
});
test('rejects malformed or out-of-range drafts at the trust boundary', () => {
  for (const invalid of [null, [], {}, { projects: [] }]) assert.equal(isWorkspaceData(invalid), false);
  for (const mutation of [
    d => { d.projects[0].status = 'paid'; },
    d => { d.projects[0].budget = -1; },
    d => { d.projects[0].progress = 101; },
    d => { d.projects[0].budget = NaN; },
    d => { d.profile = null; },
    d => { d.messages.maya[0].text = 'a'.repeat(4001); },
    d => { d.messages.maya[0].mine = 'yes'; },
    d => { d.messages = []; },
    d => { d.projects = Array(101).fill(d.projects[0]); },
    d => { d.projects[0].offer = 'missing pieces'; },
    d => { d.projects[0].offer.revisions = 3; },
    d => { d.projects[0].offer.territory = 'x'.repeat(241); },
  ]) { const draft = initialData('creator'); mutation(draft); assert.equal(isWorkspaceData(draft), false); }
});
test('old drafts without an offer checklist still load', () => {
  const draft = initialData('creator');
  delete draft.projects[0].offer;
  assert.equal(isWorkspaceData(draft), true);
  const partial = initialData('brand');
  partial.projects[1].offer = { deliverable: 'One film' };
  assert.equal(isWorkspaceData(partial), true);
  const normalized = normalizeWorkspace(draft);
  assert.equal(normalized.projects[0].offer.revisions, '1');
  assert.equal(normalized.projects[0].offer.usageWindow, 'Not agreed');
  assert.equal(normalized.projects[1].offer.deliverable, initialData('creator').projects[1].offer.deliverable);
});
test('sample reset keeps the edited profile and restores that role', () => {
  const profile = { name: 'Kept Name', bio: 'Kept bio', country: 'India', specialty: 'Editing' };
  const brand = resetSample('brand', profile);
  const manager = resetSample('manager', profile);
  assert.equal(brand.profile.name, 'Kept Name');
  assert.equal(manager.profile.specialty, 'Editing');
  assert.notEqual(brand.projects[0].id, initialData('creator').projects[0].id);
  assert.notEqual(manager.projects[0].id, brand.projects[0].id);
  assert.equal(isWorkspaceData(brand), true);
  assert.equal(isWorkspaceData(manager), true);
});
