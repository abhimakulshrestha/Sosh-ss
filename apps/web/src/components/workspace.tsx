'use client';

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowDownToLine, ArrowLeft, ArrowRight, ArrowUpRight, Bell, Bookmark, BriefcaseBusiness, CalendarDays, Camera, Check, ChevronRight, CircleHelp, Compass, Folder, LayoutDashboard, LogOut, Menu, MessageCircle, Pencil, Plus, Search, Send, Settings2, Trash2, X } from 'lucide-react';
import { Brand } from './brand';
import { briefs, initialData, people, resetSample, roleCopy } from '@/lib/sample-data';
import { calendarMarks, formatDay, sameDay, type Mark } from '@/lib/roster';
import { type Person, type Project, type Role, type WorkspaceData } from '@/lib/types';
import { blankOffer, isWorkspaceData, normalizeWorkspace, readOffer } from '@/lib/workspace-state';
import { browserSupabase } from '@/lib/supabase/client';
import { CloudDraft } from './cloud-draft';
import { MenuSelect } from './menu-select';
import { AssistantBar, AssistantContext, AssistantPanel, AssistantSettings, AssistantTasks, AssistButton, type AssistIntent } from './assistant';
import { AccountAvatar, ProfileEditor, useAccountProfile } from './account-profile';
import { CollaborationDashboard, CommunityDiscovery, Pagination } from './creative-studio';
import { CommunityBoard } from './community-board';

function money(value: number) { return `$${value.toLocaleString('en-US')}`; }
function Avatar({ person, size = '' }: { person: Pick<Person, 'color' | 'initials'>; size?: string }) { return <span className={`avatar ${person.color} ${size}`}>{person.initials}</span>; }
function Cover({ color, title, small = false }: { color: string; title: string; small?: boolean }) { return <div className={`cover ${color} ${small ? 'small' : ''}`} aria-hidden="true"><div className="cover-grid" /><div className="sculpture"><i /><i /><i /></div><span className="cover-caption">{title}</span></div>; }
function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const dialog = ref.current; const prior = document.activeElement as HTMLElement | null; dialog?.showModal(); return () => { dialog?.close(); prior?.focus(); }; }, []);
  return <dialog ref={ref} aria-label={title} className="dialog glass" onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) { const rect = event.currentTarget.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose(); } }}><div className="dialog-header"><h2>{title}</h2><button className="icon-button" type="button" aria-label="Close dialog" onClick={onClose}><X size={20} /></button></div>{children}</dialog>;
}
function PageHeading({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description: string; action?: ReactNode }) { return <div className="page-heading"><div>{eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}<h1>{title}</h1><p>{description}</p></div>{action}</div>; }
function Empty({ title, text }: { title: string; text: string }) { return <div className="empty-state"><span>✳</span><h3>{title}</h3><p>{text}</p></div>; }

export function Workspace({ role, section, detail, demo, userId, name }: { role: Role; section: string; detail?: string; demo: boolean; userId?: string; name?: string }) {
  const router = useRouter();
  const base = `/${demo ? 'demo' : 'app'}/${role}`;
  const storageKey = `sosh:workspace:v1:${demo ? 'demo' : userId}:${role}`;
  const [data, setData] = useState<WorkspaceData>(() => {
    const next = initialData(role, name);
    if (!demo) { next.projects = []; next.messages = {}; next.activity = []; next.profile = { name: name || 'Your workspace', bio: '', country: '', specialty: '' }; }
    return next;
  });
  const [ready, setReady] = useState(false);
  const hadLocalDraft = useRef(false);
  const [toast, setToast] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [modal, setModal] = useState<'campaign' | 'notifications' | 'help' | null>(null);
  const [search, setSearch] = useState('');
  const [assist, setAssist] = useState<AssistIntent | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const copy = roleCopy[role];
  const profileStore = useAccountProfile(role, demo, ready, storageKey, data.profile, profile => setData(current => ({ ...current, profile })));

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isWorkspaceData(parsed)) { hadLocalDraft.current = true; setData(normalizeWorkspace(parsed)); }
      }
    } catch { setToast('Browser storage is unavailable. Changes will last for this visit only.'); }
    setReady(true);
  }, [storageKey]);
  useEffect(() => { if (ready) { try { localStorage.setItem(storageKey, JSON.stringify(data)); } catch { setToast('Unable to save on this device. Export your work before leaving.'); } } }, [data, ready, storageKey]);
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(''), 4500); return () => window.clearTimeout(timer); }, [toast]);
  useEffect(() => { setMobileOpen(false); setAssist(null); }, [section, detail]);

  function commitAssistant(next: WorkspaceData) {
    const persisted = localStorage.getItem(storageKey);
    if (persisted && persisted !== JSON.stringify(data)) throw new Error('This workspace changed in another tab. Reload before applying an assistant change.');
    if (!isWorkspaceData(next)) throw new Error('The proposed workspace change is invalid. Nothing was saved.');
    localStorage.setItem(storageKey, JSON.stringify(next));
    setData(next);
  }

  function update(next: WorkspaceData) { setData(next); }
  function savePerson(id: string) {
    setData(current => {
      const saved = current.saved.includes(id);
      const person = people.find(item => item.id === id);
      const line = `${saved ? 'Removed' : 'Saved'} ${person?.name ?? 'a profile'} on this device.`;
      return { ...current, saved: saved ? current.saved.filter(item => item !== id) : [...current.saved, id], activity: [line, ...current.activity].slice(0, 50) };
    });
  }
  async function signOut() {
    if (!demo) { const client = browserSupabase(); const result = await client?.auth.signOut(); if (result?.error) { setToast('Sign-out failed. Please try again.'); return; } }
    router.replace('/login'); router.refresh();
  }
  function createProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (data.projects.length >= 100) { setToast('A workspace holds up to 100 projects.'); return; }
    const title = String(form.get('title') || '').trim();
    if (!title) return;
    const date = String(form.get('due') || '');
    const budget = Number(form.get('budget'));
    if (!Number.isFinite(budget) || budget < 0) return;
    const project: Project = { id: crypto.randomUUID(), title, brand: String(form.get('brand') || '').trim(), category: String(form.get('category')), status: 'In progress', progress: 0, due: date || 'Not set', budget, color: ['peach', 'blue', 'green'][data.projects.length % 3], description: String(form.get('description') || '').trim(), offer: blankOffer() };
    update({ ...data, projects: [project, ...data.projects], activity: [`Created “${title}”.`, ...data.activity].slice(0, 50) });
    setModal(null); setToast('Draft saved.'); router.push(`${base}/projects/${project.id}`);
  }
  const nav = [
    { path: 'dashboard', label: 'Your studio', Icon: LayoutDashboard },
    { path: 'board', label: 'Community board', Icon: BriefcaseBusiness },
    { path: 'discover', label: 'Discover', Icon: Compass },
    { path: 'calendar', label: 'Calendar', Icon: CalendarDays },
    { path: role === 'manager' ? 'clients' : 'campaigns', label: role === 'manager' ? 'Clients' : role === 'creator' ? 'Opportunities' : 'Campaigns', Icon: BriefcaseBusiness },
    { path: 'projects', label: 'Collaborations', Icon: Folder },
    { path: 'inbox', label: 'Inbox', Icon: MessageCircle },
    { path: 'portfolio', label: role === 'creator' ? 'My portfolio' : 'Our profile', Icon: Camera },
  ];
  const threads = Object.values(data.messages).filter(list => list.length).length;
  const listVariant = role === 'manager' ? 'board' : role === 'brand' ? 'docket' : 'studio';

  return <AssistantContext.Provider value={intent => setAssist({ ...intent, projectId: intent.projectId ?? detail })}><div className={`workspace tone-${role}`}>
    <a className="skip-link" href="#main-content">Skip to content</a>
    {mobileOpen ? <button className="sidebar-backdrop" type="button" aria-label="Close navigation" onClick={() => setMobileOpen(false)} /> : null}
    <aside className={`sidebar glass ${mobileOpen ? 'open' : ''}`}>
      <Brand href={`${base}/dashboard`} />
      <div className="studio-label"><span className="status-dot" />{copy.label} studio<span className="badge">Beta</span></div><button className="button primary sidebar-create" type="button" onClick={() => setModal('campaign')}><Plus size={17} />New collaboration</button><p className="nav-caption">YOUR CREATIVE SPACE</p>
      <nav aria-label="Main navigation">{nav.map(({ path, label, Icon }) => <Link key={path} href={`${base}/${path}`} className={`nav-link ${section === path ? 'active' : ''}`} aria-current={section === path ? 'page' : undefined}><Icon size={18} /><span>{label}</span>{path === 'inbox' && threads ? <span className="nav-count">{threads}</span> : null}{section === path ? <i /> : null}</Link>)}</nav>
      <div className="sidebar-bottom"><Link className="sidebar-inspiration" href="/about"><span>✳</span><strong>Good ideas love company.</strong><small>Meet SOSH’SS <ArrowUpRight size={12} /></small></Link>
        <Link className={`nav-link ${section === 'settings' ? 'active' : ''}`} href={`${base}/settings`}><Settings2 size={17} />Settings</Link>
        <button className="nav-link" type="button" onClick={() => setModal('help')}><CircleHelp size={17} />Help & feedback</button>
        <div className="sidebar-user"><button className="account-avatar-button" type="button" aria-label="Open my profile" onClick={() => setProfileOpen(true)}><AccountAvatar profile={data.profile} role={role} /></button><div><strong>{data.profile.name}</strong><span>{copy.label} workspace</span></div><button className="icon-button" type="button" aria-label="Sign out" onClick={signOut}><LogOut size={16} /></button></div>
      </div>
    </aside>
    <div className="workspace-body">
      <header className="topbar">
        <div className="breadcrumb"><button className="icon-button mobile-menu" type="button" aria-label="Open navigation" aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}><Menu size={20} /></button><span>{copy.label} studio</span><ChevronRight size={13} /><strong>{nav.find(item => item.path === section)?.label || 'Settings'}</strong></div>
        <div className="topbar-actions">
          <form className="global-search" role="search" onSubmit={event => { event.preventDefault(); router.push(`${base}/discover?q=${encodeURIComponent(search.trim())}`); }}><Search size={16} /><input aria-label="Search people and briefs" placeholder="Search people and briefs" value={search} onChange={event => setSearch(event.target.value)} /><button className="icon-button" type="submit" aria-label="Search">↵</button></form>
          <span className="topbar-divider" />
          <button className="icon-button notification-button" type="button" aria-label="Open notifications" onClick={() => setModal('notifications')}><Bell size={18} />{data.activity.length ? <i /> : null}</button>
          <button className="account-avatar-button" type="button" aria-label="Edit account profile and photo" onClick={() => setProfileOpen(true)}><AccountAvatar profile={data.profile} role={role} size="tiny" /></button>
        </div>
      </header>
      <main id="main-content" className={`main-content page-${section}`}>
        {!ready ? <div className="page-skeleton" aria-label="Loading workspace"><div /><div /><div /></div> : <>
          {!demo ? <><CloudDraft role={role} storageKey={storageKey} data={data} loadInitial={!hadLocalDraft.current} restore={next => update({ ...next, profile: data.profile })} /></> : null}
          <AssistantBar section={section} />
          {!demo && profileStore.loaded && !data.profile.country ? <div className="onboarding-note"><div><strong>Make your profile ready for a collaboration.</strong><p>Add your country, skills, services and links. Contact details stay private.</p></div><button className="button secondary" onClick={()=>setProfileOpen(true)}>Complete profile</button></div> : null}
          {section === 'board' ? <CommunityBoard role={role} profile={data.profile} demo={demo} /> : null}
          {section === 'dashboard' ? <Dashboard role={role} data={data} base={base} onCreate={() => setModal('campaign')} /> : null}
          {section === 'calendar' ? <CalendarPage data={data} base={base} /> : null}
          {section === 'discover' ? <Discover role={role} data={data} savePerson={savePerson} base={base} /> : null}
          {section === 'campaigns' && role === 'creator' ? <Opportunities data={data} update={update} base={base} notify={setToast} /> : null}
          {section === 'projects' && detail ? <ProjectRoom key={detail} project={data.projects.find(item => item.id === detail)} data={data} update={update} base={base} notify={setToast} /> : null}
          {(section === 'projects' && !detail) || (section === 'campaigns' && role !== 'creator') ? <><PageHeading title={section === 'campaigns' ? 'Campaigns with creative direction.' : 'Bring your collaborations to life.'} description={section === 'campaigns' ? 'Each row is a brief you are commissioning: the piece, the due date, and the budget note.' : role === 'manager' ? 'Open a row to change the draft, the checklist, or where it sits on the board.' : 'Open a card to edit the draft, the checklist, or the status.'} action={<button className="button primary" type="button" onClick={() => setModal('campaign')}><Plus size={16} />New {section === 'campaigns' ? 'brief' : 'project'}</button>} /><ProjectList projects={data.projects} base={base} variant={listVariant} /></> : null}
          {section === 'inbox' ? <Inbox data={data} update={update} demo={demo} base={base} notify={setToast} /> : null}
          {section === 'portfolio' ? <Portfolio data={data} role={role} onEdit={() => setProfileOpen(true)} /> : null}
          {section === 'settings' ? <Settings role={role} data={data} update={update} demo={demo} signOut={signOut} notify={setToast} /> : null}
          {section === 'clients' ? <Clients data={data} base={base} onCreate={() => setModal('campaign')} /> : null}
          {section === 'settings' ? <details className="settings-expander glass"><summary>AI preferences & saved history</summary><AssistantSettings data={data} onChange={commitAssistant} /></details> : null}
          {section === 'dashboard' || section === 'projects' ? <AssistantTasks data={data} onChange={commitAssistant} projectId={detail} /> : null}
        </>}
      </main>
    </div>
    {toast ? <div className="toast" role="status"><Check size={16} />{toast}</div> : null}
    {modal === 'campaign' ? <Dialog title="A new idea starts here." onClose={() => setModal(null)}><p className="muted">Name the piece, who it is for, and when it is due. It stays a draft in this workspace.</p><form className="stack-form" onSubmit={createProject}><label>Project name<input name="title" required maxLength={100} placeholder="Give the piece a name" /></label><div className="form-grid"><label>Brand / client<input name="brand" required maxLength={80} defaultValue={role === 'brand' ? data.profile.name : ''} placeholder="Brand name" /></label><label>Category<MenuSelect label="Category" name="category" defaultValue="Lifestyle" options={['Lifestyle', 'Technology', 'Fashion', 'Travel', 'Fitness'].map(item => ({ value: item, label: item }))} /></label></div><div className="form-grid"><label>Budget note (USD)<input name="budget" type="number" min="0" max="10000000" step="0.01" required placeholder="1200" /></label><label>Due date<input name="due" type="date" required /></label></div><label>The idea<textarea name="description" required maxLength={2000} rows={4} placeholder="What are we making, and who is it for?" /></label><AssistButton task="brief" readForm>Help shape this brief</AssistButton><button className="button primary" type="submit">Create draft <ArrowRight size={16} /></button></form></Dialog> : null}
    {modal === 'notifications' ? <Dialog title="What changed in this workspace." onClose={() => setModal(null)}><AssistButton task="digest">Summarize selected updates</AssistButton><div className="activity-list">{data.activity.map((item, index) => <div key={`${index}-${item}`}><span className="activity-dot" /><p>{item}</p></div>)}</div>{!data.activity.length ? <Empty title="All quiet here." text="Creating, editing, saving, and notes show up here." /> : null}</Dialog> : null}
    {modal === 'help' ? <Dialog title="How SOSH’SS works." onClose={() => setModal(null)}><p>Discover creative partners, build your shortlist, and turn an idea into a clear project brief. Use the assistant for a fresh perspective.</p><p className="muted">Notes stay in this workspace and are not sent. Payments, publishing, and social accounts are not connected.</p><AssistButton task="help">Ask the assistant</AssistButton><Link className="button secondary" href="/about">About SOSH’SS <ArrowUpRight size={15} /></Link></Dialog> : null}
    {assist ? <AssistantPanel key={`${role}:${section}:${assist.task}:${assist.projectId || ''}:${assist.threadId || ''}`} intent={assist} role={role} data={data} onChange={commitAssistant} onClose={() => setAssist(null)} demo={demo} /> : null}
    {profileOpen ? <ProfileEditor profile={data.profile} role={role} demo={demo} store={profileStore} onClose={() => setProfileOpen(false)} /> : null}
  </div></AssistantContext.Provider>;
}

function ProjectCard({ project, base }: { project: Project; base: string }) {
  return <Link className="project-card glass" href={`${base}/projects/${project.id}`}><Cover color={project.color} title={project.brand} /><div className="project-card-content"><div className="project-meta"><span>{project.brand}</span><span className={`badge ${project.status === 'In review' ? 'amber' : project.status === 'Completed' ? 'green' : ''}`}>{project.status}</span></div><h3>{project.title}</h3><p>{project.category}</p><div className="progress-line"><span>Draft progress</span><strong>{project.progress}%</strong></div><div className="progress-track"><i style={{ width: `${project.progress}%` }} /></div><div className="project-bottom"><span><CalendarDays size={13} />{project.due}</span><span>Open <ArrowUpRight size={14} /></span></div></div></Link>;
}
function ProjectLine({ project, base, dense }: { project: Project; base: string; dense: boolean }) {
  return <Link className={dense ? 'board-row' : 'docket-row'} href={`${base}/projects/${project.id}`}><span className={`spine ${project.color}`} /><span><strong>{project.title}</strong><small>{project.category}</small></span>{dense ? <span>{project.brand}</span> : null}<span className={`badge ${project.status === 'In review' ? 'amber' : project.status === 'Completed' ? 'green' : ''}`}>{project.status}</span><span>{project.due}</span><span>{money(project.budget)}</span></Link>;
}
function ProjectList({ projects, base, variant }: { projects: Project[]; base: string; variant: 'studio' | 'docket' | 'board' }) {
  const [filter, setFilter] = useState('All projects');
  const [page, setPage] = useState(1);
  const all = projects.filter(project => filter === 'All projects' || project.status === filter);
  const pages = Math.max(1, Math.ceil(all.length / 6)); const currentPage = Math.min(page, pages);
  const filtered = all.slice((currentPage - 1) * 6, currentPage * 6);
  return <>
    <div className="filter-tabs">{['All projects', 'In progress', 'In review', 'Completed'].map(status => <button type="button" key={status} className={filter === status ? 'selected' : ''} aria-pressed={filter === status} onClick={() => { setFilter(status); setPage(1); }}>{status}{status === 'All projects' ? <span>{projects.length}</span> : null}</button>)}</div>
    {variant === 'studio' ? <div className="project-grid">{filtered.map(project => <ProjectCard key={project.id} project={project} base={base} />)}</div> : <div className={variant === 'board' ? 'board' : 'docket'}>{variant === 'board' ? <div className="board-head" aria-hidden="true"><span /><span>Piece</span><span>Client</span><span>Status</span><span>Due</span><span>Budget</span></div> : null}{filtered.map(project => <ProjectLine key={project.id} project={project} base={base} dense={variant === 'board'} />)}</div>}
    {!filtered.length ? <Empty title="A little room for your next idea." text="Change the filter, or start a new project draft." /> : null}<Pagination page={currentPage} total={pages} onChange={setPage} />
  </>;
}

function stateLabel(state: Mark['state']) {
  if (state === 'yours') return 'Your draft';
  if (state === 'available') return 'Open';
  return 'Doing';
}

function useMountedDate() {
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => { const now = new Date(); setToday(new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12)); }, []);
  return today;
}

function MonthCalendar({ marks, base, full = false }: { marks: Mark[]; base: string; full?: boolean }) {
  const today = useMountedDate();
  const [cursor, setCursor] = useState<Date | null>(null);
  const [picked, setPicked] = useState<Date | null>(null);
  useEffect(() => {
    if (!today) return;
    setCursor(current => current ?? new Date(today.getFullYear(), today.getMonth(), 1));
    setPicked(current => current ?? today);
  }, [today]);
  if (!today || !cursor || !picked) return <section className={`wall-calendar glass ${full ? 'full' : ''}`} aria-label="Calendar" aria-busy="true" />;
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const first = new Date(year, month, 1);
  const pad = (first.getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  const cells: Array<number | null> = [...Array(pad).fill(null), ...Array.from({ length: count }, (_, index) => index + 1)];
  while (cells.length % 7) cells.push(null);
  const inMonth = marks.filter(mark => mark.due.getFullYear() === year && mark.due.getMonth() === month);
  const dayMarks = inMonth.filter(mark => sameDay(mark.due, picked));
  const title = cursor.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  return <section className={`wall-calendar glass ${full ? 'full' : ''}`} aria-label="Calendar">
    <header>
      <h2>{title}</h2>
      <div>
        <button type="button" aria-label="Previous month" onClick={() => setCursor(new Date(year, month - 1, 1))}><ArrowLeft size={15} /></button>
        <button type="button" aria-label="Next month" onClick={() => setCursor(new Date(year, month + 1, 1))}><ArrowRight size={15} /></button>
      </div>
    </header>
    <div className="cal-week" aria-hidden="true">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => <span key={day}>{day}</span>)}</div>
    <div className="cal-grid" role="grid" aria-label={title}>
      {cells.map((day, index) => {
        if (!day) return <span key={`empty-${index}`} />;
        const date = new Date(year, month, day, 12);
        const hits = inMonth.filter(mark => sameDay(mark.due, date));
        const selected = sameDay(date, picked);
        const isToday = sameDay(date, today);
        return <button type="button" role="gridcell" key={day} className={`${selected ? 'selected' : ''} ${isToday ? 'today' : ''} ${hits.length ? 'has' : ''}`} aria-pressed={selected} aria-label={`${day} ${title}${hits.length ? `, ${hits.length} pieces` : ''}`} onClick={() => setPicked(date)}><b>{day}</b>{hits.length ? <i /> : null}</button>;
      })}
    </div>
    <div className="cal-day">
      <p>{picked.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      {dayMarks.length ? <ul>{dayMarks.map(mark => <li key={mark.id}><Link href={mark.href}><strong>{mark.title}</strong><small>{stateLabel(mark.state)} · {mark.by}</small></Link></li>)}</ul> : <p className="muted">Nothing dated this day.</p>}
      {full ? null : <Link href={`${base}/calendar`}>Open the month</Link>}
    </div>
  </section>;
}

function CalendarPage({ data, base }: { data: WorkspaceData; base: string }) {
  const marks = calendarMarks(data, base).filter(mark => mark.state === 'yours');
  return <>
    <PageHeading eyebrow="MAKE TIME FOR GREAT WORK" title="Your creative calendar." description="Keep your project dates in view. Select a day to see what’s coming up." />
    <MonthCalendar marks={marks} base={base} full />
  </>;
}

const posterWord: Record<Role, string> = { creator: 'Creator', brand: 'Brand', manager: 'Manager' };

function Opportunities({ data, update, base, notify }: { data: WorkspaceData; update: (data: WorkspaceData) => void; base: string; notify: (message: string) => void }) {
  const router = useRouter();
  const [query, setQuery] = useState(''); const [page, setPage] = useState(1);
  const posts = people.flatMap(person => person.work.filter(piece => piece.state === 'available').map(piece => ({ person, piece }))).filter(({person, piece}) => `${person.name} ${person.category} ${piece.title}`.toLowerCase().includes(query.toLowerCase()));
  const pages = Math.max(1, Math.ceil(posts.length / 6)); const currentPage = Math.min(page, pages);
  function copyPost(person: Person, title: string) {
    const existing = data.projects.find(item => item.title === title && item.brand === person.name);
    if (existing) { router.push(`${base}/projects/${existing.id}`); return; }
    if (data.projects.length >= 100) { notify('A workspace holds up to 100 projects.'); return; }
    const sample = briefs.find(item => item.title === title);
    const project: Project = sample
      ? { ...structuredClone(sample), id: crypto.randomUUID(), status: 'In progress', progress: 0 }
      : { id: crypto.randomUUID(), title, brand: person.name, category: person.category, status: 'In progress', progress: 0, due: formatDay(person.work.find(piece => piece.title === title)?.due || ''), budget: 0, color: person.color, description: `${person.name}, ${posterWord[person.seat].toLowerCase()}. ${person.description}`, offer: blankOffer() };
    update({ ...data, projects: [project, ...data.projects], activity: [`Copied “${title}” into your projects.`, ...data.activity].slice(0, 50) });
    notify('Copied into your projects.');
    router.push(`${base}/projects/${project.id}`);
  }
  return <>
    <PageHeading eyebrow="FIND YOUR NEXT COLLAB" title="Ideas looking for good company." description="Explore sample opportunities from creators, brands, and managers. Start a private draft from a brief that inspires you." />
    <div className="results-meta"><span>{posts.length} sample opportunities</span><label className="search-field"><Search size={15} /><input aria-label="Search opportunities" placeholder="Find your next idea" value={query} onChange={event => { setQuery(event.target.value); setPage(1); }} /></label></div>
    <div className="post-list">{posts.slice((currentPage - 1) * 6, currentPage * 6).map(({ person, piece }) => {
      const owned = data.projects.some(item => item.title === piece.title && item.brand === person.name);
      return <article className="post-row" key={`${person.id}:${piece.title}`}><span className={`spine ${person.color}`} /><div><p>{posterWord[person.seat]}</p><h2>{piece.title}</h2><p>{person.category}</p></div><div><strong>{piece.by}</strong><span>{formatDay(piece.due)}</span></div><button className="button secondary" type="button" onClick={() => copyPost(person, piece.title)}>{owned ? 'Open your draft' : 'Copy into a draft'}</button></article>;
    })}</div>{!posts.length ? <Empty title="No opportunities match." text="Try another name or creative interest." /> : null}<Pagination page={currentPage} total={pages} onChange={setPage} />
  </>;
}

function Dashboard(props: { role: Role; data: WorkspaceData; base: string; onCreate: () => void }) { return <CollaborationDashboard {...props} />; }
function Discover(props: { role: Role; data: WorkspaceData; savePerson: (id: string) => void; base: string }) { const params = useSearchParams(); return <CommunityDiscovery key={params.toString()} {...props} queryParams={params} />; }

function ProjectRoom({ project, data, update, base, notify }: { project?: Project; data: WorkspaceData; update: (data: WorkspaceData) => void; base: string; notify: (message: string) => void }) {
  const router = useRouter();
  const [tab, setTab] = useState('Overview');
  const [editing, setEditing] = useState(false);
  const [removing, setRemoving] = useState(false);
  if (!project) return <><Link className="back-link" href={`${base}/projects`}><ArrowLeft size={15} />All collaborations</Link><Empty title="This project is not in the workspace." text="It may belong to another role, or it was deleted on this device." /><Link className="button secondary empty-action" href={`${base}/projects`}>Return to the list</Link></>;
  const current = project;
  const offer = readOffer(current.offer);
  function changeStatus(status: Project['status']) {
    update({ ...data, projects: data.projects.map(item => item.id === current.id ? { ...item, status, progress: status === 'Completed' ? 100 : status === 'In review' ? Math.max(item.progress, 85) : item.progress } : item), activity: [`“${current.title}” moved to ${status.toLowerCase()}.`, ...data.activity].slice(0, 50) });
    notify('Status updated.');
  }
  function saveDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get('title') || '').trim();
    const brand = String(form.get('brand') || '').trim();
    const budget = Number(form.get('budget'));
    const due = String(form.get('due') || '').trim();
    const description = String(form.get('description') || '').trim();
    if (!title || !brand || !description || !due || !Number.isFinite(budget) || budget < 0) return;
    update({ ...data, projects: data.projects.map(item => item.id === current.id ? { ...item, title, brand, budget, due, description } : item), activity: [`Updated “${title}”.`, ...data.activity].slice(0, 50) });
    setEditing(false); notify('Draft updated.');
  }
  function saveOffer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const nextOffer = { deliverable: String(form.get('deliverable') || '').slice(0, 240), revisions: String(form.get('revisions') || '').slice(0, 240), usageWindow: String(form.get('usageWindow') || '').slice(0, 240), territory: String(form.get('territory') || '').slice(0, 240) };
    update({ ...data, projects: data.projects.map(item => item.id === current.id ? { ...item, offer: nextOffer } : item), activity: [`Saved the checklist for “${current.title}”.`, ...data.activity].slice(0, 50) });
    notify('Checklist saved.');
  }
  function removeProject() {
    update({ ...data, projects: data.projects.filter(item => item.id !== current.id), activity: [`Deleted “${current.title}”.`, ...data.activity].slice(0, 50) });
    notify('Draft deleted.');
    router.push(`${base}/projects`);
  }
  return <>
    <Link className="back-link" href={`${base}/projects`}><ArrowLeft size={15} />All collaborations</Link>
    <PageHeading title={current.title} description={`${current.category} for ${current.brand}. Due ${current.due}.`} action={<span className="room-actions"><button className="button secondary" type="button" onClick={() => setEditing(true)}><Pencil size={14} />Edit draft</button><button className="button secondary danger" type="button" onClick={() => setRemoving(true)}><Trash2 size={14} />Delete</button><span className={`badge ${current.status === 'In review' ? 'amber' : current.status === 'Completed' ? 'green' : ''}`}>{current.status}</span></span>} />
    <div className="filter-tabs">{['Overview', 'Brief', 'Activity'].map(item => <button className={tab === item ? 'selected' : ''} type="button" key={item} aria-pressed={tab === item} onClick={() => setTab(item)}>{item}</button>)}</div>
    <div className="project-room-grid">
      <section className="glass room-panel">
        {tab === 'Overview' ? <><Cover color={current.color} title={current.brand} /><div className="room-content"><p>{current.description}</p><div className="room-milestones">{['Creative brief', 'Content creation', 'Review & feedback', 'Project complete'].map((step, index) => <div key={step}><span className={current.progress >= [0, 40, 85, 100][index] ? 'done' : ''}>{current.progress >= [0, 40, 85, 100][index] ? <Check size={14} /> : index + 1}</span><div><strong>{step}</strong><p>{['The direction is written down.', 'The work is underway.', 'Someone still needs to look.', 'The draft is marked complete.'][index]}</p></div></div>)}</div></div></> : null}
        {tab === 'Brief' ? <div className="room-content"><h2>Offer notes</h2><p>Write what is being made, how many rounds, where it can run, and for how long. These notes are the plan. They are not a contract or a payment.</p><form className="stack-form checklist" onSubmit={saveOffer}><label>Deliverable<input name="deliverable" maxLength={240} defaultValue={offer.deliverable} placeholder="What is being made?" /></label><label>Revisions<input name="revisions" maxLength={240} defaultValue={offer.revisions} placeholder="How many rounds?" /></label><div className="form-grid"><label>Usage window<input name="usageWindow" maxLength={240} defaultValue={offer.usageWindow} /></label><label>Territory<input name="territory" maxLength={240} defaultValue={offer.territory} /></label></div><AssistButton task="scope" projectId={current.id} readForm>Check scope and changes</AssistButton><button className="button primary" type="submit">Save checklist</button></form><dl className="detail-list"><div><dt>Category</dt><dd>{current.category}</dd></div><div><dt>Budget note</dt><dd>USD {current.budget.toLocaleString('en-US')}</dd></div><div><dt>Due</dt><dd>{current.due}</dd></div></dl></div> : null}
        {tab === 'Activity' ? <div className="room-content"><h2>On this project</h2><div className="activity-list">{data.activity.filter(item => item.includes(current.title) || item.includes(`“${current.title}”`)).map((item, index) => <div key={`${index}-${item}`}><span className="activity-dot" /><p>{item}</p></div>)}</div>{!data.activity.some(item => item.includes(current.title)) ? <p className="muted">No local updates for this project yet.</p> : null}</div> : null}
      </section>
      <aside>
        <section className="glass project-summary"><h3>{current.brand}</h3><dl className="detail-list"><div><dt><CalendarDays size={14} />Due</dt><dd>{current.due}</dd></div><div><dt><BriefcaseBusiness size={14} />Budget note</dt><dd>{money(current.budget)}</dd></div><div><dt>Deliverable</dt><dd>{offer.deliverable || 'Not set'}</dd></div><div><dt>Revisions</dt><dd>{offer.revisions}</dd></div><div><dt>Usage</dt><dd>{offer.usageWindow}</dd></div><div><dt>Territory</dt><dd>{offer.territory}</dd></div></dl><label>Status<MenuSelect label="Status" value={current.status} onChange={next => changeStatus(next as Project['status'])} options={['In progress', 'In review', 'Completed'].map(item => ({ value: item, label: item }))} /></label><p className="small-note">This marks the draft. It does not approve a file or confirm a payment.</p></section>
        <Link className="glass project-chat-link" href={`${base}/inbox`}><MessageCircle size={19} /><div><strong>Inbox</strong><span>Notes with people you have saved.</span></div><ArrowUpRight size={16} /></Link>
      </aside>
    </div>
    {editing ? <Dialog title="Edit this draft." onClose={() => setEditing(false)}><form className="stack-form" onSubmit={saveDraft}><label>Title<input name="title" required maxLength={100} defaultValue={current.title} /></label><label>Brand / client<input name="brand" required maxLength={80} defaultValue={current.brand} /></label><div className="form-grid"><label>Budget note (USD)<input name="budget" type="number" min="0" max="10000000" step="0.01" required defaultValue={current.budget} /></label><label>Due<input name="due" required maxLength={40} defaultValue={current.due} /></label></div><label>Description<textarea name="description" required maxLength={2000} rows={5} defaultValue={current.description} /></label><button className="button primary" type="submit">Save draft</button></form></Dialog> : null}
    {removing ? <Dialog title="Delete this draft?" onClose={() => setRemoving(false)}><p>This removes “{current.title}” from this workspace on this device. Export first if you still need it.</p><div className="dialog-actions"><button className="button secondary" type="button" onClick={() => setRemoving(false)}>Keep it</button><button className="button primary" type="button" onClick={removeProject}>Delete draft</button></div></Dialog> : null}
  </>;
}

function Inbox({ data, update, demo, base, notify }: { data: WorkspaceData; update: (data: WorkspaceData) => void; demo: boolean; base: string; notify: (message: string) => void }) {
  const params = useSearchParams();
  const requested = params.get('with');
  const contacts = people.filter(person => demo ? ['maya', 'arjun', 'sofia'].includes(person.id) || data.saved.includes(person.id) || (data.messages[person.id]?.length ?? 0) > 0 : data.saved.includes(person.id));
  const [active, setActive] = useState(requested && contacts.some(person => person.id === requested) ? requested : contacts[0]?.id || '');
  const [text, setText] = useState('');
  const [filter, setFilter] = useState('');
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (requested && contacts.some(person => person.id === requested)) setActive(requested);
    else if (!contacts.some(person => person.id === active)) setActive(contacts[0]?.id || '');
  }, [requested, contacts, active]);
  const messages = data.messages[active] || [];
  const person = contacts.find(item => item.id === active);
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [active, messages.length]);
  function send(event: FormEvent) {
    event.preventDefault();
    const body = text.trim();
    if (!body || !person) return;
    if (messages.length >= 200) { notify('This conversation has reached its 200-message limit.'); return; }
    update({ ...data, messages: { ...data.messages, [active]: [...messages, { id: crypto.randomUUID(), text: body, mine: true, time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) }] }, activity: [`Saved a note for ${person.name}.`, ...data.activity].slice(0, 50) });
    setText('');
  }
  const visible = contacts.filter(item => item.name.toLowerCase().includes(filter.toLowerCase()));
  if (!contacts.length) return <><PageHeading title="Inbox" description="Notes with people you save in Discover. A note stays in this workspace. It is not sent." /><div className="glass inbox-empty"><Empty title="No one saved yet." text="Open Discover, save a person, then come back to write the first note." /><Link className="button primary empty-action" href={`${base}/discover`}>Open Discover <ArrowRight size={15} /></Link></div></>;
  return <>
    <PageHeading title="Inbox" description="Notes with people you have saved. Prepare your next introduction or collaboration note. Drafts stay private." />
    <AssistButton task="reply" threadId={active} projectId="none">Prepare a reply for this conversation</AssistButton>
    <div className="inbox-layout glass">
      <aside className="conversation-list">
        <label className="search-field"><Search size={15} /><input aria-label="Search conversations" value={filter} onChange={event => setFilter(event.target.value)} placeholder="Find a conversation" /></label>
        {visible.map(item => <button className={`conversation ${active === item.id ? 'active' : ''}`} type="button" key={item.id} onClick={() => setActive(item.id)}><Avatar person={item} /><div><strong>{item.name}</strong><span>{data.messages[item.id]?.at(-1)?.text || 'No note yet'}</span></div></button>)}
        {!visible.length ? <p className="small-note">No conversation matches that name.</p> : null}
      </aside>
      <section className="chat-panel">{person ? <><header><Avatar person={person} /><div><strong>{person.name}</strong><span>{person.category}, {person.country}</span></div></header><div className="chat-messages">{messages.map(message => <div className={`message ${message.mine ? 'mine' : ''}`} key={message.id}><p>{message.text}</p><span>{message.time}</span></div>)}{!messages.length ? <p className="muted chat-empty">No note yet. Write the first one below.</p> : null}<div ref={end} /></div><form className="message-composer" onSubmit={send}><input aria-label="Message" placeholder={`Note for ${person.name}`} value={text} maxLength={4000} onChange={event => setText(event.target.value)} /><button className="button primary" type="submit" aria-label="Save note" disabled={!text.trim()}><Send size={17} /></button></form><p className="chat-disclaimer">This note stays in the workspace. It is not sent.</p></> : <p className="muted chat-empty">Choose a conversation.</p>}</section>
    </div>
  </>;
}

function Portfolio({ data, role, onEdit }: { data: WorkspaceData; role: Role; onEdit: () => void }) {
  const [page, setPage] = useState(1); const pages = Math.max(1, Math.ceil(data.projects.length / 3)); const currentPage = Math.min(page, pages);
  return <><PageHeading eyebrow="YOUR CREATIVE IDENTITY" title={role === 'creator' ? 'Make your work speak.' : role === 'brand' ? 'A brand worth creating for.' : 'The people behind the projects.'} description="Your story, your strengths, and the collaborations you want to build." action={<button className="button primary" type="button" onClick={onEdit}><Pencil size={15} />Edit profile</button>} /><section className={`portfolio-hero glass profile-${role}`}><div className="profile-banner"><span>LET’S MAKE GOOD THINGS.</span><i aria-hidden="true">✳</i></div><div className="portfolio-identity"><button className="account-avatar-button" type="button" aria-label="Change profile photo" onClick={onEdit}><AccountAvatar size="large" profile={data.profile} role={role} /></button><div><h2>{data.profile.name}</h2><p>{data.profile.specialty || 'Add your creative specialty'} · {data.profile.country || 'Add your country'}</p></div><span className="badge">Private profile draft</span></div><p className="portfolio-bio">{data.profile.bio || 'What do you love creating? Tell your future collaborators a little about yourself.'}</p><div className="profile-details"><div><span>Creative interests</span><p>{data.profile.industries?.join(' · ') || 'Add the industries you love'}</p></div><div><span>{role === 'brand' ? 'Looking to create' : 'What I bring'}</span><p>{data.profile.services?.join(' · ') || 'Add your services and skills'}</p></div><div><span>Languages</span><p>{data.profile.languages?.join(' · ') || 'Add your languages'}</p></div></div>{data.profile.socials?.length ? <div className="profile-social-links">{data.profile.socials.map(social => <a className="button secondary" key={social.url} href={social.url} target="_blank" rel="noopener noreferrer">{social.platform}<ArrowUpRight size={14} /></a>)}</div> : null}</section><div className="section-heading"><h2>From your workspace</h2><span className="sample-caption">Project drafts · not published case studies</span></div><div className="portfolio-work">{data.projects.slice((currentPage - 1) * 3, currentPage * 3).map(project => <article className="glass" key={project.id}><Cover color={project.color} title={project.brand} /><div><span className="badge">{project.status}</span><h3>{project.title}</h3><p>{project.description}</p></div></article>)}</div>{!data.projects.length ? <Empty title="Your creative story starts here." text="Projects you plan in this workspace appear here. Public portfolio sharing is coming later." /> : null}<Pagination page={currentPage} total={pages} onChange={setPage} /></>;
}

function Clients({ data, base, onCreate }: { data: WorkspaceData; base: string; onCreate: () => void }) {
  const [page, setPage] = useState(1);
  const groups = Array.from(new Map(data.projects.map(project => [project.brand, project])).values());
  const pages = Math.max(1, Math.ceil(groups.length / 6));
  const currentPage = Math.min(page, pages);
  return <>
    <PageHeading eyebrow="YOUR CLIENT CIRCLE" title="Different brands. One clear view." description="Keep every client’s projects and planned budgets together." action={<button className="button primary" type="button" onClick={onCreate}><Plus size={16} />Add a piece</button>} />
    <div className="roster">{groups.slice((currentPage - 1) * 6, currentPage * 6).map(project => {
      const jobs = data.projects.filter(item => item.brand === project.brand);
      const total = jobs.reduce((sum, item) => sum + item.budget, 0);
      return <Link className="roster-row" key={project.brand} href={`${base}/projects/${project.id}`}><span className={`client-logo ${project.color}`}>{project.brand.slice(0, 2)}</span><div><h2>{project.brand}</h2><p>{jobs.length} project{jobs.length === 1 ? '' : 's'} · {money(total)} in draft budgets</p></div><ol>{jobs.slice(0, 3).map(job => <li key={job.id}>{job.title}</li>)}{jobs.length > 3 ? <li>+{jobs.length - 3} more projects</li> : null}</ol><span className="text-link">Open <ArrowUpRight size={15} /></span></Link>;
    })}</div>
    <Pagination page={currentPage} total={pages} onChange={setPage} />
    {!groups.length ? <div className="glass"><Empty title="The roster is empty." text="Add a project and its client will appear here." /><button className="button secondary empty-action" type="button" onClick={onCreate}><Plus size={15} />Add a piece</button></div> : null}
  </>;
}

function Settings({ role, data, update, demo, signOut, notify }: { role: Role; data: WorkspaceData; update: (data: WorkspaceData) => void; demo: boolean; signOut: () => void; notify: (message: string) => void }) {
  const [reset, setReset] = useState(false);
  function exportData() {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), localDrafts: data }, null, 2)], { type: 'application/json' }));
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'soshss-workspace-drafts.json'; anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <>
    <PageHeading title="Settings" description="How this workspace is stored, what you can export, and the accounts that are not linked." />
    <div className="ledger">
      <section className="glass settings-panel"><h2>Workspace</h2><div className="setting-row"><div><strong>Appearance</strong><p>Dark glass, with solid panels when reduced transparency is enabled.</p></div></div><div className="setting-row"><div><strong>Motion</strong><p>Follows your device’s reduced-motion setting.</p></div></div><div className="setting-row"><div><strong>Storage</strong><p>{demo ? 'Saved in this browser only. Profile edits save separately.' : 'Saved to your account with a local recovery copy. Profile edits save separately.'}</p></div></div><div className="setting-row"><div><strong>Export</strong><p>Download projects, profile, checklist, shortlist and notes as JSON.</p></div><button className="button secondary" type="button" onClick={exportData}><ArrowDownToLine size={15} />Export JSON</button></div></section>
      <section className="glass settings-panel"><h2>Accounts</h2><p className="muted">SOSH’SS does not link these accounts or read their numbers.</p>{['Instagram', 'YouTube', 'LinkedIn', 'TikTok'].map(platform => <div className="setting-row" key={platform}><div><strong>{platform}</strong></div><span className="muted">Not connected</span></div>)}</section>
      <section className="glass settings-panel"><h2>This session</h2><p className="muted">{demo ? 'This workspace opened without an account. Restore starter projects puts the original pieces and notes back. The profile you edited stays.' : 'You are signed in. Workspace changes save automatically when connected. Check the cloud status above before closing.'}</p><button className="button secondary" type="button" onClick={signOut}><LogOut size={15} />Sign out</button>{demo ? <button className="text-button reset-button" type="button" onClick={() => setReset(true)}>Restore starter projects</button> : null}</section>
    </div>
    {reset ? <Dialog title="Restore starter projects?" onClose={() => setReset(false)}><p>This puts the original {role} projects, notes, and activity back in this browser. The profile you edited stays.</p><div className="dialog-actions"><button className="button secondary" type="button" onClick={() => setReset(false)}>Keep my changes</button><button className="button primary" type="button" onClick={() => { update(resetSample(role, data.profile)); setReset(false); notify('Starter projects restored. Your profile was kept.'); }}>Restore projects</button></div></Dialog> : null}
  </>;
}
