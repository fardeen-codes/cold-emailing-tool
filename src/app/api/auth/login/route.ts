import { NextResponse } from 'next/server';
import { z } from 'zod';
import { queryOne } from '@/lib/db';
import { createSessionToken, setSessionCookie, verifyPassword } from '@/lib/auth';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Valid email and password required' }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase().trim();
    const user = await queryOne<{
      id: string;
      email: string;
      full_name: string;
      password_hash: string;
      role: string;
    }>('SELECT id, email, full_name, password_hash, role FROM users WHERE email = ?', [email]);

    if (!user || !verifyPassword(parsed.data.password, user.password_hash)) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    const userObj = {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
    };
    const token = createSessionToken(userObj);
    setSessionCookie(token);

    return NextResponse.json({
      user: userObj,
    });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Login failed' }, { status: 500 });
  }
}
