import { AppShell } from '@/components/app-shell';
import { FounderDetailClient } from '@/components/founder-detail-client';
import { requireUserWithShell } from '@/lib/server-shell';

export default async function FounderDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const { user, notifications } = await requireUserWithShell();
  return (
    <AppShell user={user} notifications={notifications}>
      <FounderDetailClient founderId={params.id} userEmail={user.email} />
    </AppShell>
  );
}
