import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SEED_INDIAN_STARTUPS } from '@/data/seed-startups';

const globalForSupabase = globalThis as unknown as {
  __fcSupabase?: SupabaseClient;
  __fcSupabaseSeeded?: boolean;
};

export function isSupabaseEnabled(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  );
}

export function getSupabaseAdmin(): SupabaseClient {
  if (!globalForSupabase.__fcSupabase) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
      .trim()
      .replace(/\/rest\/v1\/?$/i, '')
      .replace(/\/+$/, '');
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY!.trim();
    globalForSupabase.__fcSupabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return globalForSupabase.__fcSupabase;
}

export async function ensureSupabaseSeeded(): Promise<void> {
  if (globalForSupabase.__fcSupabaseSeeded) return;
  const sb = getSupabaseAdmin();

  const { count } = await sb
    .from('startups')
    .select('*', { count: 'exact', head: true });

  if (count && count > 0) {
    globalForSupabase.__fcSupabaseSeeded = true;
    return;
  }

  for (const s of SEED_INDIAN_STARTUPS) {
    const { data: startupRow, error: sErr } = await sb
      .from('startups')
      .upsert(
        {
          name: s.name,
          website: s.website,
          description: s.description,
          industry: s.industry,
          headquarters: s.headquarters,
          stage: s.stage,
          stage_verified: s.stage_verified,
          careers_page: s.careers_page,
          tech_stack: s.tech_stack,
          target_roles: s.target_roles,
          data_source: s.data_source,
          last_verified_date: s.last_verified_date,
          is_verified: true,
        },
        { onConflict: 'name' }
      )
      .select('id')
      .single();

    if (sErr || !startupRow) continue;

    for (const f of s.founders) {
      const { data: founderRow, error: fErr } = await sb
        .from('founders')
        .upsert(
          {
            startup_id: startupRow.id,
            name: f.name,
            designation: f.designation,
            linkedin_url: f.linkedin_url,
            bio: f.bio,
            past_companies: f.past_companies,
            education: f.education,
            focus_areas: f.focus_areas,
            is_verified: true,
            data_source: s.data_source,
            last_verified_date: s.last_verified_date,
          },
          { onConflict: 'startup_id,name' }
        )
        .select('id')
        .single();

      if (fErr || !founderRow) continue;

      await sb.from('founder_emails').upsert(
        {
          founder_id: founderRow.id,
          email: f.public_email,
          verification_status: f.email_status,
          source_url: f.email_source_url,
          last_checked_at: s.last_verified_date,
        },
        { onConflict: 'founder_id' }
      );
    }
  }

  globalForSupabase.__fcSupabaseSeeded = true;
}
