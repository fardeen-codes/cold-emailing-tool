import crypto from 'crypto';
import { cookies } from 'next/headers';
import { execute, queryOne } from '@/lib/db';
import { getSupabaseAdmin, isSupabaseEnabled } from '@/lib/supabase-admin';

const COOKIE_NAME = 'fc_session';
const SECRET = process.env.AUTH_SECRET || 'dev-founderconnect-secret-change-in-production';

export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  role: string;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, key] = stored.split(':');
  if (!salt || !key) return false;
  const hashBuffer = crypto.scryptSync(password, salt, 64);
  const keyBuffer = Buffer.from(key, 'hex');
  if (hashBuffer.length !== keyBuffer.length) return false;
  return crypto.timingSafeEqual(hashBuffer, keyBuffer);
}

export function createSessionToken(user: AuthUser): string {
  const payload = Buffer.from(
    JSON.stringify({
      uid: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(
  token: string
): { uid: string; email?: string; full_name?: string; role?: string } | null {
  try {
    const [payload, sig] = token.split('.');
    if (!payload || !sig) return null;
    const expected = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!decoded.uid || !decoded.exp || decoded.exp < Date.now()) {
      return null;
    }
    return {
      uid: decoded.uid,
      email: decoded.email,
      full_name: decoded.full_name,
      role: decoded.role,
    };
  } catch {
    return null;
  }
}

export function setSessionCookie(token: string) {
  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60,
    secure: process.env.FORCE_HTTPS_COOKIES === 'true' || Boolean(process.env.VERCEL),
  });
}

export function clearSessionCookie() {
  cookies().delete(COOKIE_NAME);
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return null;
  const parsed = verifySessionToken(token);
  if (!parsed) return null;

  if (isSupabaseEnabled()) {
    // Fast-path: trust cryptographically verified HMAC session cookie (0ms, avoids extra DB round-trip per request)
    if (parsed.email) {
      return {
        id: parsed.uid,
        email: parsed.email,
        full_name: parsed.full_name || 'Candidate',
        role: parsed.role || 'candidate',
      };
    }
    const sb = getSupabaseAdmin();
    const { data } = await sb
      .from('users')
      .select('id, email, full_name, role')
      .eq('id', parsed.uid)
      .maybeSingle();
    if (data) return data as AuthUser;
    return null;
  }

  let user = await queryOne<AuthUser>(
    'SELECT id, email, full_name, role FROM users WHERE id = ?',
    [parsed.uid]
  );

  // If running in ephemeral serverless container (/tmp SQLite), re-hydrate user from verified HMAC cookie
  if (!user && parsed.email) {
    try {
      await execute(
        'INSERT OR IGNORE INTO users (id, email, full_name, password_hash, role) VALUES (?, ?, ?, ?, ?)',
        [
          parsed.uid,
          parsed.email,
          parsed.full_name || 'Candidate',
          'hydrated_from_session',
          parsed.role || 'candidate',
        ]
      );
      await execute(
        'INSERT OR IGNORE INTO user_profiles (id, user_id) VALUES (?, ?)',
        [crypto.randomUUID(), parsed.uid]
      );
      user = await queryOne<AuthUser>(
        'SELECT id, email, full_name, role FROM users WHERE id = ?',
        [parsed.uid]
      );
    } catch {
      return {
        id: parsed.uid,
        email: parsed.email,
        full_name: parsed.full_name || 'Candidate',
        role: parsed.role || 'candidate',
      };
    }
  }

  return user;
}
