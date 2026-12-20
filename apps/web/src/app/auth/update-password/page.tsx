'use client';
import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { browserSupabase } from '@/lib/supabase/client';
export default function UpdatePassword() {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = new FormData(event.currentTarget);
    if (form.get('password') !== form.get('confirm')) { setMessage('The passwords do not match.'); return; }
    const client = browserSupabase(); if (!client) { setMessage('Account connection is not configured yet.'); return; }
    setBusy(true);
    try { const code = new URLSearchParams(location.search).get('code'); if (code) { const result = await client.auth.exchangeCodeForSession(code); if (result.error) throw result.error; history.replaceState(null, '', '/auth/update-password'); }
      const { error } = await client.auth.updateUser({ password: String(form.get('password')) }); if (error) throw error; await client.auth.signOut(); setMessage('Password updated. You can now sign in.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Unable to reset password. Request a new link.'); } finally { setBusy(false); }
  }
  return <main className="standalone"><section className="auth-card glass"><h1>A fresh start.</h1><p>Choose a new password for your account.</p><form className="stack-form" onSubmit={submit}><label>New password<input name="password" type="password" autoComplete="new-password" required minLength={10} maxLength={128} /></label><label>Confirm password<input name="confirm" type="password" autoComplete="new-password" required minLength={10} maxLength={128} /></label><button className="button primary" disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button></form><p role="status">{message}</p><Link href="/login">Back to sign in</Link></section></main>;
}
