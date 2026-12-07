import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getRankedFoundersForUser, persistMatchForFounder } from '@/lib/founder-service';

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const dismissed = typeof body.dismissed === 'boolean' ? body.dismissed : true;

  const founders = await getRankedFoundersForUser(user.id);
  const founder = founders.find((f) => f.id === params.id);
  if (!founder) {
    return NextResponse.json({ error: 'Founder not found' }, { status: 404 });
  }

  await persistMatchForFounder(user.id, founder.id, founder.match, dismissed);
  return NextResponse.json({ ok: true, dismissed });
}
