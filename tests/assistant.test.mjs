import test from 'node:test';
import assert from 'node:assert/strict';
import { initialData, people } from '../apps/web/src/lib/sample-data.ts';
import { isWorkspaceData } from '../apps/web/src/lib/workspace-state.ts';
import { contextCurrent, projectContext, applyProposal, rememberRun, undoEdit } from '../apps/web/src/lib/ai/state.ts';
import { inputSchema, taskNames, sourcesFor, validateResult, emptyAssistant } from '../apps/web/src/lib/ai/schema.ts';
import { localAssist, checkBrief } from '../apps/web/src/lib/ai/local.ts';
import { selectedTools, runModel } from '../apps/web/src/lib/ai/model.ts';
import { modelRoute } from '../apps/web/src/lib/ai/routing.ts';
import { MockLanguageModelV4 } from '../apps/web/node_modules/ai/dist/test/index.js';

function input(task = 'brief', role = 'creator') {
  const data = initialData(role);
  return { task, role, prompt: 'Help me prepare this draft.', reference: '', language: 'English', preferences: '', context: { projects: [projectContext(data.projects[0])], profile: data.profile, notes: [], events: [], candidates: people.map(({ id, name, category, country, description, platform, price }) => ({ id, name, category, country, description, platform, price })) } };
}
function run(task = 'plan') { const request = input(task); return { id: crypto.randomUUID(), createdAt: new Date().toISOString(), task, engine: 'local', input: request, result: localAssist(request), steps: ['Local checks'], applied: [] }; }
const usage = { inputTokens: { total: 10, noCache: 10, cacheRead: undefined, cacheWrite: undefined }, outputTokens: { total: 20, text: 20, reasoning: undefined } };
function completion(result) { return { content: [{ type: 'text', text: JSON.stringify(result) }], finishReason: { unified: 'stop', raw: undefined }, usage, warnings: [] }; }

test('routing selects an economical model by task and never accepts a client-selected model', () => {
  for (const task of Object.keys(taskNames)) {
    assert.equal(modelRoute(task, false, {}).model, ['brief', 'scope', 'report', 'plan'].includes(task) ? 'gemini-3.5-flash-lite' : 'gemini-3.1-flash-lite');
    assert.equal(modelRoute(task, true, {}).model, 'gemini-3.5-flash-lite');
  }
  assert.equal(modelRoute('reply', false, { GEMINI_ECONOMY_MODEL: 'server-economy' }).model, 'server-economy');
  assert.equal(inputSchema.safeParse({ ...input(), model: 'expensive-model' }).success, false);
});

test('every local task works for all roles with explicit limits and valid sources', () => {
  for (const role of ['creator', 'brand', 'manager']) for (const task of Object.keys(taskNames)) {
    const request = input(task, role);
    const result = localAssist(request);
    assert.equal(validateResult(result, request).title, taskNames[task]);
    assert.match(result.summary, /No model was called/);
  }
});
test('missing and malformed dates/rights are unknown; checking never fabricates values', () => {
  const request = input(); request.context.projects[0].offer.territory = 'Not agreed';
  for (const date of ['Nov 08', '2026-02-31', 'not set']) { request.context.projects[0].due = date; assert.ok(checkBrief(request.context.projects[0]).includes('unambiguous due date with year')); }
  request.context.projects[0].due = '2026-11-08'; assert.ok(!checkBrief(request.context.projects[0]).includes('unambiguous due date with year'));
  const original = structuredClone(request); localAssist(request); assert.deepEqual(request, original);
  assert.ok(checkBrief(request.context.projects[0]).includes('territory'));
});
test('empty contexts do not fabricate briefs, people or translations', () => {
  for (const task of Object.keys(taskNames)) { const request = input(task); request.context = { projects: [], profile: null, notes: [], events: [], candidates: [] }; const result = localAssist(request); assert.equal(result.matches.length, 0); assert.equal(result.tasks.length, 0); }
  assert.match(localAssist(input('translate')).findings[0].text, /does not translate/);
});
test('malformed context, oversized notes and unknown task fields are rejected', () => {
  assert.equal(inputSchema.safeParse({ ...input(), task: 'send-payment' }).success, false);
  assert.equal(inputSchema.safeParse({ ...input(), credentials: 'secret' }).success, false);
  const request = input(); request.context.notes = [{ id: 'test', text: 'x'.repeat(4001), mine: true, time: 'now' }]; assert.equal(inputSchema.safeParse(request).success, false);
});
test('results cannot cite unseen records or edit an unselected project', () => {
  const request = input(); const result = localAssist(request);
  result.findings = [{ kind: 'fact', text: 'Secret', sources: ['project:another-client'] }]; assert.throws(() => validateResult(result, request));
  result.findings = [{ kind: 'fact', text: 'Unsupported', sources: [] }]; assert.throws(() => validateResult(result, request));
  result.findings = []; result.edit = { target: 'description', projectId: 'another-client', before: '', after: 'changed' }; assert.throws(() => validateResult(result, request));
});
test('source snapshots become stale after edits or deletion', () => {
  const data = initialData('creator'); const request = input(); assert.equal(contextCurrent(request, data), true);
  data.projects[0].description += ' Changed'; assert.equal(contextCurrent(request, data), false);
  data.projects = []; assert.equal(contextCurrent(request, data), false);
});
test('applying private tasks is scoped, idempotent, persistent and does not assign or send', () => {
  const before = initialData('creator'); const proposal = run(); const applied = applyProposal(before, proposal, 'tasks');
  assert.equal(applied.data.assistant.tasks.length, 1); assert.deepEqual(applied.data.messages, before.messages); assert.deepEqual(applied.data.projects, before.projects);
  assert.equal(isWorkspaceData(applied.data), true); assert.throws(() => applyProposal(applied.data, applied.run, 'tasks'), /already/);
  assert.throws(() => applyProposal(applied.data, proposal, 'tasks'), /already/);
});
test('stale/expired proposals cannot write and an edit preserves unrelated fields', () => {
  const data = initialData('creator'); const proposal = run('brief');
  proposal.result.edit = { target: 'description', projectId: data.projects[0].id, before: data.projects[0].description, after: 'Reviewed description.' };
  const applied = applyProposal(data, proposal, 'edit'); assert.equal(applied.data.projects[0].description, 'Reviewed description.'); assert.equal(applied.data.projects[0].budget, data.projects[0].budget);
  assert.throws(() => applyProposal(applied.data, proposal, 'edit'), /changed/);
  assert.throws(() => applyProposal(data, proposal, 'edit', Date.now() + 31 * 60000), /expired/);
});
test('history is opt-in, bounded, validates on reload, and preserves old workspace compatibility', () => {
  const data = initialData('creator'); assert.equal(rememberRun(data, run()), data);
  data.assistant = { ...emptyAssistant(), remember: true };
  let next = data; for (let i = 0; i < 5; i++) next = rememberRun(next, run());
  assert.equal(next.assistant.history.length, 3); assert.equal(isWorkspaceData(JSON.parse(JSON.stringify(next))), true);
  next.assistant.history[0].result.edit = { target: 'permissions' }; assert.equal(isWorkspaceData(next), false);
  assert.equal(isWorkspaceData(initialData('creator')), true);
});

test('undo restores only an applied field and refuses to replace newer work', () => {
  const data = initialData('creator'); const proposal = run('profile');
  proposal.result.edit = { target: 'bio', projectId: null, before: data.profile.bio, after: 'Reviewed biography.' };
  const applied = applyProposal(data, proposal, 'edit');
  applied.data.projects[0].budget = 555;
  const undone = undoEdit(applied.data, applied.run);
  assert.equal(undone.profile.bio, data.profile.bio); assert.equal(undone.projects[0].budget, 555);
  applied.data.profile.bio = 'A newer edit'; assert.throws(() => undoEdit(applied.data, applied.run), /newer work/);
  assert.throws(() => undoEdit(data, proposal), /no applied/);
});
test('matching uses category evidence and marks sample availability unknown', () => {
  const result = localAssist(input('matching')); assert.equal(result.matches[0].personId, 'aura'); assert.match(result.matches[0].reason, /unknown/);
  const brand = localAssist(input('matching', 'brand')); assert.equal(brand.matches[0].personId, 'maya');
});
test('reports reject mixed clients and tools cannot read an injected source ID', async () => {
  const request = input('report'); request.context.projects = initialData('creator').projects.map(projectContext); assert.throws(() => localAssist(request), /one client/);
  const tools = selectedTools(input()); await assert.rejects(() => tools.readSelectedSource.execute({ sourceId: 'other-client-private' }), /outside/);
  await assert.rejects(() => tools.checkSelectedBrief.execute({ projectId: 'outside' }), /outside/);
  assert.equal(Object.keys(tools).some(name => /send|pay|delete|publish/i.test(name)), false);
});
test('Gemini path accepts structured mock output without a real provider call', async () => {
  const request = input('summary'); const result = localAssist(request);
  const model = new MockLanguageModelV4({ doGenerate: async () => completion(result) });
  const response = await runModel(model, request, false, new AbortController().signal);
  assert.equal(response.result.title, result.title); assert.equal(response.usage.input, 10); assert.equal(response.steps.length, 1);
});
test('agent can use an allowed read tool and return a proposal without mutating sources', async () => {
  const request = input('plan'); const original = structuredClone(request); let step = 0;
  const model = new MockLanguageModelV4({ doGenerate: async () => ++step === 1 ? { content: [{ type: 'tool-call', toolCallId: 'read-1', toolName: 'checkSelectedBrief', input: JSON.stringify({ projectId: request.context.projects[0].id }) }], finishReason: { unified: 'tool-calls', raw: undefined }, usage, warnings: [] } : completion(localAssist(request)) });
  const response = await runModel(model, request, true, new AbortController().signal);
  assert.equal(step, 2); assert.match(response.steps[0], /checkSelectedBrief/); assert.deepEqual(request, original);
});
test('model citation failures and changed translation numbers/currencies fail closed', async () => {
  const request = input('translate'); request.reference = 'USD 150 due 2026-11-02.';
  const result = localAssist(request); result.draft = 'EUR 150 due 2026-02-11.';
  const model = new MockLanguageModelV4({ doGenerate: async () => completion(result) });
  await assert.rejects(() => runModel(model, request, false, new AbortController().signal), /Translation changed/);
  const bad = localAssist(input()); bad.findings = [{ kind: 'fact', text: 'Leak', sources: ['private'] }];
  await assert.rejects(() => runModel(new MockLanguageModelV4({ doGenerate: async () => completion(bad) }), input(), false, new AbortController().signal), /outside/);
});

test('agent stops at three model calls and fails without a complete proposal', async () => {
  const request = input('brief'); let calls = 0;
  const model = new MockLanguageModelV4({ doGenerate: async () => {
    calls++;
    return { content: [{ type: 'tool-call', toolCallId: `read-${calls}`, toolName: 'checkSelectedBrief', input: JSON.stringify({ projectId: request.context.projects[0].id }) }], finishReason: { unified: 'tool-calls', raw: undefined }, usage, warnings: [] };
  } });
  await assert.rejects(() => runModel(model, request, true, new AbortController().signal));
  assert.equal(calls, 3);
});

test('unscoped client report sources and cancelled calls never reach the model', async () => {
  let calls = 0; const model = new MockLanguageModelV4({ doGenerate: async () => { calls++; return completion(localAssist(input())); } });
  const request = input('report'); request.context.events = ['Another client private note'];
  await assert.rejects(() => runModel(model, request, true, new AbortController().signal), /unscoped/);
  const cancelled = new AbortController(); cancelled.abort();
  await assert.rejects(() => runModel(model, input(), false, cancelled.signal));
  assert.equal(calls, 0);
});
