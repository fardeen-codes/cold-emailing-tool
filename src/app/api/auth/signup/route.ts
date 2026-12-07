import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { execute, queryOne } from '@/lib/db';
import { createSessionToken, hashPassword, setSessionCookie } from '@/lib/auth';

const signupSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  full_name: z.string().min(1, 'Full name is required').max(120),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid input' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase().trim();
    const existing = await queryOne<{ id: string }>('SELECT id FROM users WHERE email = ?', [email]);
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists' },
        { status: 409 }
      );
    }

    const userId = crypto.randomUUID();
    const passwordHash = hashPassword(parsed.data.password);

    await execute(
      'INSERT INTO users (id, email, full_name, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      [userId, email, parsed.data.full_name.trim(), passwordHash, 'candidate']
    );

    await execute(
      'INSERT INTO user_profiles (id, user_id) VALUES (?, ?)',
      [crypto.randomUUID(), userId]
    );

    await execute(
      'INSERT INTO outreach_activities (id, user_id, action_type, description) VALUES (?, ?, ?, ?)',
      [crypto.randomUUID(), userId, 'account_created', 'Signed up for FounderConnect AI']
    );

    const userObj = {
      id: userId,
      email,
      full_name: parsed.data.full_name.trim(),
      role: 'candidate',
    };
    const token = createSessionToken(userObj);
    setSessionCookie(token);

    return NextResponse.json({
      user: userObj,
    });
  } catch (err) {
    console.error('Signup error:', err);
    return NextResponse.json({ error: 'Failed to create account' }, { status: 500 });
  }
}
