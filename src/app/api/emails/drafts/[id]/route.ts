import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { execute, queryOne, safeJsonParse } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

const VALID_STATUSES = [
  'Draft',
  'Ready to Send',
  'Test Sent',
  'Sent (manually confirmed)',
  'Replied',
  'Follow-up Due',
  'Archived',
] as const;

const patchSchema = z.object({
  subject: z.string().min(1).optional(),
  body: z.string().min(1).optional(),
  status: z.enum(VALID_STATUSES).optional(),
  notes: z.string().optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const existing = await queryOne<Record<string, unknown>>(
    'SELECT * FROM email_drafts WHERE id = ? AND user_id = ?',
    [params.id, user.id]
  );
  if (!existing) {
    return NextResponse.json({ error: 'Draft not found' }, { status: 404 });
  }

  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid draft update' }, { status: 400 });
  }

  const d = parsed.data;
  await execute(
    `UPDATE email_drafts SET
      subject = COALESCE(?, subject),
      body = COALESCE(?, body),
      status = COALESCE(?, status),
      notes = COALESCE(?, notes),
      updated_at = datetime('now')
    WHERE id = ? AND user_id = ?`,
    [
      d.subject ?? null,
      d.body ?? null,
      d.status ?? null,
      d.notes ?? null,
      params.id,
      user.id,
    ]
  );

  if (d.status && d.status !== existing.status) {
    await execute(
      'INSERT INTO outreach_activities (id, user_id, founder_id, draft_id, action_type, description) VALUES (?, ?, ?, ?, ?, ?)',
      [
        crypto.randomUUID(),
        user.id,
        String(existing.founder_id),
        params.id,
        'status_changed',
        `Updated outreach status to "${d.status}" for "${d.subject || existing.subject}"`,
      ]
    );
  }

  const updated = await queryOne<Record<string, unknown>>(
    'SELECT * FROM email_drafts WHERE id = ?',
    [params.id]
  );

  return NextResponse.json({
    draft: {
      ...updated,
      evidence: safeJsonParse<string[]>(updated?.evidence, []),
    },
  });
}
