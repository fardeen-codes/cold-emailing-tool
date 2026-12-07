import { AppShell } from '@/components/app-shell';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { queryAll } from '@/lib/db';
import { requireUserWithShell } from '@/lib/server-shell';
import { getSupabaseAdmin, isSupabaseEnabled } from '@/lib/supabase-admin';

export default async function ActivityPage() {
  const { user, notifications } = await requireUserWithShell();
  let activities: Array<{
    id: string;
    action_type: string;
    description: string;
    created_at: string;
  }> = [];

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    const { data } = await sb
      .from('outreach_activities')
      .select('id, action_type, description, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(100);
    activities = (data || []) as typeof activities;
  } else {
    activities = await queryAll<{
      id: string;
      action_type: string;
      description: string;
      created_at: string;
    }>(
      'SELECT id, action_type, description, created_at FROM outreach_activities WHERE user_id = ? ORDER BY created_at DESC LIMIT 100',
      [user.id]
    );
  }

  return (
    <AppShell user={user} notifications={notifications}>
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Activity Tracker
          </h1>
          <p className="text-sm text-slate-500">
            Chronological log of profile updates, saved leads, generated drafts, and test sends.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Timeline</CardTitle>
            <CardDescription>{activities.length} recorded events</CardDescription>
          </CardHeader>
          <CardContent>
            {activities.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-500">
                No activity recorded yet.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {activities.map((a) => (
                  <li key={a.id} className="py-3 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-sm text-slate-800">{a.description}</p>
                      <p className="text-[11px] text-slate-400">{a.created_at}</p>
                    </div>
                    <Badge variant="outline" className="shrink-0">
                      {a.action_type}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
