import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { execute, queryAll, queryOne, safeJsonParse } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { ensureSupabaseSeeded, getSupabaseAdmin, isSupabaseEnabled } from '@/lib/supabase-admin';

const createStartupSchema = z.object({
  name: z.string().min(1),
  website: z.string().url(),
  description: z.string().min(5),
  industry: z.string().min(1),
  headquarters: z.string().min(1),
  stage: z.string().optional().default('Unknown'),
  stage_verified: z.boolean().optional().default(false),
  careers_page: z.string().optional().default(''),
  tech_stack: z.array(z.string()).optional().default([]),
  target_roles: z.array(z.string()).optional().default([]),
  data_source: z.string().optional().default('Manual admin entry'),
  founder_name: z.string().min(1),
  founder_designation: z.string().optional().default('Founder'),
  founder_linkedin: z.string().optional().default(''),
  founder_bio: z.string().optional().default(''),
  founder_email: z.string().optional().nullable(),
  email_status: z
    .enum(['publicly_listed', 'pattern_inferred_unverified', 'not_listed'])
    .optional()
    .default('not_listed'),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  if (isSupabaseEnabled()) {
    await ensureSupabaseSeeded();
    const sb = getSupabaseAdmin();
    const { data } = await sb
      .from('startups')
      .select('*')
      .order('created_at', { ascending: false });
    return NextResponse.json({ startups: data || [] });
  }

  const rows = await queryAll<Record<string, unknown>>(
    'SELECT * FROM startups ORDER BY created_at DESC, name ASC'
  );

  return NextResponse.json({
    startups: rows.map((r) => ({
      ...r,
      stage_verified: Boolean(r.stage_verified),
      is_verified: Boolean(r.is_verified),
      tech_stack: safeJsonParse<string[]>(r.tech_stack, []),
      target_roles: safeJsonParse<string[]>(r.target_roles, []),
    })),
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();

    // Support CSV bulk import or single startup creation
    if (Array.isArray(body.records)) {
      let inserted = 0;
      for (const rec of body.records) {
        const parsed = createStartupSchema.safeParse(rec);
        if (!parsed.success) continue;
        const d = parsed.data;
        const exists = await queryOne<{ id: string }>(
          'SELECT id FROM startups WHERE LOWER(name) = LOWER(?)',
          [d.name]
        );
        if (exists) continue;

        const sid = crypto.randomUUID();
        const today = new Date().toISOString().slice(0, 10);
        await execute(
          `INSERT INTO startups (id, name, website, description, industry, headquarters, stage, stage_verified, careers_page, tech_stack, target_roles, data_source, last_verified_date, is_verified)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
          [
            sid,
            d.name,
            d.website,
            d.description,
            d.industry,
            d.headquarters,
            d.stage,
            d.stage_verified ? 1 : 0,
            d.careers_page,
            JSON.stringify(d.tech_stack),
            JSON.stringify(d.target_roles),
            d.data_source,
            today,
          ]
        );

        const fid = crypto.randomUUID();
        await execute(
          `INSERT INTO founders (id, startup_id, name, designation, linkedin_url, bio, past_companies, education, focus_areas, is_verified, data_source, last_verified_date)
           VALUES (?, ?, ?, ?, ?, ?, '[]', '', '[]', 1, ?, ?)`,
          [
            fid,
            sid,
            d.founder_name,
            d.founder_designation,
            d.founder_linkedin,
            d.founder_bio,
            d.data_source,
            today,
          ]
        );

        await execute(
          `INSERT INTO founder_emails (id, founder_id, email, verification_status, source_url, last_checked_at)
           VALUES (?, ?, ?, ?, '', ?)`,
          [crypto.randomUUID(), fid, d.founder_email || null, d.email_status, today]
        );
        inserted++;
      }

      return NextResponse.json({ ok: true, inserted });
    }

    const parsed = createStartupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid startup data' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const today = new Date().toISOString().slice(0, 10);

    if (isSupabaseEnabled()) {
      const sb = getSupabaseAdmin();
      const { data: existing } = await sb
        .from('startups')
        .select('id')
        .ilike('name', d.name)
        .maybeSingle();
      if (existing) {
        return NextResponse.json({ error: 'Startup already exists' }, { status: 409 });
      }

      const { data: sRow, error: sErr } = await sb
        .from('startups')
        .insert({
          name: d.name,
          website: d.website,
          description: d.description,
          industry: d.industry,
          headquarters: d.headquarters,
          stage: d.stage,
          stage_verified: d.stage_verified,
          careers_page: d.careers_page,
          tech_stack: d.tech_stack,
          target_roles: d.target_roles,
          data_source: d.data_source,
          last_verified_date: today,
          is_verified: true,
        })
        .select('id')
        .single();

      if (sErr || !sRow) throw sErr;

      const { data: fRow, error: fErr } = await sb
        .from('founders')
        .insert({
          startup_id: sRow.id,
          name: d.founder_name,
          designation: d.founder_designation,
          linkedin_url: d.founder_linkedin,
          bio: d.founder_bio,
          past_companies: [],
          education: '',
          focus_areas: [],
          is_verified: true,
          data_source: d.data_source,
          last_verified_date: today,
        })
        .select('id')
        .single();

      if (fErr || !fRow) throw fErr;

      await sb.from('founder_emails').insert({
        founder_id: fRow.id,
        email: d.founder_email || null,
        verification_status: d.email_status,
        source_url: '',
        last_checked_at: today,
      });

      return NextResponse.json({ ok: true, startup_id: sRow.id, founder_id: fRow.id });
    }

    const exists = await queryOne<{ id: string }>(
      'SELECT id FROM startups WHERE LOWER(name) = LOWER(?)',
      [d.name]
    );
    if (exists) {
      return NextResponse.json({ error: 'Startup already exists' }, { status: 409 });
    }

    const sid = crypto.randomUUID();
    await execute(
      `INSERT INTO startups (id, name, website, description, industry, headquarters, stage, stage_verified, careers_page, tech_stack, target_roles, data_source, last_verified_date, is_verified)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        sid,
        d.name,
        d.website,
        d.description,
        d.industry,
        d.headquarters,
        d.stage,
        d.stage_verified ? 1 : 0,
        d.careers_page,
        JSON.stringify(d.tech_stack),
        JSON.stringify(d.target_roles),
        d.data_source,
        today,
      ]
    );

    const fid = crypto.randomUUID();
    await execute(
      `INSERT INTO founders (id, startup_id, name, designation, linkedin_url, bio, past_companies, education, focus_areas, is_verified, data_source, last_verified_date)
       VALUES (?, ?, ?, ?, ?, ?, '[]', '', '[]', 1, ?, ?)`,
      [
        fid,
        sid,
        d.founder_name,
        d.founder_designation,
        d.founder_linkedin,
        d.founder_bio,
        d.data_source,
        today,
      ]
    );

    await execute(
      `INSERT INTO founder_emails (id, founder_id, email, verification_status, source_url, last_checked_at)
       VALUES (?, ?, ?, ?, '', ?)`,
      [crypto.randomUUID(), fid, d.founder_email || null, d.email_status, today]
    );

    return NextResponse.json({ ok: true, startup_id: sid, founder_id: fid });
  } catch (err) {
    console.error('Startup create error:', err);
    return NextResponse.json({ error: 'Failed to create startup' }, { status: 500 });
  }
}
