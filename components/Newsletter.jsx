'use client';
import { useState } from 'react';
import { api } from './api-client';

export default function Newsletter() {
  const [state, setState] = useState({ busy: false, message: '' });
  const submit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setState({ busy: true, message: '' });
    try {
      await api('/api/enquiries', { method: 'POST', data: { type: 'newsletter', email: new FormData(form).get('email') } });
      form.reset();
      setState({ busy: false, message: 'Thank you. You are on our list.' });
    } catch (err) { setState({ busy: false, message: err.message }); }
  };
  return (
    <section className="bg-blush py-16 text-center">
      <div className="wrap max-w-xl">
        <p className="eyebrow">Newsletter</p>
        <h2 className="mt-2 text-4xl text-plum">First to see new drapes</h2>
        <p className="mt-3 text-sm text-muted">Leave your email to hear about new arrivals and special collections.</p>
        <form onSubmit={submit} className="mt-6 flex flex-col gap-2 sm:flex-row">
          <input name="email" type="email" required className="input" placeholder="Your email address" aria-label="Email address" />
          <button className="btn btn-primary shrink-0" disabled={state.busy}>{state.busy ? 'Saving…' : 'Subscribe'}</button>
        </form>
        <p aria-live="polite" className="mt-3 min-h-5 text-sm text-maroon">{state.message}</p>
      </div>
    </section>
  );
}
