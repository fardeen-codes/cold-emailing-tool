import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getRankedFoundersForUser } from '@/lib/founder-service';

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') || '').trim().toLowerCase();
  const industry = (searchParams.get('industry') || '').trim();
  const stage = (searchParams.get('stage') || '').trim();
  const location = (searchParams.get('location') || '').trim();
  const showDismissed = searchParams.get('showDismissed') === 'true';

  let founders = await getRankedFoundersForUser(user.id);

  if (!showDismissed) {
    founders = founders.filter((f) => !f.is_dismissed);
  }
  if (industry && industry !== 'All') {
    founders = founders.filter((f) => f.startup.industry === industry);
  }
  if (stage && stage !== 'All') {
    founders = founders.filter((f) => f.startup.stage === stage);
  }
  if (location && location !== 'All') {
    founders = founders.filter(
      (f) => f.startup.headquarters.toLowerCase() === location.toLowerCase()
    );
  }
  if (q) {
    founders = founders.filter((f) => {
      const haystack = [
        f.name,
        f.designation,
        f.bio,
        f.startup.name,
        f.startup.description,
        f.startup.industry,
        f.startup.headquarters,
        ...f.startup.tech_stack,
        ...f.focus_areas,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }

  return NextResponse.json({ founders });
}
