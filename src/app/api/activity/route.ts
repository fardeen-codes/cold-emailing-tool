import { NextResponse } from 'next/server';
import { queryAll } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { getSupabaseAdmin, isSupabaseEnabled } from '@/lib/supabase-admin';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    const { data } = await sb
      .from('outreach_activities')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(100);
    return NextResponse.json({ activities: data || [] });
  }

  const activities = await queryAll<Record<string, unknown>>(
    'SELECT * FROM outreach_activities WHERE user_id = ? ORDER BY created_at DESC LIMIT 100',
    [user.id]
  );

  return NextResponse.json({ activities });
}
