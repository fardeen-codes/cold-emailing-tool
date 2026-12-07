import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import initSqlJs, { Database, SqlValue } from 'sql.js';
import { SEED_INDIAN_STARTUPS } from '@/data/seed-startups';

const DATA_DIR = process.env.VERCEL
  ? path.join('/tmp', 'founderconnect-data')
  : path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'founderconnect.sqlite');

const globalForDb = globalThis as unknown as {
  __fcDb?: Database;
  __fcDbMtime?: number;
  __fcDbInit?: Promise<Database>;
};

export function getDbMode(): 'supabase' | 'sqlite' {
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return 'supabase';
  }
  return 'sqlite';
}

function persistDb(db: Database) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const data = db.export();
  fs.writeFileSync(DB_FILE, Buffer.from(data));
  globalForDb.__fcDbMtime = fs.statSync(DB_FILE).mtimeMs;
}

function initSchema(db: Database) {
  db.run(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'candidate',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_profiles (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      headline TEXT NOT NULL DEFAULT '',
      education TEXT NOT NULL DEFAULT '',
      degree TEXT NOT NULL DEFAULT '',
      university TEXT NOT NULL DEFAULT '',
      graduation_year TEXT NOT NULL DEFAULT '',
      years_experience REAL NOT NULL DEFAULT 0,
      previous_companies TEXT NOT NULL DEFAULT '[]',
      projects TEXT NOT NULL DEFAULT '[]',
      achievements TEXT NOT NULL DEFAULT '[]',
      interests TEXT NOT NULL DEFAULT '[]',
      preferred_roles TEXT NOT NULL DEFAULT '[]',
      preferred_industries TEXT NOT NULL DEFAULT '[]',
      preferred_stages TEXT NOT NULL DEFAULT '[]',
      preferred_locations TEXT NOT NULL DEFAULT '[]',
      open_to_remote INTEGER NOT NULL DEFAULT 1,
      personal_intro TEXT NOT NULL DEFAULT '',
      raw_resume_text TEXT NOT NULL DEFAULT '',
      resume_filename TEXT NOT NULL DEFAULT '',
      onboarding_completed INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_experiences (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      company TEXT NOT NULL,
      duration TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_skills (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      skill_name TEXT NOT NULL,
      proficiency TEXT NOT NULL DEFAULT 'intermediate',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, skill_name)
    );

    CREATE TABLE IF NOT EXISTS startups (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      website TEXT NOT NULL,
      description TEXT NOT NULL,
      industry TEXT NOT NULL,
      headquarters TEXT NOT NULL,
      stage TEXT NOT NULL DEFAULT 'Unknown',
      stage_verified INTEGER NOT NULL DEFAULT 0,
      careers_page TEXT NOT NULL DEFAULT '',
      tech_stack TEXT NOT NULL DEFAULT '[]',
      target_roles TEXT NOT NULL DEFAULT '[]',
      data_source TEXT NOT NULL,
      last_verified_date TEXT NOT NULL,
      is_verified INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS founders (
      id TEXT PRIMARY KEY,
      startup_id TEXT NOT NULL REFERENCES startups(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      designation TEXT NOT NULL,
      linkedin_url TEXT NOT NULL DEFAULT '',
      bio TEXT NOT NULL DEFAULT '',
      past_companies TEXT NOT NULL DEFAULT '[]',
      education TEXT NOT NULL DEFAULT '',
      focus_areas TEXT NOT NULL DEFAULT '[]',
      is_verified INTEGER NOT NULL DEFAULT 1,
      data_source TEXT NOT NULL DEFAULT '',
      last_verified_date TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(startup_id, name)
    );

    CREATE TABLE IF NOT EXISTS founder_emails (
      id TEXT PRIMARY KEY,
      founder_id TEXT NOT NULL UNIQUE REFERENCES founders(id) ON DELETE CASCADE,
      email TEXT,
      verification_status TEXT NOT NULL DEFAULT 'not_listed',
      source_url TEXT NOT NULL DEFAULT '',
      last_checked_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS match_results (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      founder_id TEXT NOT NULL REFERENCES founders(id) ON DELETE CASCADE,
      total_score INTEGER NOT NULL,
      skill_score INTEGER NOT NULL,
      industry_score INTEGER NOT NULL,
      role_score INTEGER NOT NULL,
      experience_score INTEGER NOT NULL,
      location_score INTEGER NOT NULL,
      stage_score INTEGER NOT NULL,
      reasons TEXT NOT NULL DEFAULT '[]',
      dismissed INTEGER NOT NULL DEFAULT 0,
      computed_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, founder_id)
    );

    CREATE TABLE IF NOT EXISTS saved_leads (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      founder_id TEXT NOT NULL REFERENCES founders(id) ON DELETE CASCADE,
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, founder_id)
    );

    CREATE TABLE IF NOT EXISTS email_drafts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      founder_id TEXT NOT NULL REFERENCES founders(id) ON DELETE CASCADE,
      subject TEXT NOT NULL,
      body TEXT NOT NULL,
      personalization_explanation TEXT NOT NULL DEFAULT '',
      evidence TEXT NOT NULL DEFAULT '[]',
      generation_mode TEXT NOT NULL DEFAULT 'deterministic',
      status TEXT NOT NULL DEFAULT 'Draft',
      test_sent_to TEXT NOT NULL DEFAULT '',
      test_sent_at TEXT,
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS outreach_activities (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      founder_id TEXT REFERENCES founders(id) ON DELETE SET NULL,
      draft_id TEXT REFERENCES email_drafts(id) ON DELETE SET NULL,
      action_type TEXT NOT NULL,
      description TEXT NOT NULL,
      metadata TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_startups_industry ON startups(industry);
    CREATE INDEX IF NOT EXISTS idx_founders_startup ON founders(startup_id);
    CREATE INDEX IF NOT EXISTS idx_matches_user ON match_results(user_id, total_score DESC);
    CREATE INDEX IF NOT EXISTS idx_drafts_user ON email_drafts(user_id, status);
    CREATE INDEX IF NOT EXISTS idx_activities_user ON outreach_activities(user_id, created_at DESC);
  `);
}

function seedStartupsIfEmpty(db: Database) {
  const res = db.exec('SELECT COUNT(*) as cnt FROM startups');
  const count = res[0]?.values?.[0]?.[0] as number | undefined;
  if (count && count > 0) return;

  for (const s of SEED_INDIAN_STARTUPS) {
    const startupId = crypto.randomUUID();
    db.run(
      `INSERT INTO startups (
        id, name, website, description, industry, headquarters, stage,
        stage_verified, careers_page, tech_stack, target_roles,
        data_source, last_verified_date, is_verified
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        startupId,
        s.name,
        s.website,
        s.description,
        s.industry,
        s.headquarters,
        s.stage,
        s.stage_verified ? 1 : 0,
        s.careers_page,
        JSON.stringify(s.tech_stack),
        JSON.stringify(s.target_roles),
        s.data_source,
        s.last_verified_date,
      ]
    );

    for (const f of s.founders) {
      const founderId = crypto.randomUUID();
      db.run(
        `INSERT INTO founders (
          id, startup_id, name, designation, linkedin_url, bio,
          past_companies, education, focus_areas, is_verified, data_source, last_verified_date
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
        [
          founderId,
          startupId,
          f.name,
          f.designation,
          f.linkedin_url,
          f.bio,
          JSON.stringify(f.past_companies),
          f.education,
          JSON.stringify(f.focus_areas),
          s.data_source,
          s.last_verified_date,
        ]
      );

      db.run(
        `INSERT INTO founder_emails (
          id, founder_id, email, verification_status, source_url, last_checked_at
        ) VALUES (?, ?, ?, ?, ?, ?)`,
        [
          crypto.randomUUID(),
          founderId,
          f.public_email,
          f.email_status,
          f.email_source_url,
          s.last_verified_date,
        ]
      );
    }
  }
  persistDb(db);
}

async function loadWasmBinary(): Promise<ArrayBuffer | undefined> {
  const candidates = [
    path.join(process.cwd(), 'node_modules/sql.js/dist/sql-wasm.wasm'),
    path.join(process.cwd(), 'public/sql-wasm.wasm'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      const buf = fs.readFileSync(p);
      return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
    }
  }
  if (process.env.VERCEL_URL) {
    const res = await fetch(`https://${process.env.VERCEL_URL}/sql-wasm.wasm`);
    if (res.ok) return await res.arrayBuffer();
  }
  return undefined;
}

export async function getDb(): Promise<Database> {
  // If another route/worker updated DB_FILE on disk, reload it
  if (globalForDb.__fcDb && fs.existsSync(DB_FILE)) {
    const diskMtime = fs.statSync(DB_FILE).mtimeMs;
    if (globalForDb.__fcDbMtime && diskMtime > globalForDb.__fcDbMtime) {
      globalForDb.__fcDbInit = undefined;
      globalForDb.__fcDb = undefined;
    }
  }

  if (!globalForDb.__fcDbInit) {
    globalForDb.__fcDbInit = (async () => {
      const wasmBinary = await loadWasmBinary();
      const SQL = await initSqlJs(
        wasmBinary
          ? { wasmBinary }
          : { locateFile: (file) => `https://sql.js.org/dist/${file}` }
      );

      let db: Database;
      if (fs.existsSync(DB_FILE)) {
        const buffer = fs.readFileSync(DB_FILE);
        db = new SQL.Database(buffer);
        globalForDb.__fcDbMtime = fs.statSync(DB_FILE).mtimeMs;
      } else {
        db = new SQL.Database();
      }

      initSchema(db);
      seedStartupsIfEmpty(db);
      globalForDb.__fcDb = db;
      return db;
    })();
  }
  return globalForDb.__fcDbInit;
}

export async function queryAll<T = Record<string, unknown>>(
  sql: string,
  params: SqlValue[] = []
): Promise<T[]> {
  const db = await getDb();
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows: T[] = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject() as T);
  }
  stmt.free();
  return rows;
}

export async function queryOne<T = Record<string, unknown>>(
  sql: string,
  params: SqlValue[] = []
): Promise<T | null> {
  const rows = await queryAll<T>(sql, params);
  return rows[0] ?? null;
}

export async function execute(sql: string, params: SqlValue[] = []): Promise<void> {
  const db = await getDb();
  db.run(sql, params);
  persistDb(db);
}

export function safeJsonParse<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string') return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
