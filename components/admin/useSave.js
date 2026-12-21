'use client';
import { useState } from 'react';

export default function useSave() {
  const [state, setState] = useState({ busy: false, error: '', done: '' });
  const run = async (fn, done = 'Saved.') => {
    setState({ busy: true, error: '', done: '' });
    try {
      await fn();
      setState({ busy: false, error: '', done });
      return true;
    } catch (e) {
      setState({ busy: false, error: e.message, done: '' });
      return false;
    }
  };
  const message = <p role="status" className={`min-h-5 text-sm ${state.error ? 'text-red-700' : 'text-green-700'}`}>{state.error || state.done}</p>;
  return { ...state, run, message };
}
