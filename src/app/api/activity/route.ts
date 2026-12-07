import { NextResponse } from 'next/server';
import { queryAll } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const activities = await queryAll<Record<string, unknown>>(
    'SELECT * FROM outreach_activities WHERE user_id = ? ORDER BY created_at DESC LIMIT 100',
    [user.id]
  );

  return NextResponse.json({ activities });
}
