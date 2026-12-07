import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { execute, queryAll, queryOne, safeJsonParse } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

const experienceSchema = z.object({
  title: z.string().min(1),
  company: z.string().min(1),
  duration: z.string().optional().default(''),
  description: z.string().optional().default(''),
});

const profileUpdateSchema = z.object({
  full_name: z.string().optional(),
  headline: z.string().optional().default(''),
  education: z.string().optional().default(''),
  degree: z.string().optional().default(''),
  university: z.string().optional().default(''),
  graduation_year: z.string().optional().default(''),
  years_experience: z.number().min(0).max(50).optional().default(0),
  skills: z.array(z.string()).optional().default([]),
  previous_companies: z.array(z.string()).optional().default([]),
  projects: z.array(z.string()).optional().default([]),
  achievements: z.array(z.string()).optional().default([]),
  interests: z.array(z.string()).optional().default([]),
  preferred_roles: z.array(z.string()).optional().default([]),
  preferred_industries: z.array(z.string()).optional().default([]),
  preferred_stages: z.array(z.string()).optional().default([]),
  preferred_locations: z.array(z.string()).optional().default([]),
  open_to_remote: z.boolean().optional().default(true),
  personal_intro: z.string().optional().default(''),
  raw_resume_text: z.string().optional(),
  resume_filename: z.string().optional(),
  experiences: z.array(experienceSchema).optional(),
  onboarding_completed: z.boolean().optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const row = await queryOne<Record<string, unknown>>(
    'SELECT * FROM user_profiles WHERE user_id = ?',
    [user.id]
  );
  const skills = await queryAll<{ skill_name: string; proficiency: string }>(
    'SELECT skill_name, proficiency FROM user_skills WHERE user_id = ? ORDER BY created_at ASC',
    [user.id]
  );
  const experiences = await queryAll<{
    id: string;
    title: string;
    company: string;
    duration: string;
    description: string;
  }>('SELECT id, title, company, duration, description FROM user_experiences WHERE user_id = ?', [
    user.id,
  ]);

  if (!row) {
    return NextResponse.json({
      user,
      profile: null,
      skills: [],
      experiences: [],
    });
  }

  return NextResponse.json({
    user,
    profile: {
      headline: String(row.headline || ''),
      education: String(row.education || ''),
      degree: String(row.degree || ''),
      university: String(row.university || ''),
      graduation_year: String(row.graduation_year || ''),
      years_experience: Number(row.years_experience || 0),
      previous_companies: safeJsonParse<string[]>(row.previous_companies, []),
      projects: safeJsonParse<string[]>(row.projects, []),
      achievements: safeJsonParse<string[]>(row.achievements, []),
      interests: safeJsonParse<string[]>(row.interests, []),
      preferred_roles: safeJsonParse<string[]>(row.preferred_roles, []),
      preferred_industries: safeJsonParse<string[]>(row.preferred_industries, []),
      preferred_stages: safeJsonParse<string[]>(row.preferred_stages, []),
      preferred_locations: safeJsonParse<string[]>(row.preferred_locations, []),
      open_to_remote: Boolean(row.open_to_remote),
      personal_intro: String(row.personal_intro || ''),
      raw_resume_text: String(row.raw_resume_text || ''),
      resume_filename: String(row.resume_filename || ''),
      onboarding_completed: Boolean(row.onboarding_completed),
    },
    skills: skills.map((s) => s.skill_name),
    experiences,
  });
}

export async function PUT(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid profile data' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    if (d.full_name && d.full_name.trim()) {
      await execute("UPDATE users SET full_name = ?, updated_at = datetime('now') WHERE id = ?", [
        d.full_name.trim(),
        user.id,
      ]);
    }

    const existing = await queryOne<{ id: string }>(
      'SELECT id FROM user_profiles WHERE user_id = ?',
      [user.id]
    );
    if (!existing) {
      await execute('INSERT INTO user_profiles (id, user_id) VALUES (?, ?)', [
        crypto.randomUUID(),
        user.id,
      ]);
    }

    await execute(
      `UPDATE user_profiles SET
        headline = ?,
        education = ?,
        degree = ?,
        university = ?,
        graduation_year = ?,
        years_experience = ?,
        previous_companies = ?,
        projects = ?,
        achievements = ?,
        interests = ?,
        preferred_roles = ?,
        preferred_industries = ?,
        preferred_stages = ?,
        preferred_locations = ?,
        open_to_remote = ?,
        personal_intro = ?,
        raw_resume_text = COALESCE(?, raw_resume_text),
        resume_filename = COALESCE(?, resume_filename),
        onboarding_completed = COALESCE(?, onboarding_completed),
        updated_at = datetime('now')
      WHERE user_id = ?`,
      [
        d.headline,
        d.education,
        d.degree,
        d.university,
        d.graduation_year,
        d.years_experience,
        JSON.stringify(d.previous_companies),
        JSON.stringify(d.projects),
        JSON.stringify(d.achievements),
        JSON.stringify(d.interests),
        JSON.stringify(d.preferred_roles),
        JSON.stringify(d.preferred_industries),
        JSON.stringify(d.preferred_stages),
        JSON.stringify(d.preferred_locations),
        d.open_to_remote ? 1 : 0,
        d.personal_intro,
        d.raw_resume_text ?? null,
        d.resume_filename ?? null,
        d.onboarding_completed === undefined ? null : d.onboarding_completed ? 1 : 0,
        user.id,
      ]
    );

    // Replace skills cleanly
    await execute('DELETE FROM user_skills WHERE user_id = ?', [user.id]);
    const cleanSkills = Array.from(new Set(d.skills.map((s) => s.trim()).filter(Boolean)));
    for (const skill of cleanSkills) {
      await execute(
        'INSERT INTO user_skills (id, user_id, skill_name, proficiency) VALUES (?, ?, ?, ?)',
        [crypto.randomUUID(), user.id, skill, 'intermediate']
      );
    }

    // Replace experiences if provided
    if (d.experiences) {
      await execute('DELETE FROM user_experiences WHERE user_id = ?', [user.id]);
      for (const exp of d.experiences) {
        await execute(
          'INSERT INTO user_experiences (id, user_id, title, company, duration, description) VALUES (?, ?, ?, ?, ?, ?)',
          [crypto.randomUUID(), user.id, exp.title, exp.company, exp.duration, exp.description]
        );
      }
    }

    // Clear cached matches so they recompute fresh
    await execute('DELETE FROM match_results WHERE user_id = ?', [user.id]);

    await execute(
      'INSERT INTO outreach_activities (id, user_id, action_type, description) VALUES (?, ?, ?, ?)',
      [
        crypto.randomUUID(),
        user.id,
        'profile_updated',
        `Updated candidate profile (${cleanSkills.length} skills, ${d.preferred_roles.length} target roles)`,
      ]
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Profile update error:', err);
    return NextResponse.json({ error: 'Failed to save profile' }, { status: 500 });
  }
}
