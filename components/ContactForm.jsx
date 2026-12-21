'use client';
import { useState } from 'react';
import { api } from './api-client';

export default function ContactForm() {
  const [state, setState] = useState({ busy: false, message: '', ok: false });
  const submit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setState({ busy: true, message: '', ok: false });
    try {
      await api('/api/enquiries', { method: 'POST', data: { type: 'contact', ...Object.fromEntries(new FormData(form)) } });
      form.reset();
      setState({ busy: false, ok: true, message: 'Thank you. Your message has been received.' });
    } catch (err) { setState({ busy: false, ok: false, message: err.message }); }
  };
  return (
    <form onSubmit={submit} className="card space-y-4">
      <div><label className="label" htmlFor="name">Name</label><input id="name" name="name" className="input" required maxLength="80" /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="phone">Phone</label><input id="phone" name="phone" type="tel" className="input" maxLength="20" /></div>
        <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" className="input" maxLength="120" /></div>
      </div>
      <div><label className="label" htmlFor="message">Message</label><textarea id="message" name="message" rows="5" className="input" required maxLength="1500" /></div>
      <button className="btn btn-primary" disabled={state.busy}>{state.busy ? 'Sending…' : 'Send Message'}</button>
      {state.message && <p role="status" className={`text-sm ${state.ok ? 'text-green-700' : 'text-red-700'}`}>{state.message}</p>}
    </form>
  );
}
