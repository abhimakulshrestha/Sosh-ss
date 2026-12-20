'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, ArrowUpRight, Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { Brand } from './brand';
import { CollectiveScene } from './collective-scene';
import { MenuSelect } from './menu-select';
import { browserSupabase } from '@/lib/supabase/client';
import { isRole, type Role } from '@/lib/types';
import { authMessage, signupDetails } from '@/lib/onboarding';

export function Entry() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'signup' | 'reset'>('login');
  const [role, setRole] = useState<Role>('creator');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [demoAccounts, setDemoAccounts] = useState(false);
  const [resendAt, setResendAt] = useState(0);
  const [signupStep,setSignupStep] = useState(1);
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('mode') === 'signup') setMode('signup');
    if (params.get('error') === 'verification') setError('This verification link expired or could not be opened. Request a fresh confirmation below.');
  }, []);
  useEffect(() => { const abort = new AbortController(); fetch('/api/demo-login', { signal: abort.signal }).then(r => r.json()).then(data => setDemoAccounts(data.enabled === true)).catch(() => {}); return () => abort.abort(); }, []);
  async function enterDemo(selected: Role) {
    setBusy(true); setError('');
    try { const response = await fetch('/api/demo-login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: selected }) }); const payload = await response.json(); if (!response.ok) throw new Error(payload.error); router.replace(`/app/${selected}/dashboard`); router.refresh(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Sign-in failed.'); }
    finally { setBusy(false); }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setMessage('');
    if(mode==='signup' && signupStep===1) { setSignupStep(2); return; }
    const supabase = browserSupabase();
    if (!supabase) { setError('Sign-in is not connected on this server. Open a workspace below.'); return; }
    const data = new FormData(event.currentTarget);
    const email = String(data.get('email') || '').trim();
    const password = String(data.get('password') || '');
    setBusy(true);
    try {
      if (mode === 'reset') {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/auth/update-password` });
        if (resetError) throw resetError;
        setMessage('If an account exists, a recovery link will arrive in your inbox.');
      } else if (mode === 'signup') {
        const details = signupDetails.safeParse({ full_name: String(data.get('name') || ''), role, country: String(data.get('country') || ''), company: String(data.get('company') || ''), specialty: String(data.get('specialty') || ''), organization_type: role === 'brand' ? 'brand' : role === 'manager' ? String(data.get('organization_type') || 'individual') : 'individual' });
        if (!details.success) throw new Error(details.error.issues[0].message);
        const { data: result, error: signUpError } = await supabase.auth.signUp({ email, password, options: { data: details.data, emailRedirectTo: `${location.origin}/auth/callback` } });
        if (signUpError) throw signUpError;
        if (result.session) { router.replace(`/app/${role}/dashboard`); router.refresh(); }
        else { setResendAt(Date.now() + 60000); setMessage('Check your inbox and spam folder. Open the confirmation link to activate your account.'); }
      } else {
        const { data: result, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        const selected = result.user.user_metadata.role;
        router.replace(`/app/${isRole(selected) ? selected : 'creator'}/dashboard`); router.refresh();
      }
    } catch (err) { setError(authMessage(err as { code?: string; message?: string })); }
    finally { setBusy(false); }
  }

  async function resend(form: HTMLFormElement | null) {
    const email = String(form ? new FormData(form).get('email') || '' : '').trim();
    if (!email || !form?.querySelector<HTMLInputElement>('input[name="email"]')?.reportValidity()) return;
    if (Date.now() < resendAt) { setError('Please wait a minute before requesting another confirmation.'); return; }
    const client = browserSupabase(); if (!client) return;
    setBusy(true); setError('');
    try { const { error } = await client.auth.resend({ type: 'signup', email, options: { emailRedirectTo: `${location.origin}/auth/callback` } }); if (error) throw error; setResendAt(Date.now() + 60000); setMessage('If this address needs verification, a new confirmation link has been requested.'); }
    catch (error) { setError(authMessage(error as { code?: string; message?: string })); }
    finally { setBusy(false); }
  }

  return <main className="entry-page">
    <div className="entry-content">
      <header className="entry-nav"><Brand /><Link href="/about">About <ArrowUpRight size={15} /></Link></header>
      <div className="door-layout">
        <section className="door-copy"><span className="eyebrow">A LITTLE LESS SOLO. A LOT MORE POSSIBLE.</span><h1>Your talent.<br /><em>Good company.</em></h1><p className="door-lead">Creators, brands, and the people who bring them together. Find your next collaboration here.</p><CollectiveScene href="/about#your-space" compact /><div className="door-footnote"><span>01 / Bring your work</span><span>02 / Find your people</span></div></section>
        <section className="auth-card glass door-card">
          <p className="door-kicker">{mode === 'login' ? 'Sign in' : mode === 'signup' ? `Create an account · ${signupStep} / 2` : 'Recovery'}</p>
          <h2>{mode === 'login' ? 'Welcome in.' : mode === 'signup' ? signupStep === 1 ? 'Choose how you’ll work.' : 'Secure your account.' : 'Find your way back.'}</h2>
          <p>{mode === 'login' ? 'Your people, projects, and next big idea.' : mode === 'signup' ? signupStep === 1 ? 'One account. Choose the creative space that fits you.' : 'Use an email you can verify and a unique password.' : 'We’ll send a link if an account exists for this email.'}</p>
          <form onSubmit={submit}>
            {mode === 'signup' ? <div hidden={signupStep!==1}><fieldset className="signup-roles"><legend>How will you use SOSH’SS?</legend>{(['creator','brand','manager'] as const).map(item => <label key={item}><input type="radio" name="role" value={item} checked={role === item} onChange={() => setRole(item)} />{item === 'manager' ? 'Agency / manager' : item === 'brand' ? 'Brand' : 'Creator'}<small>{item === 'creator' ? 'Create & collaborate' : item === 'brand' ? 'Commission content' : 'Connect & manage'}</small></label>)}</fieldset><div className="signup-fields"><label>{role === 'creator' ? 'Your name' : 'Your contact name'}<input name="name" autoComplete="name" required minLength={2} maxLength={80} /></label><label>Country<input name="country" autoComplete="country-name" required minLength={2} maxLength={80} placeholder="India, United States…" /></label>{role !== 'creator' ? <label>{role === 'brand' ? 'Brand name' : 'Agency / trading name'}<input name="company" autoComplete="organization" required minLength={2} maxLength={120} /></label> : null}<label>{role === 'brand' ? 'Industry' : 'Your specialty'}<input name="specialty" required minLength={2} maxLength={100} placeholder={role === 'brand' ? 'Fashion, food, technology…' : 'Video, strategy, photography…'} /></label></div>{role === 'manager' ? <label>Working as<MenuSelect label="Working as" name="organization_type" options={[{ value:'individual',label:'Independent social media manager' },{ value:'agency',label:'Agency / studio' }]} /></label> : null}</div> : null}
            <fieldset className="auth-credentials" hidden={mode === 'signup' && signupStep===1} disabled={mode === 'signup' && signupStep===1}><label>Email address<input type="email" name="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" /></label>
            {mode !== 'reset' ? <label>Password<div className="password-input"><input name="password" type={showPassword ? 'text' : 'password'} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required minLength={mode === 'signup' ? 10 : 1} maxLength={128} placeholder={mode === 'signup' ? 'At least 10 characters' : 'Enter your password'} /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label> : null}
            </fieldset>{mode === 'signup' && signupStep===2 ? <button className="text-button" type="button" onClick={()=>setSignupStep(1)}>Back to your details</button> : null}{mode === 'login' ? <button type="button" className="text-button forgot" onClick={() => { setMode('reset'); setError(''); setMessage(''); }}>Forgot password?</button> : null}
            {error ? <p role="alert" className="form-error">{error}</p> : null}{message ? <p role="status" className="form-success">{message}</p> : null}
            <button className="button primary auth-submit" disabled={busy}>{busy ? <LoaderCircle className="spin" size={18} /> : <>{mode === 'login' ? 'Let’s create' : mode === 'signup' ? signupStep===1 ? 'Continue to account details' : 'Create your account' : 'Send recovery link'}<ArrowRight size={17} /></>}</button>
            {(mode === 'login' || (mode === 'signup' && signupStep===2)) ? <button className="text-button resend-confirmation" type="button" disabled={busy} onClick={event => void resend(event.currentTarget.form)}>Resend confirmation email</button> : null}
          </form>
          <p className="auth-switch">{mode === 'login' ? 'New around here? ' : 'Already have an account? '}<button type="button" className="text-button" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setSignupStep(1); setError(''); setMessage(''); }}>{mode === 'login' ? 'Create an account' : 'Sign in'}</button></p>
            {demoAccounts ? <><div className="divider"><span>Try a saved demo account</span></div><div className="demo-options">{(['creator', 'brand', 'manager'] as const).map(item => <button className="button secondary" disabled={busy} type="button" key={item} onClick={() => void enterDemo(item)}>{item}<ArrowUpRight size={13} /></button>)}</div></> : null}
            <details className="preview-roles"><summary>Explore without an account</summary>
          <div className="demo-options">{(['creator', 'brand', 'manager'] as const).map(item => <Link key={item} href={`/demo/${item}/dashboard`}>{item}<ArrowUpRight size={13} /></Link>)}</div>
          <p className="demo-explainer">Fictional previews, saved only in this browser.</p></details>
        </section>
      </div>
      <footer className="entry-footer"><span>© {new Date().getFullYear()} SOSH’SS</span><span>Good things happen together.</span></footer>
    </div>
  </main>;
}
