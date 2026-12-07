import React, { Suspense } from 'react';
import { AppShell } from '@/components/app-shell';
import { DiscoverClient } from '@/components/discover-client';
import { requireUserWithShell } from '@/lib/server-shell';

export default async function DiscoverPage() {
  const { user, notifications } = await requireUserWithShell();
  return (
    <AppShell user={user} notifications={notifications}>
      <Suspense fallback={<div className="h-64 rounded-xl bg-slate-200/60 animate-pulse" />}>
        <DiscoverClient />
      </Suspense>
    </AppShell>
  );
}
