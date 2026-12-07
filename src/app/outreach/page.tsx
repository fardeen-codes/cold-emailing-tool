import { AppShell } from '@/components/app-shell';
import { OutreachClient } from '@/components/outreach-client';
import { requireUserWithShell } from '@/lib/server-shell';

export default async function OutreachPage() {
  const { user, notifications } = await requireUserWithShell();
  return (
    <AppShell user={user} notifications={notifications}>
      <OutreachClient />
    </AppShell>
  );
}
