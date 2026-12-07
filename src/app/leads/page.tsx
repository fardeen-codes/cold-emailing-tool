import { AppShell } from '@/components/app-shell';
import { LeadsClient } from '@/components/leads-client';
import { requireUserWithShell } from '@/lib/server-shell';

export default async function LeadsPage() {
  const { user, notifications } = await requireUserWithShell();
  return (
    <AppShell user={user} notifications={notifications}>
      <LeadsClient />
    </AppShell>
  );
}
