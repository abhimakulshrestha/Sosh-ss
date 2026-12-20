'use client';

import { useEffect, useRef, useState } from 'react';
import { isWorkspaceData, workspaceContent } from '@/lib/workspace-state';
import type { Role, WorkspaceData } from '@/lib/types';

export function CloudDraft({ role, storageKey, data, restore, loadInitial }: { role: Role; storageKey: string; data: WorkspaceData; restore: (data: WorkspaceData) => void; loadInitial: boolean }) {
  const latest = useRef({ data, restore }); latest.current = { data, restore };
  const revision = useRef<number | null>(null);
  const synced = useRef('');
  const inFlight = useRef(false);
  const alive = useRef(true);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [message, setMessage] = useState('Checking your saved workspace…');
  const [confirm, setConfirm] = useState(false);
  const endpoint = `/api/workspace/${role}`;
  const revisionKey = `${storageKey}:cloud-revision`;
  function remember(value: number | null) { revision.current = value; try { localStorage.setItem(revisionKey, JSON.stringify(value)); } catch {} }
  useEffect(() => {
    alive.current = true; setReady(false); const abort = new AbortController(); const initial = workspaceContent(latest.current.data);
    let known: number | null = null;
    try { const value = JSON.parse(localStorage.getItem(revisionKey) || 'null'); if (Number.isSafeInteger(value) && value >= 0) known = value; } catch {}
    void fetch(endpoint, { cache: 'no-store', signal: abort.signal }).then(async response => {
      const result = await response.json(); if (!response.ok) throw new Error(result.error || 'Could not load the saved workspace.');
      if (abort.signal.aborted) return;
      if (result.data && !isWorkspaceData(result.data)) throw new Error('Saved workspace is incompatible. Your local data is preserved.');
      if (result.data && loadInitial && workspaceContent(latest.current.data) === initial) {
        setBlocked(false);
        latest.current.restore(result.data); synced.current = JSON.stringify(result.data); remember(result.revision); setMessage('Saved workspace loaded. Changes save automatically.');
      } else if (!result.data || known === result.revision || workspaceContent(result.data) === workspaceContent(latest.current.data)) {
        setBlocked(false);
        synced.current = result.data ? JSON.stringify(result.data) : ''; remember(result.revision); setMessage('Automatic cloud saving is on.');
      } else {
        revision.current = known; setBlocked(true); setMessage('A different cloud copy exists. Local work is preserved. Export it in Settings, then restore the cloud copy to resume automatic saving.');
      }
      setReady(true);
    }).catch(error => { if (!abort.signal.aborted) { setBlocked(true); setMessage(error instanceof Error ? error.message : 'Cloud storage unavailable.'); setReady(true); } });
    return () => { alive.current = false; abort.abort(); };
  }, [endpoint, revisionKey, loadInitial]);

  async function request(action: 'save' | 'restore') {
    if (inFlight.current) return;
    inFlight.current = true; setBusy(true); setConfirm(false);
    const snapshot = latest.current.data;
    try {
      const response = await fetch(endpoint, action === 'save' ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: snapshot, revision: revision.current }) } : { cache: 'no-store' });
      const result = await response.json(); if (!response.ok) throw new Error(result.error || 'Cloud save failed.');
      // Navigation can unmount this component while the server finishes a successful save.
      if (action === 'save') remember(result.revision);
      if (!alive.current) return;
      if (action === 'restore') {
        if (!result.data) { setMessage('No cloud copy exists. Local work is preserved.'); remember(null); setBlocked(false); return; }
        if (!isWorkspaceData(result.data)) throw new Error('Saved workspace is incompatible. Local work is preserved.');
        if (JSON.stringify(latest.current.data) !== JSON.stringify(snapshot)) throw new Error('Local work changed while restoring. Review it before trying again.');
        latest.current.restore(result.data); synced.current = JSON.stringify(result.data);
      } else synced.current = JSON.stringify(snapshot);
      remember(result.revision); setBlocked(false); setMessage(action === 'save' ? 'All workspace changes saved to your account.' : 'Cloud workspace restored. Automatic saving resumed.');
    } catch (error) { if (alive.current) { setBlocked(true); setMessage(error instanceof Error ? error.message : 'Cloud storage unavailable. Local work is preserved.'); } }
    finally { inFlight.current = false; if (alive.current) setBusy(false); }
  }
  useEffect(() => {
    if (!ready || blocked || busy || JSON.stringify(data) === synced.current) return;
    const timer = setTimeout(() => void request('save'), 1000);
    return () => clearTimeout(timer);
  }, [data, ready, blocked, busy]);
  return <section className="cloud-draft glass" aria-label="Cloud workspace storage"><p role="status">{busy ? 'Saving / loading your workspace…' : message}</p><div><button className="button secondary" disabled={busy || !ready} type="button" onClick={() => void request('save')}>{blocked ? 'Retry save' : 'Save now'}</button><button className="text-button" disabled={busy || !ready} type="button" onClick={() => setConfirm(!confirm)}>Restore cloud copy</button></div>{confirm ? <div className="cloud-confirm"><p>Restoring replaces the projects and notes in this browser. Export them in Settings first if needed. Your account profile is kept.</p><button className="button secondary" type="button" onClick={() => void request('restore')}>Replace with cloud copy</button><button className="text-button" type="button" onClick={() => setConfirm(false)}>Cancel</button></div> : null}</section>;
}
