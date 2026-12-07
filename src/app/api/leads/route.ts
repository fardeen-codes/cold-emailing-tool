import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { execute, queryOne } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { getRankedFoundersForUser } from '@/lib/founder-service';
import { getSupabaseAdmin, isSupabaseEnabled } from '@/lib/supabase-admin';

const leadSchema = z.object({
  founder_id: z.string().min(1),
  notes: z.string().optional().default(''),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const founders = await getRankedFoundersForUser(user.id);
  return NextResponse.json({ leads: founders.filter((f) => f.is_saved) });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid founder_id' }, { status: 400 });
  }

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    const { data: existing } = await sb
      .from('saved_leads')
      .select('id')
      .eq('user_id', user.id)
      .eq('founder_id', parsed.data.founder_id)
      .maybeSingle();

    if (!existing) {
      await sb.from('saved_leads').insert({
        user_id: user.id,
        founder_id: parsed.data.founder_id,
        notes: parsed.data.notes,
      });
      const { data: founder } = await sb
        .from('founders')
        .select('name')
        .eq('id', parsed.data.founder_id)
        .maybeSingle();
      await sb.from('outreach_activities').insert({
        user_id: user.id,
        founder_id: parsed.data.founder_id,
        action_type: 'lead_saved',
        description: `Saved ${founder?.name || 'founder'} to leads`,
      });
    } else {
      await sb
        .from('saved_leads')
        .update({ notes: parsed.data.notes })
        .eq('id', existing.id);
    }
    return NextResponse.json({ ok: true });
  }

  const existing = await queryOne<{ id: string }>(
    'SELECT id FROM saved_leads WHERE user_id = ? AND founder_id = ?',
    [user.id, parsed.data.founder_id]
  );

  if (!existing) {
    await execute(
      'INSERT INTO saved_leads (id, user_id, founder_id, notes) VALUES (?, ?, ?, ?)',
      [crypto.randomUUID(), user.id, parsed.data.founder_id, parsed.data.notes]
    );
    const founder = await queryOne<{ name: string }>('SELECT name FROM founders WHERE id = ?', [
      parsed.data.founder_id,
    ]);
    await execute(
      'INSERT INTO outreach_activities (id, user_id, founder_id, action_type, description) VALUES (?, ?, ?, ?, ?)',
      [
        crypto.randomUUID(),
        user.id,
        parsed.data.founder_id,
        'lead_saved',
        `Saved ${founder?.name || 'founder'} to leads`,
      ]
    );
  } else {
    await execute('UPDATE saved_leads SET notes = ? WHERE id = ?', [
      parsed.data.notes,
      existing.id,
    ]);
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const founderId = searchParams.get('founder_id');
  if (!founderId) {
    return NextResponse.json({ error: 'founder_id required' }, { status: 400 });
  }

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    await sb
      .from('saved_leads')
      .delete()
      .eq('user_id', user.id)
      .eq('founder_id', founderId);
    return NextResponse.json({ ok: true });
  }

  await execute('DELETE FROM saved_leads WHERE user_id = ? AND founder_id = ?', [
    user.id,
    founderId,
  ]);
  return NextResponse.json({ ok: true });
}
