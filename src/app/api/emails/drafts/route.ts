import { NextResponse } from 'next/server';
import { queryAll, safeJsonParse } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = (searchParams.get('status') || '').trim();
  const q = (searchParams.get('q') || '').trim().toLowerCase();

  const rows = await queryAll<Record<string, unknown>>(
    `SELECT
      d.*,
      f.name as founder_name,
      f.designation as founder_designation,
      s.name as startup_name,
      s.industry as startup_industry
    FROM email_drafts d
    JOIN founders f ON d.founder_id = f.id
    JOIN startups s ON f.startup_id = s.id
    WHERE d.user_id = ?
    ORDER BY d.updated_at DESC`,
    [user.id]
  );

  let drafts = rows.map((r) => ({
    ...r,
    evidence: safeJsonParse<string[]>(r.evidence, []),
  }));

  if (status && status !== 'All') {
    drafts = drafts.filter((d) => (d as Record<string, unknown>).status === status);
  }
  if (q) {
    drafts = drafts.filter((d) => {
      const rec = d as Record<string, unknown>;
      return [rec.founder_name, rec.startup_name, rec.subject, rec.body]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }

  return NextResponse.json({ drafts });
}
