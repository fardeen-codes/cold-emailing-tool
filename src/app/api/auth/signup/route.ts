import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { execute, queryOne } from '@/lib/db';
import { createSessionToken, hashPassword, setSessionCookie } from '@/lib/auth';
import { getSupabaseAdmin, isSupabaseEnabled } from '@/lib/supabase-admin';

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
    const userId = crypto.randomUUID();
    const passwordHash = hashPassword(parsed.data.password);

    if (isSupabaseEnabled()) {
      const sb = getSupabaseAdmin();
      const { data: existing } = await sb
        .from('users')
        .select('id')
        .eq('email', email)
        .maybeSingle();
      if (existing) {
        return NextResponse.json(
          { error: 'An account with this email already exists' },
          { status: 409 }
        );
      }

      const { error: userErr } = await sb.from('users').insert({
        id: userId,
        email,
        full_name: parsed.data.full_name.trim(),
        password_hash: passwordHash,
        role: 'candidate',
      });
      if (userErr) throw userErr;

      await sb.from('user_profiles').insert({ user_id: userId });
      await sb.from('outreach_activities').insert({
        user_id: userId,
        action_type: 'account_created',
        description: 'Signed up for FounderConnect AI',
      });
    } else {
      const existing = await queryOne<{ id: string }>('SELECT id FROM users WHERE email = ?', [email]);
      if (existing) {
        return NextResponse.json(
          { error: 'An account with this email already exists' },
          { status: 409 }
        );
      }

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
    }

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
