// Explicit quota-consuming check through the authenticated API and shared usage meter.
import assert from 'node:assert/strict';
import { initialData } from '../apps/web/src/lib/sample-data.ts';
import { projectContext } from '../apps/web/src/lib/ai/state.ts';
const base = 'http://127.0.0.1:3000';
const login = await fetch(base + '/api/demo-login', { method: 'POST', headers: { Origin: base, 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'creator' }) });
assert.equal(login.status, 200, 'Local demo login must be enabled');
const cookie = login.headers.getSetCookie().map(value => value.split(';')[0]).join('; ');
const data = initialData('creator');
for (const [task, agent] of [['profile', false], ['brief', false], ['plan', true]]) {
  const input = { task, role: 'creator', language: 'English', preferences: '', reference: '', prompt: 'Use only this fictional fixture. Keep the result short. Read the selected brief tool before preparing a plan if tools are available.', context: { projects: [projectContext(data.projects[0])], profile: data.profile, notes: [], events: [], candidates: [] } };
  const response = await fetch(base + '/api/ai', { method: 'POST', headers: { Cookie: cookie, Origin: base, 'Content-Type': 'application/json' }, body: JSON.stringify({ id: crypto.randomUUID(), consent: true, agent, input }), signal: AbortSignal.timeout(60000) });
  assert.equal(response.status, 200, `Authenticated ${task} request failed (${response.status})`);
  const output = await response.json(); assert.ok(output.result.title); assert.ok(output.steps.length <= (agent ? 3 : 1));
  console.log(JSON.stringify({ task, agent, model: output.model, valid: true, steps: output.steps, usage: output.usage }));
}
