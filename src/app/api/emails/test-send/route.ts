import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { execute, queryOne } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { sendTestEmail } from '@/lib/mailer';
import { getSupabaseAdmin, isSupabaseEnabled } from '@/lib/supabase-admin';

const testSendSchema = z.object({
  draft_id: z.string().min(1),
  recipient_email: z.string().email().optional(),
});

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = testSendSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid test send request' }, { status: 400 });
    }

    if (isSupabaseEnabled()) {
      const sb = getSupabaseAdmin();
      const { data: draft } = await sb
        .from('email_drafts')
        .select('*')
        .eq('id', parsed.data.draft_id)
        .eq('user_id', user.id)
        .maybeSingle();

      if (!draft) {
        return NextResponse.json({ error: 'Draft not found' }, { status: 404 });
      }

      const recipient = user.email;
      const result = await sendTestEmail({
        to: recipient,
        subject: String(draft.subject),
        body: String(draft.body),
        senderName: user.full_name || 'Candidate',
      });

      await sb
        .from('email_drafts')
        .update({
          status: 'Test Sent',
          test_sent_to: recipient,
          test_sent_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', draft.id)
        .eq('user_id', user.id);

      await sb.from('outreach_activities').insert({
        user_id: user.id,
        founder_id: draft.founder_id,
        draft_id: draft.id,
        action_type: 'test_email_sent',
        description: `Sent test email to ${recipient} (${result.mode})`,
      });

      return NextResponse.json({ result });
    }

    const draft = await queryOne<Record<string, unknown>>(
      'SELECT * FROM email_drafts WHERE id = ? AND user_id = ?',
      [parsed.data.draft_id, user.id]
    );
    if (!draft) {
      return NextResponse.json({ error: 'Draft not found' }, { status: 404 });
    }

    // Safety guard: Test emails can ONLY be sent to the logged-in user's own email address
    const recipient = user.email;

    const result = await sendTestEmail({
      to: recipient,
      subject: String(draft.subject),
      body: String(draft.body),
      senderName: user.full_name || 'Candidate',
    });

    await execute(
      `UPDATE email_drafts SET
        status = 'Test Sent',
        test_sent_to = ?,
        test_sent_at = datetime('now'),
        updated_at = datetime('now')
      WHERE id = ? AND user_id = ?`,
      [recipient, draft.id as string, user.id]
    );

    await execute(
      'INSERT INTO outreach_activities (id, user_id, founder_id, draft_id, action_type, description) VALUES (?, ?, ?, ?, ?, ?)',
      [
        crypto.randomUUID(),
        user.id,
        String(draft.founder_id),
        String(draft.id),
        'test_email_sent',
        `Sent test email to ${recipient} (${result.mode})`,
      ]
    );

    return NextResponse.json({ result });
  } catch (err) {
    console.error('Test send error:', err);
    return NextResponse.json({ error: 'Failed to send test email' }, { status: 500 });
  }
}
