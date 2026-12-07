import { AppShell } from '@/components/app-shell';
import { ProfileClient } from '@/components/profile-client';
import { requireUserWithShell } from '@/lib/server-shell';

export default async function ProfilePage() {
  const { user, notifications } = await requireUserWithShell();
  return (
    <AppShell user={user} notifications={notifications}>
      <ProfileClient />
    </AppShell>
  );
}
