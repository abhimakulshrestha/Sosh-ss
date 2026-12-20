import type { Project, WorkspaceData } from '../types';
import { profileContext } from '../profile.ts';
import { emptyAssistant, validateResult, type AssistContext, type AssistInput, type AssistRun } from './schema.ts';

export function projectContext(project: Project): AssistContext['projects'][number] {
  return { id: project.id, title: project.title, brand: project.brand, category: project.category, status: project.status, due: project.due, budget: project.budget, description: project.description, offer: { deliverable: project.offer?.deliverable || '', revisions: project.offer?.revisions || '', usageWindow: project.offer?.usageWindow || '', territory: project.offer?.territory || '' } };
}

export function contextCurrent(input: AssistInput, data: WorkspaceData) {
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  if (input.context.projects.some(source => { const current = data.projects.find(p => p.id === source.id); return !current || !same(projectContext(current), source); })) return false;
  if (input.context.profile && !same(input.context.profile, profileContext(data.profile))) return false;
  const notes = Object.entries(data.messages).flatMap(([thread, list]) => list.map(n => ({ ...n, id: `${thread}:${n.id}` })));
  if (input.context.notes.some(n => !notes.some(current => same(current, n)))) return false;
  if (input.context.events.length && !same(input.context.events, data.activity.slice(0, input.context.events.length))) return false;
  return true;
}

export function rememberRun(data: WorkspaceData, run: AssistRun): WorkspaceData {
  const assistant = data.assistant || emptyAssistant();
  if (!assistant.remember) return data;
  return { ...data, assistant: { ...assistant, history: [run, ...assistant.history.filter(r => r.id !== run.id)].slice(0, 3) } };
}

export type ApplyKind = 'edit' | 'tasks' | 'shortlist';
export function applyProposal(data: WorkspaceData, run: AssistRun, kind: ApplyKind, now = Date.now()): { data: WorkspaceData; run: AssistRun } {
  validateResult(run.result, run.input);
  if (run.applied.includes(kind)) throw new Error('This proposal was already applied.');
  if (!Number.isFinite(Date.parse(run.createdAt)) || now - Date.parse(run.createdAt) > 30 * 60 * 1000 || Date.parse(run.createdAt) > now + 5000) throw new Error('This proposal expired. Generate a new result.');
  if (!contextCurrent(run.input, data)) throw new Error('The selected source changed. Generate a new proposal before applying.');
  const assistant = data.assistant || emptyAssistant();
  let next = { ...data, assistant };
  if (kind === 'edit') {
    const edit = run.result.edit;
    if (!edit) throw new Error('There is no field edit to apply.');
    if (edit.target === 'bio') {
      if (data.profile.bio !== edit.before || edit.after.length > 1000) throw new Error('Profile changed or the proposed text is too long.');
      next = { ...next, profile: { ...data.profile, bio: edit.after } };
    } else {
      const selected = data.projects.find(p => p.id === edit.projectId);
      if (!selected || selected.description !== edit.before || edit.after.length > 2000) throw new Error('Project changed or the proposed text is too long.');
      next = { ...next, projects: data.projects.map(p => p.id === edit.projectId ? { ...p, description: edit.after } : p) };
    }
  } else if (kind === 'tasks') {
    if (!run.result.tasks.length) throw new Error('There are no task drafts to save.');
    const tasks = run.result.tasks.map((task, i) => ({ id: `${run.id}:${i}`, runId: run.id, projectId: task.projectId, title: task.title, detail: task.detail, done: false }));
    if (assistant.tasks.some(t => t.runId === run.id)) throw new Error('These task drafts were already saved.');
    if (assistant.tasks.length + tasks.length > 100) throw new Error('The 100-task limit has been reached. Export your work and remove finished drafts first.');
    next.assistant = { ...assistant, tasks: [...tasks, ...assistant.tasks] };
  } else {
    if (!run.result.matches.length) throw new Error('There are no sample matches to save.');
    next.saved = Array.from(new Set([...data.saved, ...run.result.matches.map(m => m.personId)]));
  }
  const applied = { ...run, applied: [...run.applied, kind] };
  next.activity = [`Applied assistant ${kind} proposal as a private local draft. Nothing was sent or agreed.`, ...data.activity].slice(0, 50);
  return { data: rememberRun(next, applied), run: applied };
}

export function undoEdit(data: WorkspaceData, run: AssistRun): WorkspaceData {
  validateResult(run.result, run.input);
  const edit = run.result.edit;
  if (!edit || !run.applied.includes('edit')) throw new Error('There is no applied field edit to undo.');
  const current = edit.target === 'bio' ? data.profile.bio : data.projects.find(p => p.id === edit.projectId)?.description;
  if (current !== edit.after) throw new Error('This field changed since applying. Undo would replace newer work.');
  return {
    ...data,
    ...(edit.target === 'bio' ? { profile: { ...data.profile, bio: edit.before } } : { projects: data.projects.map(p => p.id === edit.projectId ? { ...p, description: edit.before } : p) }),
    activity: ['Undid the assistant field edit in this private workspace.', ...data.activity].slice(0, 50),
  };
}
