import crypto from 'crypto';
import { execute, queryAll, queryOne, safeJsonParse } from '@/lib/db';
import { computeFounderMatch, MatchBreakdown, UserMatchInput } from '@/lib/matching';
import { ensureSupabaseSeeded, getSupabaseAdmin, isSupabaseEnabled } from '@/lib/supabase-admin';

export interface EnrichedFounder {
  id: string;
  startup_id: string;
  name: string;
  designation: string;
  linkedin_url: string;
  bio: string;
  past_companies: string[];
  education: string;
  focus_areas: string[];
  is_verified: boolean;
  data_source: string;
  last_verified_date: string;
  startup: {
    id: string;
    name: string;
    website: string;
    description: string;
    industry: string;
    headquarters: string;
    stage: string;
    stage_verified: boolean;
    careers_page: string;
    tech_stack: string[];
    target_roles: string[];
    data_source: string;
    last_verified_date: string;
  };
  email_info: {
    email: string | null;
    verification_status: 'publicly_listed' | 'pattern_inferred_unverified' | 'not_listed';
    source_url: string;
  };
  match: MatchBreakdown;
  is_saved: boolean;
  is_dismissed: boolean;
  saved_notes: string;
}

export async function getUserMatchInput(userId: string): Promise<UserMatchInput> {
  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    const { data: profile } = await sb
      .from('user_profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    const { data: skills } = await sb
      .from('user_skills')
      .select('skill_name')
      .eq('user_id', userId);

    return {
      skills: (skills || []).map((s) => s.skill_name as string),
      years_experience: Number(profile?.years_experience || 0),
      previous_companies: (profile?.previous_companies as string[]) || [],
      projects: (profile?.projects as string[]) || [],
      interests: (profile?.interests as string[]) || [],
      preferred_roles: (profile?.preferred_roles as string[]) || [],
      preferred_industries: (profile?.preferred_industries as string[]) || [],
      preferred_stages: (profile?.preferred_stages as string[]) || [],
      preferred_locations: (profile?.preferred_locations as string[]) || [],
      open_to_remote: profile ? Boolean(profile.open_to_remote) : true,
    };
  }

  const profile = await queryOne<Record<string, unknown>>(
    'SELECT * FROM user_profiles WHERE user_id = ?',
    [userId]
  );
  const skills = await queryAll<{ skill_name: string }>(
    'SELECT skill_name FROM user_skills WHERE user_id = ?',
    [userId]
  );

  return {
    skills: skills.map((s) => s.skill_name),
    years_experience: Number(profile?.years_experience || 0),
    previous_companies: safeJsonParse<string[]>(profile?.previous_companies, []),
    projects: safeJsonParse<string[]>(profile?.projects, []),
    interests: safeJsonParse<string[]>(profile?.interests, []),
    preferred_roles: safeJsonParse<string[]>(profile?.preferred_roles, []),
    preferred_industries: safeJsonParse<string[]>(profile?.preferred_industries, []),
    preferred_stages: safeJsonParse<string[]>(profile?.preferred_stages, []),
    preferred_locations: safeJsonParse<string[]>(profile?.preferred_locations, []),
    open_to_remote: profile ? Boolean(profile.open_to_remote) : true,
  };
}

export async function getRankedFoundersForUser(userId: string): Promise<EnrichedFounder[]> {
  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();

    // Execute all reads in a single parallel round-trip
    const [
      { data: profile },
      { data: skills },
      initialFounders,
      initialStartups,
      initialEmails,
      { data: savedRows },
      { data: matchRows },
    ] = await Promise.all([
      sb.from('user_profiles').select('*').eq('user_id', userId).maybeSingle(),
      sb.from('user_skills').select('skill_name').eq('user_id', userId),
      sb.from('founders').select('*'),
      sb.from('startups').select('*'),
      sb.from('founder_emails').select('*'),
      sb.from('saved_leads').select('founder_id, notes').eq('user_id', userId),
      sb.from('match_results').select('founder_id, dismissed').eq('user_id', userId),
    ]);

    let foundersRows = initialFounders.data;
    let startupsRows = initialStartups.data;
    let emailRows = initialEmails.data;

    if (!startupsRows || startupsRows.length === 0) {
      await ensureSupabaseSeeded();
      const seeded = await Promise.all([
        sb.from('founders').select('*'),
        sb.from('startups').select('*'),
        sb.from('founder_emails').select('*'),
      ]);
      foundersRows = seeded[0].data;
      startupsRows = seeded[1].data;
      emailRows = seeded[2].data;
    }

    const userInput: UserMatchInput = {
      skills: (skills || []).map((s) => s.skill_name as string),
      years_experience: Number(profile?.years_experience || 0),
      previous_companies: (profile?.previous_companies as string[]) || [],
      projects: (profile?.projects as string[]) || [],
      interests: (profile?.interests as string[]) || [],
      preferred_roles: (profile?.preferred_roles as string[]) || [],
      preferred_industries: (profile?.preferred_industries as string[]) || [],
      preferred_stages: (profile?.preferred_stages as string[]) || [],
      preferred_locations: (profile?.preferred_locations as string[]) || [],
      open_to_remote: profile ? Boolean(profile.open_to_remote) : true,
    };

    const startupMap = new Map((startupsRows || []).map((s) => [s.id, s]));
    const emailMap = new Map((emailRows || []).map((e) => [e.founder_id, e]));
    const savedMap = new Map((savedRows || []).map((sl) => [sl.founder_id, sl.notes || '']));
    const dismissedMap = new Map((matchRows || []).map((mr) => [mr.founder_id, Boolean(mr.dismissed)]));

    const enriched: EnrichedFounder[] = (foundersRows || [])
      .map((f) => {
        const s = startupMap.get(f.startup_id);
        if (!s) return null;
        const fe = emailMap.get(f.id);
        const techStack = (s.tech_stack as string[]) || [];
        const targetRoles = (s.target_roles as string[]) || [];
        const focusAreas = (f.focus_areas as string[]) || [];
        const pastCompanies = (f.past_companies as string[]) || [];

        const match = computeFounderMatch(userInput, {
          founder_id: String(f.id),
          founder_name: String(f.name),
          founder_designation: String(f.designation),
          founder_bio: String(f.bio || ''),
          founder_past_companies: pastCompanies,
          founder_focus_areas: focusAreas,
          startup_id: String(s.id),
          startup_name: String(s.name),
          startup_description: String(s.description),
          startup_industry: String(s.industry),
          startup_headquarters: String(s.headquarters),
          startup_stage: String(s.stage || 'Unknown'),
          startup_stage_verified: Boolean(s.stage_verified),
          startup_tech_stack: techStack,
          startup_target_roles: targetRoles,
        });

        return {
          id: String(f.id),
          startup_id: String(s.id),
          name: String(f.name),
          designation: String(f.designation),
          linkedin_url: String(f.linkedin_url || ''),
          bio: String(f.bio || ''),
          past_companies: pastCompanies,
          education: String(f.education || ''),
          focus_areas: focusAreas,
          is_verified: Boolean(f.is_verified),
          data_source: String(f.data_source || ''),
          last_verified_date: String(f.last_verified_date || ''),
          startup: {
            id: String(s.id),
            name: String(s.name),
            website: String(s.website),
            description: String(s.description),
            industry: String(s.industry),
            headquarters: String(s.headquarters),
            stage: String(s.stage || 'Unknown'),
            stage_verified: Boolean(s.stage_verified),
            careers_page: String(s.careers_page || ''),
            tech_stack: techStack,
            target_roles: targetRoles,
            data_source: String(s.data_source || ''),
            last_verified_date: String(s.last_verified_date || ''),
          },
          email_info: {
            email: fe?.email ? String(fe.email) : null,
            verification_status:
              (fe?.verification_status as EnrichedFounder['email_info']['verification_status']) ||
              'not_listed',
            source_url: String(fe?.source_url || ''),
          },
          match,
          is_saved: savedMap.has(f.id),
          is_dismissed: dismissedMap.get(f.id) || false,
          saved_notes: String(savedMap.get(f.id) || ''),
        };
      })
      .filter((x): x is EnrichedFounder => x !== null);

    enriched.sort((a, b) => b.match.total_score - a.match.total_score);
    return enriched;
  }

  const userInput = await getUserMatchInput(userId);
  const rows = await queryAll<Record<string, unknown>>(`
    SELECT
      f.id as f_id, f.startup_id, f.name as f_name, f.designation, f.linkedin_url,
      f.bio, f.past_companies as f_past_companies, f.education as f_education,
      f.focus_areas, f.is_verified as f_verified, f.data_source as f_source,
      f.last_verified_date as f_verified_date,
      s.name as s_name, s.website, s.description as s_desc, s.industry, s.headquarters,
      s.stage, s.stage_verified, s.careers_page, s.tech_stack, s.target_roles,
      s.data_source as s_source, s.last_verified_date as s_verified_date,
      fe.email as fe_email, fe.verification_status as fe_status, fe.source_url as fe_source,
      sl.id as saved_id, sl.notes as saved_notes,
      mr.dismissed as mr_dismissed
    FROM founders f
    JOIN startups s ON f.startup_id = s.id
    LEFT JOIN founder_emails fe ON fe.founder_id = f.id
    LEFT JOIN saved_leads sl ON sl.founder_id = f.id AND sl.user_id = ?
    LEFT JOIN match_results mr ON mr.founder_id = f.id AND mr.user_id = ?
  `, [userId, userId]);

  const enriched: EnrichedFounder[] = rows.map((r) => {
    const techStack = safeJsonParse<string[]>(r.tech_stack, []);
    const targetRoles = safeJsonParse<string[]>(r.target_roles, []);
    const focusAreas = safeJsonParse<string[]>(r.focus_areas, []);
    const pastCompanies = safeJsonParse<string[]>(r.f_past_companies, []);

    const match = computeFounderMatch(userInput, {
      founder_id: String(r.f_id),
      founder_name: String(r.f_name),
      founder_designation: String(r.designation),
      founder_bio: String(r.bio || ''),
      founder_past_companies: pastCompanies,
      founder_focus_areas: focusAreas,
      startup_id: String(r.startup_id),
      startup_name: String(r.s_name),
      startup_description: String(r.s_desc),
      startup_industry: String(r.industry),
      startup_headquarters: String(r.headquarters),
      startup_stage: String(r.stage || 'Unknown'),
      startup_stage_verified: Boolean(r.stage_verified),
      startup_tech_stack: techStack,
      startup_target_roles: targetRoles,
    });

    return {
      id: String(r.f_id),
      startup_id: String(r.startup_id),
      name: String(r.f_name),
      designation: String(r.designation),
      linkedin_url: String(r.linkedin_url || ''),
      bio: String(r.bio || ''),
      past_companies: pastCompanies,
      education: String(r.f_education || ''),
      focus_areas: focusAreas,
      is_verified: Boolean(r.f_verified),
      data_source: String(r.f_source || ''),
      last_verified_date: String(r.f_verified_date || ''),
      startup: {
        id: String(r.startup_id),
        name: String(r.s_name),
        website: String(r.website),
        description: String(r.s_desc),
        industry: String(r.industry),
        headquarters: String(r.headquarters),
        stage: String(r.stage || 'Unknown'),
        stage_verified: Boolean(r.stage_verified),
        careers_page: String(r.careers_page || ''),
        tech_stack: techStack,
        target_roles: targetRoles,
        data_source: String(r.s_source || ''),
        last_verified_date: String(r.s_verified_date || ''),
      },
      email_info: {
        email: r.fe_email ? String(r.fe_email) : null,
        verification_status: (r.fe_status as EnrichedFounder['email_info']['verification_status']) || 'not_listed',
        source_url: String(r.fe_source || ''),
      },
      match,
      is_saved: Boolean(r.saved_id),
      is_dismissed: Boolean(r.mr_dismissed),
      saved_notes: String(r.saved_notes || ''),
    };
  });

  enriched.sort((a, b) => b.match.total_score - a.match.total_score);
  return enriched;
}

export async function persistMatchForFounder(
  userId: string,
  founderId: string,
  match: MatchBreakdown,
  dismissed?: boolean
) {
  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    await sb.from('match_results').upsert(
      {
        user_id: userId,
        founder_id: founderId,
        total_score: match.total_score,
        skill_score: match.skill_score,
        industry_score: match.industry_score,
        role_score: match.role_score,
        experience_score: match.experience_score,
        location_score: match.location_score,
        stage_score: match.stage_score,
        reasons: match.reasons,
        dismissed: dismissed ?? false,
        computed_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,founder_id' }
    );
    return;
  }

  const existing = await queryOne<{ id: string; dismissed: number }>(
    'SELECT id, dismissed FROM match_results WHERE user_id = ? AND founder_id = ?',
    [userId, founderId]
  );

  if (existing) {
    await execute(
      `UPDATE match_results SET
        total_score = ?, skill_score = ?, industry_score = ?, role_score = ?,
        experience_score = ?, location_score = ?, stage_score = ?, reasons = ?,
        dismissed = ?, computed_at = datetime('now')
      WHERE id = ?`,
      [
        match.total_score,
        match.skill_score,
        match.industry_score,
        match.role_score,
        match.experience_score,
        match.location_score,
        match.stage_score,
        JSON.stringify(match.reasons),
        dismissed === undefined ? existing.dismissed : dismissed ? 1 : 0,
        existing.id,
      ]
    );
  } else {
    await execute(
      `INSERT INTO match_results (
        id, user_id, founder_id, total_score, skill_score, industry_score,
        role_score, experience_score, location_score, stage_score, reasons, dismissed
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        crypto.randomUUID(),
        userId,
        founderId,
        match.total_score,
        match.skill_score,
        match.industry_score,
        match.role_score,
        match.experience_score,
        match.location_score,
        match.stage_score,
        JSON.stringify(match.reasons),
        dismissed ? 1 : 0,
      ]
    );
  }
}
