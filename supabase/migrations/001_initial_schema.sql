-- FounderConnect AI - Normalized PostgreSQL Schema (Supabase Ready)
-- Includes foreign keys, indexes, timestamps, and Row Level Security (RLS)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Users table (mirrors auth.users in Supabase or standalone in local mode)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL DEFAULT '',
  password_hash TEXT,
  role TEXT NOT NULL DEFAULT 'candidate' CHECK (role IN ('candidate', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. User Profiles
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  headline TEXT NOT NULL DEFAULT '',
  education TEXT NOT NULL DEFAULT '',
  degree TEXT NOT NULL DEFAULT '',
  university TEXT NOT NULL DEFAULT '',
  graduation_year TEXT NOT NULL DEFAULT '',
  years_experience NUMERIC(4,1) NOT NULL DEFAULT 0,
  previous_companies TEXT[] NOT NULL DEFAULT '{}',
  projects TEXT[] NOT NULL DEFAULT '{}',
  achievements TEXT[] NOT NULL DEFAULT '{}',
  interests TEXT[] NOT NULL DEFAULT '{}',
  preferred_roles TEXT[] NOT NULL DEFAULT '{}',
  preferred_industries TEXT[] NOT NULL DEFAULT '{}',
  preferred_stages TEXT[] NOT NULL DEFAULT '{}',
  preferred_locations TEXT[] NOT NULL DEFAULT '{}',
  open_to_remote BOOLEAN NOT NULL DEFAULT TRUE,
  personal_intro TEXT NOT NULL DEFAULT '',
  raw_resume_text TEXT NOT NULL DEFAULT '',
  resume_filename TEXT NOT NULL DEFAULT '',
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. User Experiences
CREATE TABLE IF NOT EXISTS public.user_experiences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  company TEXT NOT NULL,
  duration TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. User Skills
CREATE TABLE IF NOT EXISTS public.user_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  skill_name TEXT NOT NULL,
  proficiency TEXT NOT NULL DEFAULT 'intermediate' CHECK (proficiency IN ('beginner', 'intermediate', 'advanced')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, skill_name)
);

-- 5. Startups (Indian Startup Database)
CREATE TABLE IF NOT EXISTS public.startups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  website TEXT NOT NULL,
  description TEXT NOT NULL,
  industry TEXT NOT NULL,
  headquarters TEXT NOT NULL,
  stage TEXT NOT NULL DEFAULT 'Unknown',
  stage_verified BOOLEAN NOT NULL DEFAULT FALSE,
  careers_page TEXT NOT NULL DEFAULT '',
  tech_stack TEXT[] NOT NULL DEFAULT '{}',
  target_roles TEXT[] NOT NULL DEFAULT '{}',
  data_source TEXT NOT NULL,
  last_verified_date DATE NOT NULL DEFAULT CURRENT_DATE,
  is_verified BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Founders
CREATE TABLE IF NOT EXISTS public.founders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id UUID NOT NULL REFERENCES public.startups(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  designation TEXT NOT NULL,
  linkedin_url TEXT NOT NULL DEFAULT '',
  bio TEXT NOT NULL DEFAULT '',
  past_companies TEXT[] NOT NULL DEFAULT '{}',
  education TEXT NOT NULL DEFAULT '',
  focus_areas TEXT[] NOT NULL DEFAULT '{}',
  is_verified BOOLEAN NOT NULL DEFAULT TRUE,
  data_source TEXT NOT NULL DEFAULT '',
  last_verified_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(startup_id, name)
);

-- 7. Founder Emails (strictly publicly listed or marked unverified/missing)
CREATE TABLE IF NOT EXISTS public.founder_emails (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  founder_id UUID NOT NULL REFERENCES public.founders(id) ON DELETE CASCADE,
  email TEXT,
  verification_status TEXT NOT NULL DEFAULT 'not_listed' CHECK (verification_status IN ('publicly_listed', 'pattern_inferred_unverified', 'not_listed')),
  source_url TEXT NOT NULL DEFAULT '',
  last_checked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(founder_id)
);

-- 8. Match Results (cached transparent weighted scores)
CREATE TABLE IF NOT EXISTS public.match_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  founder_id UUID NOT NULL REFERENCES public.founders(id) ON DELETE CASCADE,
  total_score INTEGER NOT NULL CHECK (total_score >= 0 AND total_score <= 100),
  skill_score INTEGER NOT NULL,
  industry_score INTEGER NOT NULL,
  role_score INTEGER NOT NULL,
  experience_score INTEGER NOT NULL,
  location_score INTEGER NOT NULL,
  stage_score INTEGER NOT NULL,
  reasons JSONB NOT NULL DEFAULT '[]',
  dismissed BOOLEAN NOT NULL DEFAULT FALSE,
  computed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, founder_id)
);

-- 9. Saved Leads
CREATE TABLE IF NOT EXISTS public.saved_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  founder_id UUID NOT NULL REFERENCES public.founders(id) ON DELETE CASCADE,
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, founder_id)
);

-- 10. Email Drafts
CREATE TABLE IF NOT EXISTS public.email_drafts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  founder_id UUID NOT NULL REFERENCES public.founders(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  personalization_explanation TEXT NOT NULL DEFAULT '',
  evidence JSONB NOT NULL DEFAULT '[]',
  generation_mode TEXT NOT NULL DEFAULT 'deterministic' CHECK (generation_mode IN ('groq', 'ollama', 'deterministic')),
  status TEXT NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft', 'Ready to Send', 'Test Sent', 'Sent (manually confirmed)', 'Replied', 'Follow-up Due', 'Archived')),
  test_sent_to TEXT NOT NULL DEFAULT '',
  test_sent_at TIMESTAMPTZ,
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Outreach Activities
CREATE TABLE IF NOT EXISTS public.outreach_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  founder_id UUID REFERENCES public.founders(id) ON DELETE SET NULL,
  draft_id UUID REFERENCES public.email_drafts(id) ON DELETE SET NULL,
  action_type TEXT NOT NULL,
  description TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast queries
CREATE INDEX IF NOT EXISTS idx_user_experiences_user_id ON public.user_experiences(user_id);
CREATE INDEX IF NOT EXISTS idx_user_skills_user_id ON public.user_skills(user_id);
CREATE INDEX IF NOT EXISTS idx_startups_industry ON public.startups(industry);
CREATE INDEX IF NOT EXISTS idx_startups_hq ON public.startups(headquarters);
CREATE INDEX IF NOT EXISTS idx_founders_startup_id ON public.founders(startup_id);
CREATE INDEX IF NOT EXISTS idx_match_results_user_score ON public.match_results(user_id, total_score DESC);
CREATE INDEX IF NOT EXISTS idx_saved_leads_user_id ON public.saved_leads(user_id);
CREATE INDEX IF NOT EXISTS idx_email_drafts_user_status ON public.email_drafts(user_id, status);
CREATE INDEX IF NOT EXISTS idx_outreach_activities_user_created ON public.outreach_activities(user_id, created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.startups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.founders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.founder_emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.match_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outreach_activities ENABLE ROW LEVEL SECURITY;

-- RLS Policies: User-specific data access
CREATE POLICY "Users can view own record" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own record" ON public.users FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users manage own profile" ON public.user_profiles FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own experiences" ON public.user_experiences FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own skills" ON public.user_skills FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own matches" ON public.match_results FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own saved leads" ON public.saved_leads FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own email drafts" ON public.email_drafts FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own activities" ON public.outreach_activities FOR ALL USING (auth.uid() = user_id);

-- Public read access for startup directory (authenticated users)
CREATE POLICY "Authenticated users read startups" ON public.startups FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users read founders" ON public.founders FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users read founder_emails" ON public.founder_emails FOR SELECT TO authenticated USING (true);
