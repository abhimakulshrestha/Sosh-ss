'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Camera, Check, LoaderCircle, X } from 'lucide-react';
import { editableProfile, profileFields, type ProfileFields, type UserProfile } from '@/lib/profile';
import type { Role } from '@/lib/types';

export function useAccountProfile(role: Role, demo: boolean, ready: boolean, storageKey: string, profile: UserProfile, apply: (profile: UserProfile) => void) {
  const latest = useRef({ profile, apply }); latest.current = { profile, apply };
  const [revision, setRevision] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(demo);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [accountEmail, setAccountEmail] = useState('');
  const [backup, setBackup] = useState<UserProfile | null>(null);
  const lock = useRef(false);
  const loading = useRef(0);
  const endpoint = `/api/profile/${role}`;
  async function load(signal?: AbortSignal) {
    if (lock.current) return;
    loading.current++; setBusy(true);
    try {
      const response = await fetch(endpoint, { cache: 'no-store', signal }); const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Unable to load your profile.');
      if (signal?.aborted) return;
      if (payload.profile) {
        const fields = editableProfile(payload.profile);
        const local = latest.current.profile;
        if (JSON.stringify(editableProfile(local)) !== JSON.stringify(fields)) {
          localStorage.setItem(`${storageKey}:profile-recovery`, JSON.stringify(local)); setBackup(local);
        } else {
          const saved = localStorage.getItem(`${storageKey}:profile-recovery`);
          if (saved) { try { setBackup(editableProfile(JSON.parse(saved))); } catch {} }
        }
        latest.current.apply({ ...fields, avatar_path: payload.profile.avatar_path || null });
      }
      setAccountEmail(payload.accountEmail || ''); setRevision(payload.revision); setLoaded(true);
      setMessage(payload.profile ? 'Account profile loaded.' : 'Save your profile to keep these details with your account.');
    } catch (error) { if (!signal?.aborted) setMessage(error instanceof Error ? error.message : 'Profile unavailable.'); }
    finally { loading.current--; setBusy(loading.current > 0); }
  }
  useEffect(() => { if (demo || !ready) return; const controller = new AbortController(); void load(controller.signal); return () => controller.abort(); }, [role, demo, ready]);
  async function save(fields: ProfileFields) {
    if (lock.current || loading.current) throw new Error('A profile change is already in progress.');
    if (!demo && !loaded) throw new Error('Load the account profile before saving.');
    const validated = profileFields.parse(fields);
    lock.current = true; setBusy(true);
    try {
      if (demo) { latest.current.apply({ ...validated, avatar_path: null }); setMessage('Profile saved in this browser.'); return; }
      const response = await fetch(endpoint, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ profile: validated, revision }) });
      const payload = await response.json(); if (!response.ok) throw new Error(payload.error || 'Profile save failed.');
      latest.current.apply(payload.profile); setRevision(payload.revision); setMessage('Profile saved to your account.');
      try { localStorage.removeItem(`${storageKey}:profile-recovery`); } catch {} setBackup(null);
    } finally { lock.current = false; setBusy(false); }
  }
  async function photo(file: File | null) {
    if (demo || !loaded || revision === null) throw new Error('Sign in and save your profile before changing its photo.');
    if (lock.current || loading.current) throw new Error('A profile change is already in progress.');
    if (file && (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024)) throw new Error('Use a JPEG, PNG or WebP photo under 5 MB.');
    lock.current = true; setBusy(true);
    try {
      const response = await fetch(`${endpoint}/avatar`, { method: file ? 'PUT' : 'DELETE', headers: { 'If-Match': String(revision), ...(file ? { 'Content-Type': file.type } : {}) }, ...(file ? { body: file } : {}) });
      const payload = await response.json(); if (!response.ok) throw new Error(payload.error || 'Photo change failed.');
      latest.current.apply({ ...latest.current.profile, avatar_path: payload.avatar_path }); setRevision(payload.revision);
      setMessage(payload.cleanupPending ? 'Photo changed. An older private file could not be cleaned up; contact support before relying on permanent removal.' : file ? 'Profile photo saved.' : 'Profile photo removed.');
    } finally { lock.current = false; setBusy(false); }
  }
  return { revision, loaded, busy, message, accountEmail, backup, load, save, photo };
}
type ProfileStore = ReturnType<typeof useAccountProfile>;

export function AccountAvatar({ profile, role, size = '' }: { profile: UserProfile; role: Role; size?: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [profile.avatar_path]);
  return <span className={`avatar purple ${size}`}>{profile.avatar_path && !failed ? <img src={`/api/profile/${role}/avatar?v=${encodeURIComponent(profile.avatar_path)}`} alt="" onError={() => setFailed(true)} /> : profile.name.split(' ').map(part => part[0]).join('').slice(0, 2) || 'S'}</span>;
}

export function ProfileEditor({ profile, role, demo, store, onClose }: { profile: UserProfile; role: Role; demo: boolean; store: ProfileStore; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [fields, setFields] = useState(() => editableProfile(profile));
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [formVersion, setFormVersion] = useState(0);
  const [removePhoto, setRemovePhoto] = useState(false);
  useEffect(() => { const dialog = ref.current; const prior = document.activeElement as HTMLElement | null; dialog?.showModal(); return () => { dialog?.close(); prior?.focus(); }; }, []);
  function field(key: keyof ProfileFields, value: unknown) { setFields(current => ({ ...current, [key]: value })); setSaved(false); }
  async function submit(event: FormEvent) {
    event.preventDefault(); setError(''); setSaved(false);
    const form = new FormData(event.currentTarget as HTMLFormElement);
    const tagValues = Object.fromEntries(['languages', 'industries', 'services'].map(key => [key, [...new Set(String(form.get(key) || '').split(',').map(value => value.trim()).filter(Boolean))]]));
    const parsed = profileFields.safeParse({ ...fields, ...tagValues });
    if (!parsed.success) { setError(parsed.error.issues.map(issue => `${issue.path.join('.')}: ${issue.message}`).join(' ')); return; }
    try { await store.save(parsed.data); setFields(parsed.data); setSaved(true); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Save failed. Your form has been preserved.'); }
  }
  async function upload(file: File | null) { setError(''); try { await store.photo(file); setRemovePhoto(false); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Photo update failed.'); } }
  const tags = (key: 'languages' | 'industries' | 'services', label: string, hint: string) => <label>{label}<input name={key} maxLength={1600} defaultValue={fields[key].join(', ')} key={`${key}:${formVersion}`} onChange={() => setSaved(false)} placeholder={hint} /><small>Separate entries with commas; up to 20.</small></label>;
  return <dialog ref={ref} className="dialog glass profile-editor" aria-labelledby="profile-editor-title" onCancel={onClose}>
    <div className="dialog-header"><div><span className="eyebrow">YOUR {role.toUpperCase()} PROFILE</span><h2 id="profile-editor-title">Make it yours.</h2></div><button className="icon-button" type="button" aria-label="Close profile editor" onClick={onClose}><X size={22} /></button></div>
    <p>{demo ? 'This profile stays in this browser. Sign in to keep it on your account and add a photo.' : 'These details stay with your account. Add only what you want kept there.'}</p>
    <div className="profile-photo-edit"><AccountAvatar profile={profile} role={role} size="large" /><div><label className="button secondary"><Camera size={16} />Add or change photo<input className="photo-file-input" type="file" accept="image/jpeg,image/png,image/webp" disabled={demo || !store.loaded || store.busy || store.revision === null} onChange={e => { const file = e.target.files?.[0]; if (file) void upload(file); e.target.value = ''; }} /></label><small>JPEG, PNG or WebP · 5 MB maximum. Cropped to a square.</small>{profile.avatar_path ? <button className="text-button" type="button" onClick={() => setRemovePhoto(true)} disabled={store.busy}>Remove photo</button> : null}{!demo && store.revision === null ? <small>Save your profile first to enable photo uploads.</small> : null}</div></div>
    {removePhoto ? <div className="assistant-approval"><p>Remove this account photo?</p><button className="button secondary" type="button" disabled={store.busy} onClick={() => void upload(null)}>Confirm photo removal</button><button className="text-button" type="button" onClick={() => setRemovePhoto(false)}>Keep photo</button></div> : null}
    {store.accountEmail ? <p className="muted">Sign-in email: {store.accountEmail}</p> : null}
    {store.backup ? <div className="profile-recovery"><p>A previous local profile was preserved before loading your account. Saving this form replaces that recovery copy.</p><button className="text-button" type="button" onClick={() => { setFields(editableProfile(store.backup!)); setFormVersion(value => value + 1); setSaved(false); }}>Use previous local details in this form</button></div> : null}
    <form className="stack-form" onSubmit={submit}><fieldset disabled={store.busy || (!demo && !store.loaded)}>
      <label>Display name<input required maxLength={80} value={fields.name} onChange={e => field('name', e.target.value)} autoComplete="name" /></label>
      <label>Your story<textarea rows={4} maxLength={1000} value={fields.bio} onChange={e => field('bio', e.target.value)} /></label>
      <label>Working as<select value={fields.organization_type} onChange={e=>field('organization_type',e.target.value)}><option value="individual">Individual / independent professional</option><option value="brand">Brand / company</option><option value="agency">Agency / studio</option></select></label>
      <div className="form-grid"><label>Country<input maxLength={80} value={fields.country} onChange={e => field('country', e.target.value)} autoComplete="country-name" /></label><label>City<input maxLength={80} value={fields.city} onChange={e => field('city', e.target.value)} autoComplete="address-level2" /></label></div>
      <div className="form-grid"><label>Specialty<input maxLength={100} value={fields.specialty} onChange={e => field('specialty', e.target.value)} /></label><label>Company / agency<input maxLength={120} value={fields.company} onChange={e => field('company', e.target.value)} autoComplete="organization" /></label></div>
      <div className="form-grid"><label>Timezone<input maxLength={80} value={fields.timezone} onChange={e => field('timezone', e.target.value)} placeholder="Asia/Kolkata" /></label><label>Availability<select value={fields.availability} onChange={e => field('availability', e.target.value)}><option value="unspecified">Prefer not to say</option><option value="open">Open to collaborations</option><option value="busy">Limited availability</option><option value="unavailable">Not available</option></select></label></div>
      {tags('languages', 'Languages', 'English, Hindi')}{tags('industries', 'Preferred industries', 'Fashion, technology')}{tags('services', role === 'brand' ? 'Content you commission' : 'Services / content you create', 'Short videos, photography, campaign management')}
      <label>Website<input type="url" maxLength={500} value={fields.website} onChange={e => field('website', e.target.value)} placeholder="https://" /></label>
      <details><summary>Optional contact details</summary><p>Kept in your private profile. They are not included automatically in assistant requests.</p><div className="form-grid"><label>Contact email<input type="email" maxLength={254} value={fields.contact_email} onChange={e => field('contact_email', e.target.value)} /></label><label>Contact phone<input type="tel" maxLength={30} value={fields.contact_phone} onChange={e => field('contact_phone', e.target.value)} /></label></div></details>
      <div className="profile-socials"><h3>Social links</h3><p>Links you provide; account verification and analytics are not connected.</p>{fields.socials.map((social, index) => <div className="profile-social-row" key={index}><label>Platform {index + 1}<input maxLength={40} value={social.platform} onChange={e => field('socials', fields.socials.map((s, i) => i === index ? { ...s, platform: e.target.value } : s))} /></label><label>Profile URL {index + 1}<input type="url" maxLength={500} value={social.url} onChange={e => field('socials', fields.socials.map((s, i) => i === index ? { ...s, url: e.target.value } : s))} placeholder="https://" /></label><button type="button" className="icon-button" aria-label={`Remove social link ${index + 1}`} onClick={() => field('socials', fields.socials.filter((_, i) => i !== index))}><X size={16} /></button></div>)}<button type="button" className="text-button" disabled={fields.socials.length >= 8} onClick={() => field('socials', [...fields.socials, { platform: '', url: '' }])}>Add social link</button></div>
      <button className="button primary" type="submit">{store.busy ? <LoaderCircle className="spin" size={16} /> : <Check size={16} />}Save profile</button>
    </fieldset></form>
    {error ? <p role="alert" className="form-error">{error}</p> : null}{saved ? <p className="form-success" role="status">{demo ? 'Profile saved in this browser.' : 'Profile saved to your account.'}</p> : null}{store.message ? <p role="status" className="muted">{store.message}</p> : null}
    {!demo ? <button type="button" className="text-button" disabled={store.busy} onClick={() => void store.load()}>Reload saved account profile</button> : null}
  </dialog>;
}
