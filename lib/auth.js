import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connectDB } from './db.js';
import { User } from './models.js';
import { verifyPassword } from './password.js';

const COOKIE = 'admin_session';
const MAX_AGE = 60 * 60 * 8;
const sign = (v) => {
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) throw new Error('SESSION_SECRET is missing or too short.');
  return crypto.createHmac('sha256', process.env.SESSION_SECRET).update(v).digest('base64url');
};

export async function login(email, password) {
  await connectDB();
  const user = await User.findOne({ email: String(email).toLowerCase().trim() });
  if (!user || !verifyPassword(String(password), user.passwordHash)) return false;
  const body = `${user._id}.${Date.now() + MAX_AGE * 1000}`;
  (await cookies()).set(COOKIE, `${body}.${sign(body)}`, {
    httpOnly: true, sameSite: 'lax', path: '/', maxAge: MAX_AGE,
    secure: (process.env.NEXT_PUBLIC_SITE_URL || '').startsWith('https'),
  });
  return true;
}

export async function logout() { (await cookies()).delete(COOKIE); }

export async function getAdmin() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [id, exp, sig] = token.split('.');
  const expected = Buffer.from(sign(`${id}.${exp}`));
  const given = Buffer.from(sig || '');
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given) || Number(exp) < Date.now()) return null;
  await connectDB();
  return User.findById(id).select('email role').lean();
}

export async function requireAdminPage() {
  if (!(await getAdmin())) redirect('/admin/login');
}
