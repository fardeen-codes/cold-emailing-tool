import { NextResponse } from 'next/server';
import { queryAll, queryOne } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { getRankedFoundersForUser } from '@/lib/founder-service';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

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

  const ranked = await getRankedFoundersForUser(user.id);
  const matchedFounders = ranked.filter((f) => !f.is_dismissed && f.match.total_score >= 60).length;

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
