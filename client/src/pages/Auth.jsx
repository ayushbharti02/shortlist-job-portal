import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { api, errMsg } from '../lib/api';
import { setUser, notify } from '../store';
import { Field, Logo, Spinner } from '../components/ui';

function Shell({ title, sub, children, footer }) {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-[0.9fr,1.1fr]">
      <div className="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Logo light />
        <div>
          <p className="font-display text-5xl font-bold leading-[1.02]">Every application, with a status.</p>
          <p className="mt-5 max-w-sm text-white/70">Applied, shortlisted, hired. No more wondering whether anyone read your resume.</p>
        </div>
        <div className="flex gap-2" aria-hidden="true">
          {['Applied', 'Shortlisted', 'Hired'].map((s, i) => (
            <span key={s} className={`rounded-full px-3 py-1 text-xs font-semibold ${i === 1 ? 'bg-mark text-ink' : 'bg-white/10 text-white/70'}`}>{s}</span>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <h1 className="text-4xl font-bold">{title}</h1>
          <p className="mt-2 text-slate">{sub}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-8 text-center text-sm text-slate">{footer}</p>
        </div>
      </div>
    </div>
  );
}

function useAuthSubmit() {
  const dispatch = useDispatch();
  const nav = useNavigate();
  const loc = useLocation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = async (path, body) => {
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post(path, body);
      try { localStorage.setItem('sl_token', data.token); } catch { /* ignore */ }
      dispatch(setUser(data.user));
      dispatch(notify(`Welcome, ${data.user.name.split(' ')[0]}.`));
      const home = data.user.role === 'recruiter' ? '/recruiter' : '/dashboard';
      nav(loc.state?.from && data.user.role === 'candidate' ? loc.state.from : home, { replace: true });
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy(false);
    }
  };
  return { run, busy, error };
}

export function Login() {
  const { run, busy, error } = useAuthSubmit();
  const [f, setF] = useState({ email: '', password: '' });
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <Shell title="Welcome back" sub="Log in to see where your applications stand." footer={<>New here? <Link to="/signup" className="font-semibold text-klein">Create an account</Link></>}>
      <form onSubmit={(e) => { e.preventDefault(); run('/auth/login', f); }} className="space-y-4">
        <Field label="Email"><input className="input" type="email" autoComplete="email" required value={f.email} onChange={on('email')} /></Field>
        <Field label="Password"><input className="input" type="password" autoComplete="current-password" required value={f.password} onChange={on('password')} /></Field>
        {error && <p className="rounded-lg bg-coral/10 p-3 text-sm text-coral" role="alert">{error}</p>}
        <button className="btn btn-primary w-full" disabled={busy}>{busy ? <Spinner /> : 'Log in'}</button>
      </form>
      <div className="mt-6 rounded-lg bg-mist p-4 text-sm">
        <p className="font-medium">Want to look around first?</p>
        <p className="mt-1 text-slate">Use a demo account (needs seeded data).</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setF({ email: 'candidate@demo.com', password: 'demo1234' })}>Fill candidate demo</button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setF({ email: 'recruiter@demo.com', password: 'demo1234' })}>Fill recruiter demo</button>
        </div>
      </div>
    </Shell>
  );
}

export function Signup() {
  const [sp] = useSearchParams();
  const { run, busy, error } = useAuthSubmit();
  const [f, setF] = useState({ role: sp.get('role') === 'recruiter' ? 'recruiter' : 'candidate', name: '', email: '', password: '', companyName: '' });
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const recruiter = f.role === 'recruiter';
  return (
    <Shell title="Create your account" sub={recruiter ? 'Post a role and get ranked applicants.' : 'Find roles that fit and track every application.'} footer={<>Already have an account? <Link to="/login" className="font-semibold text-klein">Log in</Link></>}>
      <div className="mb-5 grid grid-cols-2 rounded-xl bg-mist p-1" role="tablist" aria-label="Account type">
        {[['candidate', 'I am looking for work'], ['recruiter', 'I am hiring']].map(([v, l]) => (
          <button key={v} type="button" role="tab" aria-selected={f.role === v} onClick={() => setF({ ...f, role: v })} className={`rounded-lg px-3 py-2 text-sm font-medium ${f.role === v ? 'bg-white shadow-sm' : 'text-slate'}`}>{l}</button>
        ))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); run('/auth/register', f); }} className="space-y-4">
        <Field label="Full name"><input className="input" required autoComplete="name" value={f.name} onChange={on('name')} /></Field>
        {recruiter && <Field label="Company name"><input className="input" required value={f.companyName} onChange={on('companyName')} /></Field>}
        <Field label={recruiter ? 'Work email' : 'Email'}><input className="input" type="email" required autoComplete="email" value={f.email} onChange={on('email')} /></Field>
        <Field label="Password" hint="At least 6 characters."><input className="input" type="password" required minLength={6} autoComplete="new-password" value={f.password} onChange={on('password')} /></Field>
        {error && <p className="rounded-lg bg-coral/10 p-3 text-sm text-coral" role="alert">{error}</p>}
        <button className="btn btn-primary w-full" disabled={busy}>{busy ? <Spinner /> : 'Create account'}</button>
      </form>
    </Shell>
  );
}
