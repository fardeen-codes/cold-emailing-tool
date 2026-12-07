import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getRankedFoundersForUser } from '@/lib/founder-service';
import { queryAll, safeJsonParse } from '@/lib/db';
import { getSupabaseAdmin, isSupabaseEnabled } from '@/lib/supabase-admin';

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const founders = await getRankedFoundersForUser(user.id);
  const founder = founders.find((f) => f.id === params.id);
  if (!founder) {
    return NextResponse.json({ error: 'Founder not found' }, { status: 404 });
  }

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    const { data: drafts } = await sb
      .from('email_drafts')
      .select('*')
      .eq('user_id', user.id)
      .eq('founder_id', params.id)
      .order('updated_at', { ascending: false });

    return NextResponse.json({
      founder,
      drafts: drafts || [],
    });
  }

  const drafts = await queryAll<Record<string, unknown>>(
    'SELECT * FROM email_drafts WHERE user_id = ? AND founder_id = ? ORDER BY updated_at DESC',
    [user.id, params.id]
  );

  return NextResponse.json({
    founder,
    drafts: drafts.map((d) => ({
      ...d,
      evidence: safeJsonParse<string[]>(d.evidence, []),
    })),
  });
}
