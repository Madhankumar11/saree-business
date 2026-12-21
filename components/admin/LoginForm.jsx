'use client';
import { useState } from 'react';
import { api } from '../api-client';

export default function LoginForm() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/api/admin/login', { method: 'POST', data: Object.fromEntries(new FormData(e.currentTarget)) });
      window.location.assign('/admin');
    } catch (err) { setError(err.message); setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="card w-full max-w-sm space-y-4">
      <h1 className="text-3xl text-plum">Admin sign in</h1>
      <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" className="input" required autoComplete="username" /></div>
      <div><label className="label" htmlFor="password">Password</label><input id="password" name="password" type="password" className="input" required autoComplete="current-password" /></div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button className="btn btn-primary w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
  );
}
