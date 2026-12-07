import { NextResponse } from 'next/server';
import { queryAll, queryOne } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { getRankedFoundersForUser } from '@/lib/founder-service';
import { getSupabaseAdmin, isSupabaseEnabled } from '@/lib/supabase-admin';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const ranked = await getRankedFoundersForUser(user.id);
  const matchedFounders = ranked.filter((f) => !f.is_dismissed && f.match.total_score >= 60).length;

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();

    const [
      { data: draftsRows },
      { data: profileRow },
      { data: recentActivities },
    ] = await Promise.all([
      sb.from('email_drafts').select('status').eq('user_id', user.id),
      sb.from('user_profiles').select('onboarding_completed').eq('user_id', user.id).maybeSingle(),
      sb
        .from('outreach_activities')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(8),
    ]);

    const uniqueStartups = new Map<string, {
      id: string;
      name: string;
      industry: string;
      headquarters: string;
      stage: string;
      stage_verified: boolean;
      last_verified_date: string;
    }>();
    let savedLeads = 0;
    for (const f of ranked) {
      if (f.is_saved) savedLeads++;
      if (!uniqueStartups.has(f.startup.id)) {
        uniqueStartups.set(f.startup.id, {
          id: f.startup.id,
          name: f.startup.name,
          industry: f.startup.industry,
          headquarters: f.startup.headquarters,
          stage: f.startup.stage,
          stage_verified: f.startup.stage_verified,
          last_verified_date: f.startup.last_verified_date,
        });
      }
    }

    const draftStatuses = (draftsRows || []).map((d) => String(d.status));
    const draftEmails = draftStatuses.filter((s) => s === 'Draft' || s === 'Ready to Send').length;
    const testSent = draftStatuses.filter((s) => s === 'Test Sent').length;
    const manualSent = draftStatuses.filter(
      (s) => s === 'Sent (manually confirmed)' || s === 'Replied'
    ).length;

    return NextResponse.json({
      metrics: {
        total_startups: uniqueStartups.size,
        total_founders: ranked.length,
        matched_founders: matchedFounders,
        saved_leads: savedLeads,
        draft_emails: draftEmails,
        test_emails_sent: testSent,
        manual_outreach: manualSent,
      },
      onboarding_completed: Boolean(profileRow?.onboarding_completed),
      top_founders: ranked.filter((f) => !f.is_dismissed).slice(0, 4),
      recent_startups: Array.from(uniqueStartups.values()).slice(0, 5),
      recent_activities: recentActivities || [],
    });
  }

  const totalStartupsRow = await queryOne<{ cnt: number }>('SELECT COUNT(*) as cnt FROM startups');
  const totalFoundersRow = await queryOne<{ cnt: number }>('SELECT COUNT(*) as cnt FROM founders');
  const savedLeadsRow = await queryOne<{ cnt: number }>(
    'SELECT COUNT(*) as cnt FROM saved_leads WHERE user_id = ?',
    [user.id]
  );
  const draftEmailsRow = await queryOne<{ cnt: number }>(
    "SELECT COUNT(*) as cnt FROM email_drafts WHERE user_id = ? AND status IN ('Draft', 'Ready to Send')",
    [user.id]
  );
  const testSentRow = await queryOne<{ cnt: number }>(
    "SELECT COUNT(*) as cnt FROM email_drafts WHERE user_id = ? AND status = 'Test Sent'",
    [user.id]
  );
  const manualSentRow = await queryOne<{ cnt: number }>(
    "SELECT COUNT(*) as cnt FROM email_drafts WHERE user_id = ? AND status IN ('Sent (manually confirmed)', 'Replied')",
    [user.id]
  );

  const profileRow = await queryOne<{ onboarding_completed: number }>(
    'SELECT onboarding_completed FROM user_profiles WHERE user_id = ?',
    [user.id]
  );

  const recentActivities = await queryAll<Record<string, unknown>>(
    'SELECT * FROM outreach_activities WHERE user_id = ? ORDER BY created_at DESC LIMIT 8',
    [user.id]
  );

  const recentStartups = await queryAll<Record<string, unknown>>(
    'SELECT id, name, industry, headquarters, stage, stage_verified, last_verified_date FROM startups ORDER BY created_at DESC LIMIT 5'
  );

  return NextResponse.json({
    metrics: {
      total_startups: Number(totalStartupsRow?.cnt || 0),
      total_founders: Number(totalFoundersRow?.cnt || 0),
      matched_founders: matchedFounders,
      saved_leads: Number(savedLeadsRow?.cnt || 0),
      draft_emails: Number(draftEmailsRow?.cnt || 0),
      test_emails_sent: Number(testSentRow?.cnt || 0),
      manual_outreach: Number(manualSentRow?.cnt || 0),
    },
    onboarding_completed: Boolean(profileRow?.onboarding_completed),
    top_founders: ranked.filter((f) => !f.is_dismissed).slice(0, 4),
    recent_startups: recentStartups,
    recent_activities: recentActivities,
  });
}
