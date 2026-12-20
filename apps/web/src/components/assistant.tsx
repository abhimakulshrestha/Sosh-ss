'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, Copy, Download, LoaderCircle, Sparkles, X } from 'lucide-react';
import type { Role, WorkspaceData } from '@/lib/types';
import { people } from '@/lib/sample-data';
import { profileContext } from '@/lib/profile';
import { localAssist } from '@/lib/ai/local';
import { applyProposal, contextCurrent, projectContext, rememberRun, undoEdit, type ApplyKind } from '@/lib/ai/state';
import { emptyAssistant, inputSchema, sourcesFor, taskNames, validateResult, type AssistInput, type AssistRun, type AssistTask } from '@/lib/ai/schema';

export type AssistIntent = { task: AssistTask; projectId?: string; threadId?: string; prompt?: string };
export const AssistantContext = createContext<(intent: AssistIntent) => void>(() => {});
export function AssistButton({ task, projectId, threadId, children, readForm = false }: AssistIntent & { children: ReactNode; readForm?: boolean }) {
  const open = useContext(AssistantContext);
  return <button className="button secondary assist-inline" type="button" onClick={event => {
    const form = readForm ? event.currentTarget.closest('form') : null;
    const fields = form ? new FormData(form) : null;
    open({ task, projectId: projectId || (fields ? 'none' : undefined), threadId, prompt: fields ? ['title', 'description', 'deliverable', 'revisions', 'usageWindow', 'territory'].map(key => fields.get(key) ? `${key}: ${fields.get(key)}` : '').filter(Boolean).join('\n') : undefined });
  }}><Sparkles size={14} />{children}</button>;
}

const pageTasks: Record<string, AssistTask[]> = {
  dashboard: ['plan', 'summary', 'brief'], discover: ['matching', 'search', 'pitch'], campaigns: ['brief', 'matching', 'pitch'],
  projects: ['brief', 'summary', 'scope', 'creative', 'plan'], inbox: ['reply', 'summary', 'translate'],
  portfolio: ['profile', 'pitch'], clients: ['report', 'plan'], calendar: ['plan', 'summary'], settings: ['help'],
};
export function AssistantBar({ section }: { section: string }) {
  const open = useContext(AssistantContext);
  return <section className="assistant-bar" aria-label="Contextual assistant"><div><Sparkles size={16} /><span>Assistant</span></div><div>{(pageTasks[section] || ['help'] as AssistTask[]).slice(0, 3).map(task => <button key={task} className="text-button" type="button" onClick={() => open({ task })}>{taskNames[task]}</button>)}</div></section>;
}

export function AssistantPanel({ intent, role, data, onChange, onClose, demo }: { intent: AssistIntent; role: Role; data: WorkspaceData; onChange: (data: WorkspaceData) => void; onClose: () => void; demo: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const resultRef = useRef<HTMLElement>(null);
  const latest = useRef(data); latest.current = data;
  const controller = useRef<AbortController | null>(null);
  const sequence = useRef(0);
  const alive = useRef(true);
  const [task, setTask] = useState(intent.task);
  const [scope, setScope] = useState(intent.projectId || data.projects[0]?.id || 'none');
  const [thread, setThread] = useState(intent.threadId || Object.keys(data.messages)[0] || '');
  const [includeNotes, setIncludeNotes] = useState(false);
  const [includeProfile, setIncludeProfile] = useState(['profile', 'pitch'].includes(intent.task));
  const [includeEvents, setIncludeEvents] = useState(intent.task === 'digest');
  const [prompt, setPrompt] = useState(intent.prompt || '');
  const [reference, setReference] = useState('');
  const [language, setLanguage] = useState('English');
  const [engine, setEngine] = useState<'local' | 'gemini' | 'agent'>('local');
  const [consent, setConsent] = useState(false);
  const [configuration, setConfiguration] = useState<{ enabled: boolean; configured: boolean; routes: Record<AssistTask, { model: string; reason: string }>; agentRoute: { model: string; reason: string } } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [run, setRun] = useState<AssistRun | null>(null);
  const [draft, setDraft] = useState('');
  const [confirm, setConfirm] = useState<ApplyKind | null>(null);
  const [editAfter, setEditAfter] = useState('');
  const [undoRun, setUndoRun] = useState<AssistRun | null>(null);
  const assistant = data.assistant || emptyAssistant();
  const brands = Array.from(new Set(data.projects.map(p => p.brand)));
  const route = engine === 'agent' ? configuration?.agentRoute : configuration?.routes[task];
  useEffect(() => {
    if (!run) return;
    resultRef.current?.scrollIntoView({ block: 'start' });
    resultRef.current?.focus({ preventScroll: true });
  }, [run?.id]);

  useEffect(() => {
    alive.current = true;
    const prior = document.activeElement as HTMLElement | null;
    ref.current?.showModal();
    const status = new AbortController();
    fetch('/api/ai', { signal: status.signal, cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(value => { if (alive.current) setConfiguration(value); }).catch(() => {});
    return () => { alive.current = false; sequence.current++; status.abort(); controller.current?.abort(); ref.current?.close(); prior?.focus(); };
  }, []);

  function contextInput(): AssistInput {
    const current = latest.current;
    const selected = scope.startsWith('client:') ? current.projects.filter(p => p.brand === scope.slice(7)) : current.projects.filter(p => p.id === scope);
    if (selected.length > 6) throw new Error('Choose an individual project. A client report can include at most six projects per run.');
    const notes = task !== 'report' && includeNotes && thread ? (current.messages[thread] || []).slice(-8).map(n => ({ ...n, id: `${thread}:${n.id}` })) : [];
    const context = {
      projects: selected.map(projectContext), profile: includeProfile ? profileContext(current.profile) : null, notes,
      events: task !== 'report' && includeEvents ? current.activity.slice(0, 10) : [],
      candidates: task === 'matching' || task === 'search' ? people.map(({ id, name, category, country, description, platform, price }) => ({ id, name, category, country, description, platform, price })) : [],
    };
    const input = inputSchema.parse({ task, role, context, prompt, reference, language, preferences: (current.assistant || emptyAssistant()).preferences });
    if (JSON.stringify(input).length > 23000) throw new Error('Select fewer notes or shorter source text before continuing.');
    return input;
  }

  function loadRun(value: AssistRun) {
    setRun(value); setDraft(value.result.draft); setEditAfter(value.result.edit?.after || ''); setConfirm(null);
  }
  async function generate() {
    if (busy) return;
    setError(''); setNotice(''); setConfirm(null);
    const requestSequence = ++sequence.current;
    try {
      const input = contextInput();
      const id = crypto.randomUUID();
      setBusy(true);
      let result; let steps: string[]; let usage; let model: string | undefined;
      if (engine === 'local') {
        result = localAssist(input); steps = ['Read selected local sources', 'Applied rules and templates; no model call', 'Prepared a reviewable result'];
      } else {
        if (!consent) throw new Error('Review the selected context and consent before using Gemini.');
        controller.current = new AbortController();
        const response = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: controller.current.signal, body: JSON.stringify({ id, agent: engine === 'agent', consent, input }) });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || 'Unable to prepare a proposal.');
        result = validateResult(payload.result, input); steps = payload.steps; usage = payload.usage; model = payload.model;
      }
      if (!alive.current || requestSequence !== sequence.current) return;
      const value: AssistRun = { id, createdAt: new Date().toISOString(), task, engine, input, result, steps, applied: [], ...(usage ? { usage } : {}), ...(model ? { model } : {}) };
      loadRun(value);
      if ((latest.current.assistant || emptyAssistant()).remember) onChange(rememberRun(latest.current, value));
    } catch (cause) {
      if (alive.current && requestSequence === sequence.current) setError(cause instanceof Error ? (cause.name === 'AbortError' ? 'Cancelled. Nothing was applied.' : cause.message.includes('"code"') ? 'Some selected fields are invalid or too long. Edit the draft or select less context.' : cause.message) : 'Unable to prepare a proposal.');
    } finally { if (alive.current && requestSequence === sequence.current) setBusy(false); }
  }
  function cancel() { sequence.current++; controller.current?.abort(); setBusy(false); setNotice('Cancelled. No proposal was applied. A provider call already started may still count toward usage.'); }
  function apply(kind: ApplyKind) {
    if (!run) return;
    try {
      const proposed = { ...run, result: { ...run.result, ...(run.result.edit ? { edit: { ...run.result.edit, after: editAfter } } : {}) } };
      validateResult(proposed.result, proposed.input);
      const applied = applyProposal(latest.current, proposed, kind);
      onChange(applied.data); setRun(applied.run); setConfirm(null); setNotice('Applied to this private local workspace. Nothing was sent, published or agreed.');
      if (kind === 'edit') setUndoRun(applied.run);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not apply. Your draft is unchanged.'); }
  }
  function undo() {
    if (!undoRun) return;
    try { onChange(undoEdit(latest.current, undoRun)); setUndoRun(null); setNotice('The previous field text was restored. Other changes were preserved.'); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not undo. Your work is unchanged.'); }
  }
  async function copy() { try { await navigator.clipboard.writeText(draft); setNotice('Draft copied. Review before sharing.'); } catch { setError('Clipboard unavailable. Select and copy the draft manually.'); } }
  function exportRun() {
    if (!run) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify({ ...run, editedDraft: draft }, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'soshss-assistant-proposal.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const sources = run ? sourcesFor(run.input) : [];
  const stale = run && !contextCurrent(run.input, data);
  return <dialog ref={ref} className="assistant-panel" aria-labelledby="assistant-title" onCancel={onClose}>
    <header className="assistant-header"><div><span className="eyebrow">SOSH&apos;SS · {role.toUpperCase()}</span><h2 id="assistant-title"><Sparkles size={22} /> Your working assistant</h2></div><button className="icon-button" aria-label="Close assistant" type="button" onClick={onClose}><X size={22} /></button></header>
    <div className="assistant-content">
      <p className="assistant-intro">Check the details. Shape the idea. Review every change.</p>
      <fieldset disabled={busy} className="assistant-inputs">
        <div className="form-grid"><label>Task<select value={task} onChange={e => { setTask(e.target.value as AssistTask); setIncludeProfile(['profile', 'pitch'].includes(e.target.value)); setIncludeEvents(e.target.value === 'digest'); setIncludeNotes(false); setConsent(false); setConfirm(null); }}>{Object.entries(taskNames).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label><label>Engine<select value={engine} onChange={e => { setEngine(e.target.value as typeof engine); setConsent(false); }}><option value="local">Local rules & templates · no API</option><option value="gemini" disabled={!configuration?.enabled || demo}>Gemini assistant{configuration?.enabled ? '' : ' · not enabled'}</option><option value="agent" disabled={!configuration?.enabled || demo}>Gemini read-only agent{configuration?.enabled ? '' : ' · not enabled'}</option></select></label></div>
        <p className="assistant-caption">{demo ? 'Local tools run in this workspace. Gemini is available after you sign in, when a provider is configured.' : configuration?.enabled ? 'Automatic cost-conscious routing. Up to 3 model steps per agent request, 15 per user/day and 30 across this installation/day (UTC).' : 'Gemini is off. Add a server-side key, then explicitly enable it. Local tools work now.'}</p>
        {route ? <p className="assistant-caption">{engine === 'local' ? 'If you choose Gemini' : 'Selected model'}: {route.model} · {route.reason}. No automatic upgrade or retry.</p> : null}
        <label>Selected project or client<select value={scope} onChange={e => { setScope(e.target.value); setConsent(false); }}><option value="none">No project — use my request</option>{data.projects.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}{brands.map(brand => <option key={`client:${brand}`} value={`client:${brand}`}>Client draft group: {brand}</option>)}</select></label>
        <div className="assistant-source-options"><label><input type="checkbox" checked={includeProfile} onChange={e => { setIncludeProfile(e.target.checked); setConsent(false); }} />Include my profile draft</label><label><input type="checkbox" disabled={task === 'report'} checked={includeNotes && task !== 'report'} onChange={e => { setIncludeNotes(e.target.checked); setConsent(false); }} />Include selected local notes</label><label><input type="checkbox" disabled={task === 'report'} checked={includeEvents && task !== 'report'} onChange={e => { setIncludeEvents(e.target.checked); setConsent(false); }} />Include recent workspace activity</label></div>
        {task === 'report' ? <p className="assistant-caption">Client reports use one selected client group. Unscoped notes and activity are excluded.</p> : null}
        {includeNotes ? <label>Local conversation (latest 8 notes)<select value={thread} onChange={e => { setThread(e.target.value); setConsent(false); }}>{Object.keys(data.messages).map(key => <option key={key} value={key}>{people.find(p => p.id === key)?.name || key}</option>)}</select></label> : null}
        <label>Your request<textarea rows={3} maxLength={2000} value={prompt} onChange={e => { setPrompt(e.target.value); setConsent(false); }} placeholder="What would you like to prepare? Missing facts will stay unknown." /></label>
        <label>Comparison / translation text<textarea rows={3} maxLength={4000} value={reference} onChange={e => { setReference(e.target.value); setConsent(false); }} placeholder="Paste a proposed change or the exact text to translate. No passwords or private financial details." /></label>
        <label>Output language<input value={language} maxLength={40} onChange={e => { setLanguage(e.target.value); setConsent(false); }} /></label>
        <details className="assistant-source-preview"><summary>Review the context before running</summary><p>Only the selected project or client group, the sources you checked, your request, and your style preference are used. Matching also reads the directory.</p><pre>{(() => { try { return JSON.stringify(contextInput(), null, 2); } catch { return 'The selected context exceeds a limit. Choose fewer or shorter sources.'; } })()}</pre></details>
        {engine !== 'local' ? <><p className="assistant-caption">Google may use free-tier inputs and outputs to improve its products. Send only content you have permission to share. <a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noreferrer">Review Gemini terms</a>.</p><label className="assistant-consent"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} />I have permission to send this selected context to Google Gemini under the configured account’s terms. No messages will be sent to collaborators.</label></> : null}
      </fieldset>
      <div className="assistant-run-actions"><button className="button primary" type="button" disabled={busy || (engine !== 'local' && !consent)} onClick={generate}>{busy ? <><LoaderCircle size={16} className="spin" />Preparing…</> : <><Sparkles size={16} />{engine === 'local' ? 'Run local assistant' : engine === 'agent' ? 'Prepare agent proposal' : 'Ask Gemini'}</>}</button>{busy ? <button className="button secondary" type="button" onClick={cancel}>Cancel generation</button> : null}</div>
      {error ? <p className="form-error" role="alert">{error}</p> : null}{notice ? <p className="form-success" role="status">{notice}</p> : null}
      {undoRun ? <button className="button secondary" type="button" onClick={undo}>Undo last assistant field edit</button> : null}
      {run ? <section ref={resultRef} tabIndex={-1} className="assistant-result" aria-label="Assistant result"><div className="assistant-result-top"><span className="badge">{run.engine === 'local' ? 'Rules / template result' : 'Model suggestion · review required'}</span><button className="icon-button" aria-label="Export assistant result" type="button" onClick={exportRun}><Download size={16} /></button></div><h3>{run.result.title}</h3><p>{run.result.summary}</p>{stale ? <p className="form-error">The selected source changed. Generate a new result before applying.</p> : null}
        <ol className="assistant-step-log">{run.steps.map((step, i) => <li key={i}><Check size={13} />{step}</li>)}</ol>
        {run.result.findings.map((finding, i) => <article className={`assistant-finding ${finding.kind}`} key={i}><strong>{finding.kind === 'fact' && run.engine !== 'local' ? 'Source-linked observation · verify' : finding.kind}</strong><p>{finding.text}</p><div>{finding.sources.map(source => <a key={source} href={`#source-${source}`}>{sources.find(s => s.id === source)?.label || source}</a>)}</div></article>)}
        {run.result.questions.length ? <div className="assistant-questions"><h4>Questions to resolve</h4><ul>{run.result.questions.map((question, i) => <li key={i}>{question}</li>)}</ul></div> : null}
        {run.result.draft ? <label>Editable draft<textarea rows={9} maxLength={6000} value={draft} onChange={e => setDraft(e.target.value)} /><button className="text-button" type="button" onClick={copy}><Copy size={14} />Copy draft</button></label> : null}
        {run.result.edit ? <section className="assistant-edit"><h4>Proposed field change</h4><label>Before<textarea readOnly rows={3} value={run.result.edit.before} /></label><label>After — review and edit<textarea rows={4} maxLength={run.result.edit.target === 'bio' ? 1000 : 2000} value={editAfter} onChange={e => { setEditAfter(e.target.value); setConfirm(null); }} /></label><button className="button secondary" disabled={!!stale || run.applied.includes('edit')} onClick={() => setConfirm('edit')}>{run.applied.includes('edit') ? 'Applied' : 'Review field change'}</button></section> : null}
        {run.result.tasks.length ? <section><h4>Proposed private tasks</h4>{run.result.tasks.map((item, i) => <article className="assistant-task" key={i}><strong>{item.title}</strong><p>{item.detail}</p><small>{run.input.context.projects.find(p => p.id === item.projectId)?.title}</small></article>)}<button className="button secondary" disabled={!!stale || run.applied.includes('tasks')} onClick={() => setConfirm('tasks')}>{run.applied.includes('tasks') ? 'Task drafts saved' : 'Review and save task drafts'}</button></section> : null}
        {run.result.matches.length ? <section><h4>Shortlist</h4>{run.result.matches.map(match => <article className="assistant-task" key={match.personId}><strong>{run.input.context.candidates.find(p => p.id === match.personId)?.name}</strong><p>{match.reason}</p></article>)}<button className="button secondary" disabled={!!stale || run.applied.includes('shortlist')} onClick={() => setConfirm('shortlist')}>{run.applied.includes('shortlist') ? 'Profiles saved' : 'Review and save shortlist'}</button></section> : null}
        {confirm ? <div className="assistant-approval" role="region" aria-label="Review proposed action"><h4>Confirm this change</h4><p>{confirm === 'edit' ? 'Replace only the field shown above with the reviewed After text.' : confirm === 'tasks' ? `Save ${run.result.tasks.length} task drafts. No owners or deadlines will be assigned.` : `Add ${run.result.matches.length} profiles to your saved list. No invitation is sent.`}</p><p>Signed-in workspace drafts save automatically when connected. This does not publish, send, accept terms, or change a payment. Profile bio drafts also need Save account profile in the profile editor.</p><button className="button primary" type="button" onClick={() => apply(confirm)}>Confirm {confirm === 'edit' ? 'field change' : confirm === 'tasks' ? 'task drafts' : 'shortlist'}</button><button className="text-button" type="button" onClick={() => setConfirm(null)}>Keep reviewing</button></div> : null}
        <details className="assistant-source-preview"><summary>Sources used ({sources.length})</summary>{sources.map(source => <article id={`source-${source.id}`} key={source.id}><h4>{source.label}</h4><pre>{source.content}</pre></article>)}</details>
        {run.usage ? <p className="assistant-caption">{run.model || 'Gemini'} · Reported tokens: {run.usage.input} input · {run.usage.output} output. This is usage, not a price quote.</p> : null}
      </section> : null}
      {assistant.history.length ? <section className="assistant-history"><h3>Saved in this workspace</h3><p>Up to three results, including their selected context. Applying an old proposal requires unchanged sources and a valid review window.</p>{assistant.history.map(item => <button className="button secondary" type="button" key={item.id} onClick={() => loadRun(item)}>{taskNames[item.task]} · {new Date(item.createdAt).toLocaleString()}</button>)}</section> : null}
    </div>
  </dialog>;
}

export function AssistantSettings({ data, onChange }: { data: WorkspaceData; onChange: (data: WorkspaceData) => void }) {
  const state = data.assistant || emptyAssistant();
  const [preferences, setPreferences] = useState(state.preferences);
  const [confirmClear, setConfirmClear] = useState(false);
  const [notice, setNotice] = useState('');
  function save() { try { onChange({ ...data, assistant: { ...state, preferences } }); setNotice('Style preference saved. It is included only when you run an assistant task.'); } catch (error) { setNotice(error instanceof Error ? error.message : 'Could not save.'); } }
  return <section className="glass settings-panel assistant-settings"><h2>Assistant preferences</h2><p>Local tools use rules and templates. Gemini requires server configuration, sign-in and consent for each request. No passive learning, external sending or background agent runs.</p><label>Approved style preference<textarea maxLength={500} rows={3} value={preferences} onChange={e => setPreferences(e.target.value)} placeholder="For example: use concise language and preserve my original tone." /></label><button className="button secondary" type="button" onClick={save}>Save preference</button><label className="assistant-consent"><input type="checkbox" checked={state.remember} onChange={e => { try { onChange({ ...data, assistant: { ...state, remember: e.target.checked } }); } catch (error) { setNotice(error instanceof Error ? error.message : 'Could not save.'); } }} />Save the latest three results and their selected context in this workspace</label><p>History is off by default. When enabled, it is included in exports and signed-in automatic cloud saves. Turning this off stops future history. Clear removes current workspace history; check the cloud save status afterward. Previous exports and local recovery copies may still contain older results.</p><button className="text-button" type="button" onClick={() => setConfirmClear(true)}>Clear local assistant history</button>{confirmClear ? <div className="assistant-approval"><p>Export first if you need these results. This clears workspace history while preserving project drafts and saved tasks. Signed-in changes sync when connected.</p><button className="button secondary" onClick={() => { try { onChange({ ...data, assistant: { ...state, history: [] } }); setConfirmClear(false); setNotice('Workspace history cleared. Check cloud save status; previous exports and recovery copies are unchanged.'); } catch (error) { setNotice(error instanceof Error ? error.message : 'Could not clear.'); } }}>Confirm clear</button><button className="text-button" onClick={() => setConfirmClear(false)}>Cancel</button></div> : null}{notice ? <p role="status">{notice}</p> : null}</section>;
}

export function AssistantTasks({ data, onChange, projectId }: { data: WorkspaceData; onChange: (data: WorkspaceData) => void; projectId?: string }) {
  const [notice, setNotice] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const assistant = data.assistant || emptyAssistant();
  const tasks = assistant.tasks.filter(task => !projectId || task.projectId === projectId);
  function save(next: typeof assistant.tasks) {
    try { onChange({ ...data, assistant: { ...assistant, tasks: next } }); setNotice('Task drafts saved on this device.'); setConfirmClear(false); }
    catch (cause) { setNotice(cause instanceof Error ? cause.message : 'Could not save. Your tasks are unchanged.'); }
  }
  if (!tasks.length) return null;
  return <section className="assistant-task-list glass"><h3>Private task drafts</h3><p>These tasks are for your planning. They are not assigned to collaborators.</p>{tasks.map(task => <label key={task.id}><input type="checkbox" checked={task.done} onChange={() => save(assistant.tasks.map(t => t.id === task.id ? { ...t, done: !t.done } : t))} /><span><strong>{task.title}</strong><small>{data.projects.find(p => p.id === task.projectId)?.title || 'Project no longer available'} · {task.detail}</small></span></label>)}{tasks.some(task => task.done) ? <button className="text-button" type="button" onClick={() => setConfirmClear(true)}>Remove completed drafts</button> : null}{confirmClear ? <div className="assistant-approval"><p>Remove the completed tasks shown here? Export the workspace in Settings first if you need a copy.</p><button className="button secondary" type="button" onClick={() => save(assistant.tasks.filter(t => !t.done || (projectId && t.projectId !== projectId)))}>Confirm removal</button><button className="text-button" type="button" onClick={() => setConfirmClear(false)}>Cancel</button></div> : null}{notice ? <p role="status">{notice}</p> : null}</section>;
}
