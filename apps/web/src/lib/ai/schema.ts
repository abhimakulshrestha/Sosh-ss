import { z } from 'zod';

export const taskNames = {
  brief: 'Check and improve a brief', pitch: 'Draft a pitch', profile: 'Improve a profile',
  summary: 'Summarize a project', matching: 'Explain profile matches', creative: 'Develop creative ideas',
  reply: 'Draft a reply', translate: 'Translate selected text', scope: 'Compare scope changes',
  report: 'Prepare a client report', plan: 'Prepare next steps', search: 'Understand a search',
  digest: 'Summarize updates', help: 'Get product help',
} as const;
export type AssistTask = keyof typeof taskNames;
const short = z.string().max(240);
const id = z.string().min(1).max(100).regex(/^[\w:-]+$/);
const offerSchema = z.object({ deliverable: short, revisions: short, usageWindow: short, territory: short }).strict();
export const contextSchema = z.object({
  projects: z.array(z.object({
    id, title: z.string().max(100), brand: z.string().max(80), category: short,
    status: z.enum(['In progress', 'In review', 'Completed']), due: short,
    budget: z.number().finite().min(0).max(10000000), description: z.string().max(2000), offer: offerSchema,
  }).strict()).max(6),
  profile: z.object({ name: z.string().max(80), bio: z.string().max(1000), country: z.string().max(80), specialty: z.string().max(100) }).strict().nullable(),
  notes: z.array(z.object({ id, text: z.string().max(4000), mine: z.boolean(), time: short }).strict()).max(8),
  events: z.array(z.string().max(500)).max(10),
  candidates: z.array(z.object({ id, name: short, category: short, country: short, description: z.string().max(1000), platform: short, price: short }).strict()).max(10),
}).strict();
export type AssistContext = z.infer<typeof contextSchema>;
export const inputSchema = z.object({
  task: z.enum(Object.keys(taskNames) as [AssistTask, ...AssistTask[]]),
  role: z.enum(['creator', 'brand', 'manager']),
  context: contextSchema,
  prompt: z.string().max(2000),
  reference: z.string().max(4000),
  language: z.string().min(1).max(40),
  preferences: z.string().max(500),
}).strict();
export type AssistInput = z.infer<typeof inputSchema>;
const citations = z.array(z.string().max(140)).max(6);
export const resultSchema = z.object({
  title: z.string().max(120), summary: z.string().max(1500), draft: z.string().max(6000),
  findings: z.array(z.object({ kind: z.enum(['fact', 'suggestion', 'unknown', 'conflict']), text: z.string().max(600), sources: citations }).strict()).max(16),
  questions: z.array(z.string().max(300)).max(8),
  tasks: z.array(z.object({ projectId: id, title: z.string().max(120), detail: z.string().max(600), sources: citations }).strict()).max(10),
  matches: z.array(z.object({ personId: id, reason: z.string().max(600), sources: citations }).strict()).max(6),
  edit: z.object({ target: z.enum(['description', 'bio']), projectId: id.nullable(), before: z.string().max(2000), after: z.string().max(2000) }).strict().nullable(),
}).strict();
export type AssistResult = z.infer<typeof resultSchema>;
export type Source = { id: string; label: string; content: string };
export type AssistRun = { id: string; createdAt: string; task: AssistTask; engine: 'local' | 'gemini' | 'agent'; input: AssistInput; result: AssistResult; steps: string[]; applied: string[]; model?: string; usage?: { input: number; output: number } };
export type TaskDraft = { id: string; runId: string; projectId: string; title: string; detail: string; done: boolean };
export type AssistantState = { history: AssistRun[]; tasks: TaskDraft[]; preferences: string; remember: boolean };

export function sourcesFor(input: AssistInput): Source[] {
  return [
    ...input.context.projects.map(p => ({ id: `project:${p.id}`, label: `${p.title} · local draft`, content: JSON.stringify(p) })),
    ...(input.context.profile ? [{ id: 'profile', label: 'Your profile draft', content: JSON.stringify(input.context.profile) }] : []),
    ...input.context.candidates.map(p => ({ id: `person:${p.id}`, label: p.name, content: JSON.stringify(p) })),
    ...input.context.notes.map(n => ({ id: `note:${n.id}`, label: `Local note · ${n.time}`, content: n.text })),
    ...input.context.events.map((content, i) => ({ id: `event:${i}`, label: `Local activity ${i + 1}`, content })),
    ...(input.prompt ? [{ id: 'request', label: 'Your request', content: input.prompt }] : []),
    ...(input.reference ? [{ id: 'reference', label: 'Your comparison / translation text', content: input.reference }] : []),
  ];
}

export function validateResult(value: unknown, input: AssistInput): AssistResult {
  const result = resultSchema.parse(value);
  const sources = new Set(sourcesFor(input).map(s => s.id));
  for (const row of [...result.findings, ...result.tasks, ...result.matches]) {
    if (row.sources.some(source => !sources.has(source))) throw new Error('The response referenced a source outside the selected context.');
    if ('kind' in row && row.kind === 'fact' && !row.sources.length) throw new Error('A factual statement did not include a source.');
  }
  if (result.tasks.some(t => !input.context.projects.some(p => p.id === t.projectId))) throw new Error('A task referenced an unselected project.');
  if (result.matches.some(m => !input.context.candidates.some(p => p.id === m.personId))) throw new Error('A match referenced an unselected profile.');
  const edit = result.edit;
  if (edit) {
    const previous = edit.target === 'bio' ? input.context.profile?.bio : input.context.projects.find(p => p.id === edit.projectId)?.description;
    if (previous === undefined || previous !== edit.before || (edit.target === 'bio' && (edit.projectId !== null || edit.after.length > 1000))) throw new Error('The proposed edit does not match the selected source.');
  }
  return result;
}

export function emptyAssistant(): AssistantState { return { history: [], tasks: [], preferences: '', remember: false }; }

const runSchema = z.object({
  id: z.string().uuid(), createdAt: z.string().datetime(), task: inputSchema.shape.task,
  engine: z.enum(['local', 'gemini', 'agent']), input: inputSchema, result: resultSchema,
  steps: z.array(z.string().max(300)).max(8), applied: z.array(z.enum(['edit', 'tasks', 'shortlist'])).max(3),
  usage: z.object({ input: z.number().nonnegative(), output: z.number().nonnegative() }).optional(),
  model: z.string().max(160).optional(),
}).strict();
export const assistantStateSchema = z.object({
  history: z.array(runSchema).max(3),
  tasks: z.array(z.object({ id: z.string().max(150), runId: z.string().uuid(), projectId: id, title: z.string().max(120), detail: z.string().max(600), done: z.boolean() }).strict()).max(100),
  preferences: z.string().max(500), remember: z.boolean(),
}).strict();
