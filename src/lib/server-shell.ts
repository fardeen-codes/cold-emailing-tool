import { redirect } from 'next/navigation';
import { getCurrentUser, AuthUser } from '@/lib/auth';
import { queryAll } from '@/lib/db';
import { RecentNotification } from '@/components/app-shell';
import { getSupabaseAdmin, isSupabaseEnabled } from '@/lib/supabase-admin';

export async function requireUserWithShell(): Promise<{
  user: AuthUser;
  notifications: RecentNotification[];
}> {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }

  let notifications: RecentNotification[] = [];
  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    const { data } = await sb
      .from('outreach_activities')
      .select('id, description, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(6);
    notifications = (data || []) as RecentNotification[];
  } else {
    notifications = await queryAll<RecentNotification>(
      'SELECT id, description, created_at FROM outreach_activities WHERE user_id = ? ORDER BY created_at DESC LIMIT 6',
      [user.id]
    );
  }

  return { user, notifications };
}
