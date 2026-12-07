import { AppShell } from '@/components/app-shell';
import { DashboardClient } from '@/components/dashboard-client';
import { requireUserWithShell } from '@/lib/server-shell';

export default async function DashboardPage() {
  const { user, notifications } = await requireUserWithShell();
  return (
    <AppShell user={user} notifications={notifications}>
      <DashboardClient />
    </AppShell>
  );
}
