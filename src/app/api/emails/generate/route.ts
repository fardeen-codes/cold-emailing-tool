import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { execute, queryAll, queryOne, safeJsonParse } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { getRankedFoundersForUser } from '@/lib/founder-service';
import { generatePersonalizedEmail } from '@/lib/email-generator';

const generateSchema = z.object({
  founder_id: z.string().min(1),
});

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = generateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'founder_id is required' }, { status: 400 });
    }

    const founders = await getRankedFoundersForUser(user.id);
    const founder = founders.find((f) => f.id === parsed.data.founder_id);
    if (!founder) {
      return NextResponse.json({ error: 'Founder not found' }, { status: 404 });
    }

    const profile = await queryOne<Record<string, unknown>>(
      'SELECT * FROM user_profiles WHERE user_id = ?',
      [user.id]
    );
    const skills = await queryAll<{ skill_name: string }>(
      'SELECT skill_name FROM user_skills WHERE user_id = ?',
      [user.id]
    );

    const generated = await generatePersonalizedEmail(
      {
        full_name: user.full_name,
        headline: String(profile?.headline || ''),
        education: String(profile?.education || ''),
        years_experience: Number(profile?.years_experience || 0),
        skills: skills.map((s) => s.skill_name),
        previous_companies: safeJsonParse<string[]>(profile?.previous_companies, []),
        projects: safeJsonParse<string[]>(profile?.projects, []),
        preferred_roles: safeJsonParse<string[]>(profile?.preferred_roles, []),
        personal_intro: String(profile?.personal_intro || ''),
      },
      {
        founder_name: founder.name,
        founder_designation: founder.designation,
        founder_bio: founder.bio,
        founder_education: founder.education,
        founder_past_companies: founder.past_companies,
        founder_focus_areas: founder.focus_areas,
        startup_name: founder.startup.name,
        startup_description: founder.startup.description,
        startup_industry: founder.startup.industry,
        startup_headquarters: founder.startup.headquarters,
        startup_tech_stack: founder.startup.tech_stack,
        startup_target_roles: founder.startup.target_roles,
      },
      founder.match
    );

    const draftId = crypto.randomUUID();
    await execute(
      `INSERT INTO email_drafts (
        id, user_id, founder_id, subject, body, personalization_explanation,
        evidence, generation_mode, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Draft')`,
      [
        draftId,
        user.id,
        founder.id,
        generated.subject,
        generated.body,
        generated.personalization_explanation,
        JSON.stringify(generated.evidence),
        generated.generation_mode,
      ]
    );

    await execute(
      'INSERT INTO outreach_activities (id, user_id, founder_id, draft_id, action_type, description) VALUES (?, ?, ?, ?, ?, ?)',
      [
        crypto.randomUUID(),
        user.id,
        founder.id,
        draftId,
        'draft_generated',
        `Generated personalized email draft for ${founder.name} (${founder.startup.name}) via ${generated.generation_mode}`,
      ]
    );

    const savedDraft = await queryOne<Record<string, unknown>>(
      'SELECT * FROM email_drafts WHERE id = ?',
      [draftId]
    );

    return NextResponse.json({
      draft: {
        ...savedDraft,
        evidence: generated.evidence,
        model_name: generated.model_name,
      },
    });
  } catch (err) {
    console.error('Email generation error:', err);
    return NextResponse.json({ error: 'Failed to generate email' }, { status: 500 });
  }
}
