import { redirect } from 'next/navigation';
import { getCurrentUser, AuthUser } from '@/lib/auth';
import { queryAll } from '@/lib/db';
import { RecentNotification } from '@/components/app-shell';

export async function requireUserWithShell(): Promise<{
  user: AuthUser;
  notifications: RecentNotification[];
}> {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }

  const notifications = await queryAll<RecentNotification>(
    'SELECT id, description, created_at FROM outreach_activities WHERE user_id = ? ORDER BY created_at DESC LIMIT 6',
    [user.id]
  );

  return { user, notifications };
}
