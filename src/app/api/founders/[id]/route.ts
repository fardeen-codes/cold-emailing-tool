import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getRankedFoundersForUser } from '@/lib/founder-service';
import { queryAll, safeJsonParse } from '@/lib/db';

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
