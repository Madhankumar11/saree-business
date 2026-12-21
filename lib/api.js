import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from './db.js';
import { getAdmin } from './auth.js';

export class ApiError extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}

// Shared wrapper: DB connection, same-origin check, admin gate, error mapping.
export function route(handler, { admin = false } = {}) {
  return async (request, context) => {
    try {
      if (request.method !== 'GET') {
        const origin = request.headers.get('origin');
        if (origin && new URL(origin).host !== request.headers.get('host')) throw new ApiError('Cross-origin request blocked.', 403);
      }
      if (admin && !(await getAdmin())) throw new ApiError('Please sign in.', 401);
      await connectDB();
      const result = await handler(request, context ? await context.params : {});
      return result instanceof Response ? result : NextResponse.json(result ?? { ok: true });
    } catch (e) {
      if (e instanceof ApiError) return NextResponse.json({ error: e.message }, { status: e.status });
      if (e.name === 'ValidationError') return NextResponse.json({ error: Object.values(e.errors).map((x) => x.message).join(' ') }, { status: 400 });
      if (e.name === 'CastError') return NextResponse.json({ error: 'Invalid value.' }, { status: 400 });
      if (e.code === 11000) return NextResponse.json({ error: `That ${Object.keys(e.keyPattern || {})[0] || 'value'} is already in use.` }, { status: 409 });
      console.error(e);
      return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
    }
  };
}

export const body = async (request) => {
  try { return (await request.json()) || {}; } catch { throw new ApiError('Invalid request body.'); }
};
export const text = (v, max = 200) => String(v ?? '').trim().slice(0, max);
export const objectId = (v) => {
  if (!mongoose.isValidObjectId(v)) throw new ApiError('Invalid id.');
  return String(v);
};

export async function visitorId() {
  const jar = await cookies();
  let id = jar.get('vid')?.value;
  if (!id || !/^[a-f0-9]{32}$/.test(id)) {
    id = crypto.randomBytes(16).toString('hex');
    jar.set('vid', id, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 365 });
  }
  return id;
}

const hits = new Map();
export function rateLimit(request, name, max, windowMs = 10 * 60 * 1000) {
  const key = `${name}:${request.headers.get('x-forwarded-for')?.split(',')[0] || 'local'}`;
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (recent.length >= max) throw new ApiError('Too many attempts. Please try again later.', 429);
  hits.set(key, [...recent, now]);
}
