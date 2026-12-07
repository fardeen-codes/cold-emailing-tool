# FounderConnect AI

FounderConnect AI is a cold-outreach and founder discovery tool built for engineers, grads, and builders looking to work with startups in India. Instead of applying blindly on job portals, you upload your CV, see Indian startup founders ranked by how well their company and background match yours, generate a short email grounded in real overlap, send a test copy to your own inbox, and track every outreach thread in one place.

Live demo: https://cold-emailing-tool-nine.vercel.app
Methodology document: [METHODOLOGY.md](./METHODOLOGY.md)

## How the Workflow Works

1. **Create an account (`/login`)**: Sign up with email and password, or sign back in. Sessions use `scrypt` password hashing and HMAC-SHA256 HTTP-only cookies.
2. **Upload your CV and set preferences (`/profile`)**: Upload a PDF or text resume to extract skills, education, projects, and past companies into an editable preview. Add or edit preferred roles, industries, startup stages, and Indian cities (plus remote).
3. **Overview dashboard (`/dashboard`)**: View live counts from your database, top recommended founders, recently verified startups, and recent outreach activity.
4. **Discover ranked founders (`/discover`)**: Browse 36 Indian startups and 38 founders sorted by compatibility score (0 to 100). Filter by industry, stage, city, or keyword, expand the score math, bookmark leads, or dismiss irrelevant matches.
5. **Inspect a founder and draft an email (`/founders/[id]`)**: Read the founder's background, startup overview, tech stack, and email verification status. Click Generate Email to create a 90 to 135 word draft tied to your actual skills and projects, along with the exact evidence used.
6. **Send a test email and track status (`/outreach`, `/leads`, `/activity`)**: Edit the subject and body, send a test email to your own inbox, and update statuses (`Draft`, `Ready to Send`, `Test Sent`, `Sent (manually confirmed)`, `Replied`, `Follow-up Due`, `Archived`).

## Indian Startup Database

The initial seed dataset (`src/data/seed-startups.ts`) covers 36 Indian startups and 38 founders across AI, Developer Tools, SaaS, Fintech, and B2B Tech (including Sarvam AI, Composio, Portkey, TrueFoundry, Appsmith, ToolJet, Chatwoot, Hasura, Postman, Razorpay, Setu, Juspay, Sprinto, Rocketlane, BrowserStack, Krutrim, SigNoz, and others).

Data integrity rules:
- Records were compiled manually from public company websites, `/careers` pages, GitHub repositories, and public announcements.
- Every startup stores `data_source`, `last_verified_date`, and `stage_verified`.
- Founder emails are set to `not_listed` unless publicly published. No email addresses or funding stages are guessed or fabricated.
- You can add individual startups or bulk-import a CSV file from `/settings`.

## Matching Algorithm

Founders are scored from 0 to 100 in `src/lib/matching.ts` using six weighted factors:
- **Skills (30%)**: Overlap between your skills and the startup's tech stack and founder focus areas.
- **Industry (20%)**: Match against your preferred industries and interests.
- **Role (20%)**: Overlap between your preferred roles and the startup's target roles.
- **Experience (15%)**: Alignment between your years of experience/projects and the startup's stage.
- **Location / Remote (10%)**: Match against preferred Indian cities or remote openness.
- **Startup Stage (5%)**: Match against verified funding stage.

Every card explains the three strongest reasons a founder fits your profile. Scores measure alignment, not probability of getting hired.

## AI Email Generation and Safety

Email generation (`src/lib/email-generator.ts`) runs through a three-step fallback chain so it works both with and without API keys:
1. **Groq free tier (`openai/gpt-oss-20b`, fallback `openai/gpt-oss-120b`)**: Used when `GROQ_API_KEY` is configured.
2. **Local Ollama (`llama3.2`)**: Used when a local Ollama server is running at `OLLAMA_BASE_URL`.
3. **Deterministic grounded template engine**: Built-in fallback that uses only your saved skills, projects, and the startup's verified details.

Safety rules enforced in code:
- **No automated outbound emails to real founders**: `POST /api/emails/test-send` always sends to the logged-in user's own email address.
- **Human review first**: Drafts are never sent automatically; you edit, copy, or mark them as sent manually.

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Lucide React, Framer Motion
- **Backend**: Next.js API Route Handlers, Zod validation, `scrypt` + HMAC-SHA256 session cookies
- **Database**:
  - **Production**: Supabase PostgreSQL (`@supabase/supabase-js`) using the 11-table schema in `supabase/migrations/001_initial_schema.sql` with Row Level Security
  - **Local / Zero-Config**: `sql.js` (WASM SQLite persisted to `data/founderconnect.sqlite`)
- **Resume Parsing**: Python (`scripts/parse_resume.py` using PyMuPDF / `pdftotext`) with a Node `pdf-parse` fallback
- **Email Testing**: Nodemailer (configured SMTP, Ethereal free test accounts, or local RFC-2822 MIME preview)
- **Hosting**: Vercel

## Project Structure

```text
src/
  app/
    page.tsx                  Public marketing homepage
    login/page.tsx            Sign up and sign in
    dashboard/page.tsx        Overview metrics and top matches
    profile/page.tsx          Tabbed profile editor and CV upload
    discover/page.tsx         Ranked founder discovery and filters
    founders/[id]/page.tsx    Founder profile and AI email composer
    leads/page.tsx            Saved leads and notes
    outreach/page.tsx         Outreach status tracker
    activity/page.tsx         Chronological activity log
    settings/page.tsx         Runtime status, startup form, CSV import
    api/                      Route handlers for auth, profile, founders, emails
  components/
    app-shell.tsx             Collapsible sidebar, search bar, notifications
    landing/                  Navbar, hero demo, product showcase, footer
    ui/                       Button, badge, card, input, textarea, motion helpers
  data/
    seed-startups.ts          36 Indian startups and 38 founders
  lib/
    auth.ts                   Password hashing and HMAC session handling
    db.ts                     Local SQLite (sql.js) persistence layer
    supabase-admin.ts         Supabase client and auto-seeding helper
    matching.ts               Weighted compatibility scoring engine
    email-generator.ts        Groq, Ollama, and deterministic email generator
    mailer.ts                 Nodemailer test-email transport
    resume-parser.ts          PDF/text extraction and field parser
scripts/
  parse_resume.py             PyMuPDF / pdftotext CLI helper
supabase/
  migrations/001_initial_schema.sql
```

## Running Locally

The app works out of the box with zero API keys using local SQLite and the deterministic email engine.

1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/fardeen-codes/cold-emailing-tool.git
   cd cold-emailing-tool
   npm install
   ```

2. (Optional) Create `.env.local` from the example file:
   ```bash
   cp .env.example .env.local
   ```
   Never commit `.env.local` or put real API keys in `.env.example`.

3. (Optional) Install Python PyMuPDF for PDF parsing (falls back to `pdftotext` or `pdf-parse` if skipped):
   ```bash
   pip install -r requirements.txt
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```
   Open http://localhost:3000 in your browser.

## Environment Variables (All Optional)

| Variable | Purpose | Default / Fallback |
| --- | --- | --- |
| `AUTH_SECRET` | Secret used to sign `fc_session` cookies | Dev fallback string |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project base URL | Local SQLite (`sql.js`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase publishable/anon key | Local SQLite (`sql.js`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase server secret key | Local SQLite (`sql.js`) |
| `GROQ_API_KEY` | Free-tier Groq API key | Ollama / deterministic fallback |
| `GROQ_MODEL` | Groq model ID | `openai/gpt-oss-20b` |
| `OLLAMA_BASE_URL` | Local Ollama endpoint | `http://localhost:11434` |
| `OLLAMA_MODEL` | Local Ollama model name | `llama3.2` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | SMTP credentials for test emails | Ethereal / MIME preview |

## Deploying to Vercel with Supabase

1. Create a free project on Supabase and run `supabase/migrations/001_initial_schema.sql` in the SQL Editor.
2. Import the GitHub repository in Vercel.
3. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `AUTH_SECRET`, and (optionally) `GROQ_API_KEY` in Vercel Environment Variables.
4. Deploy. On first request, the app automatically seeds the 36 Indian startups and 38 founders into Supabase.
