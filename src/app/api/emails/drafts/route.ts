import { NextResponse } from 'next/server';
import { queryAll, safeJsonParse } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { getSupabaseAdmin, isSupabaseEnabled } from '@/lib/supabase-admin';

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = (searchParams.get('status') || '').trim();
  const q = (searchParams.get('q') || '').trim().toLowerCase();

  let drafts: Array<Record<string, unknown>> = [];

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    const [{ data: draftRows }, { data: founderRows }, { data: startupRows }] = await Promise.all([
      sb
        .from('email_drafts')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false }),
      sb.from('founders').select('id, name, designation, startup_id'),
      sb.from('startups').select('id, name, industry'),
    ]);

    const fMap = new Map((founderRows || []).map((f) => [f.id, f]));
    const sMap = new Map((startupRows || []).map((s) => [s.id, s]));

    drafts = (draftRows || []).map((d) => {
      const f = fMap.get(d.founder_id);
      const s = f ? sMap.get(f.startup_id) : undefined;
      return {
        ...d,
        founder_name: f?.name || '',
        founder_designation: f?.designation || '',
        startup_name: s?.name || '',
        startup_industry: s?.industry || '',
        evidence: Array.isArray(d.evidence) ? d.evidence : [],
      };
    });
  } else {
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

    drafts = rows.map((r) => ({
      ...r,
      evidence: safeJsonParse<string[]>(r.evidence, []),
    }));
  }

  if (status && status !== 'All') {
    drafts = drafts.filter((d) => d.status === status);
  }
  if (q) {
    drafts = drafts.filter((d) =>
      [d.founder_name, d.startup_name, d.subject, d.body]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }

  return NextResponse.json({ drafts });
}
