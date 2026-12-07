# FounderConnect AI — Methodology Document

## 1. Approach

### Problem Understanding
Cold outreach to startup founders fails for two reasons: candidates either send generic mass-emails that get ignored, or they spend hours manually researching startups, identifying founders, and drafting bespoke messages. Studying the landing page and product video of Mapped (`mpped.com`) alongside tools like Backdoor AI showed a clear, focused workflow: turn a candidate's background into ranked targets, explain why each person is relevant, and draft a personalized cold email.

**FounderConnect AI** adapts this workflow for **software engineers, fresh graduates, and builders targeting Indian startups**. From the minimal brief, I prioritized an end-to-end working product over superficial polish:
1. **Candidate Onboarding & CV Parsing**: Upload a PDF resume or enter background details manually, inspect an editable preview, and save structured facts (never fabricating qualifications).
2. **Curated Indian Startup Directory**: A normalized database of 36 real Indian startups and 38 founders across AI, Developer Tools, SaaS, Fintech, and B2B Tech.
3. **Transparent Weighted Matching**: A deterministic, explainable scoring model (0–100) with 3 concrete reasons per founder.
4. **Grounded AI Email Generation**: Short (90–135 word) personalized cold emails generated via free open-source models (optional Groq free tier `openai/gpt-oss-20b` or local Ollama `llama3.2`) with a zero-key deterministic template fallback, plus explicit supporting evidence.
5. **Safe Test Sending & Outreach Tracking**: Nodemailer test sends restricted strictly to the user's own email address, paired with a full outreach status tracker (`Draft`, `Ready to Send`, `Test Sent`, `Sent (manually confirmed)`, `Replied`, `Follow-up Due`, `Archived`).

---

## 2. Data sourcing

### How the Indian Startup Database Was Sourced
I curated an initial dataset of **36 real Indian startups and 38 founders** in `src/data/seed-startups.ts` using publicly available company websites, careers pages, GitHub repositories, and public announcements.

### Selection Criteria
I chose startups I would genuinely want to work at as a founding/full-stack engineer, prioritizing:
- **AI & Applied ML**: Sarvam AI, Krutrim, Neysa, Soket AI Labs, Smallest.ai, Portkey, TrueFoundry, Uniphore, Mad Street Den, SquadStack, DevRev.
- **Developer Tools & Open-Source**: Composio, Appsmith, ToolJet, Hasura, Postman, BrowserStack, SigNoz, Requestly, TestSigma.
- **B2B SaaS & Fintech Infrastructure**: Razorpay, Setu, Juspay, Finbox, Cashfree Payments, Sprinto, Rocketlane, Chatwoot, Toplyne, Plum, Keka HR, Darwinbox, Wingify, Chargebee, Kissflow, HyperVerge.

### Data Integrity Rules
- Every record stores `data_source` and `last_verified_date`.
- Funding stages are marked `stage_verified: true` only when publicly confirmed; otherwise they are labeled unverified.
- No founder names, funding rounds, or email addresses were invented.
- An admin interface and CSV bulk importer (`/settings`) allow adding and verifying new startups without code changes.

---

## 3. Email-finding method

### Current Implementation vs. Proposed Pipeline
In the current assignment build, founder emails are **not** scraped or guessed—`founder_emails.verification_status` is set to `not_listed` unless a public email is explicitly listed on the company's website. This avoids fabricating contact details or violating site terms of service.

### How Founder Email Discovery & Verification Would Work in Production
To discover and verify 1,000 founder emails legally and accurately at scale:
1. **Public First-Party Sources (Free)**: Check company `/about`, `/team`, `/contact`, GitHub commit author emails (for open-source founders), and WHOIS/press releases.
2. **Domain Pattern Generation**: Using the founder's verified name and company domain (e.g., `first@company.com`, `first.last@company.com`, `f@company.com`).
3. **DNS & SMTP Verification Pipeline**:
   - **MX Record Lookup** (free via DNS): Confirm the domain accepts email and identify the provider (Google Workspace, Zoho, Microsoft 365).
   - **SMTP Handshake (`RCPT TO`)**: Connect to port 25 from a clean IP without sending an email to check mailbox existence, while detecting **catch-all domains** (which accept all addresses and therefore cannot be verified via `RCPT TO` alone).
   - **API Fallback for Catch-Alls / High-Confidence Enrichment**: Use a verification/enrichment API (e.g., Hunter.io, Apollo, MillionVerifier, or NeverBounce) only when MX/SMTP is inconclusive.

### Estimated Cost per 1,000 Founders
- **DIY Open-Source Pipeline (DNS MX + SMTP `RCPT TO` + GitHub/Website checks)**: **\$0 – \$5 per 1,000 founders** (only a \$5/mo VPS with clean port-25 egress; catches ~55–65% of non-catch-all domains).
- **Hybrid Pipeline (DIY SMTP + Paid Verification for Catch-Alls via MillionVerifier/ZeroBounce)**: **\$4 – \$10 per 1,000 founders** for verification, or **\$35 – \$50 per 1,000 founders** if using paid enrichment APIs (e.g., Apollo/Hunter) for missing contacts.

---

## 4. Matching and personalisation

### Transparent Weighted Matching Algorithm
Each founder is scored against the candidate's saved profile (`src/lib/matching.ts`) using six normalized sub-scores (0–100):
- **Skill Relevance (30%)**: Token overlap between candidate skills and the startup's tech stack + founder focus areas.
- **Industry Alignment (20%)**: Exact or interest-level match with the startup's industry.
- **Role Alignment (20%)**: Overlap between candidate's preferred roles and the startup's target roles.
- **Experience Relevance (15%)**: Alignment between candidate's years of experience/projects and startup stage.
- **Location / Remote Preference (10%)**: Match against startup headquarters or remote openness.
- **Startup Stage Preference (5%)**: Alignment with verified funding stage.

Every result displays the exact sub-scores and **3 specific, truthful reasons** generated from the overlapping fields. The UI explicitly states that the score measures profile alignment, not hiring probability.

### Grounded Email Personalization (Anti-Hallucination Design)
`src/lib/email-generator.ts` supports local open-source LLMs via **Ollama** (`llama3.2` or `mistral`) with a **deterministic grounded template fallback**:
- **Strict Fact Injection**: Only verified database fields (candidate's saved skills, projects, education, past companies; founder's bio, focus areas, startup description, tech stack) are passed into the prompt.
- **Explicit Negative Constraints**: The prompt forbids generic openers, fabricated mutual connections, and false claims about using the startup's product.
- **Evidence Audit Trail**: Every generated draft outputs a `personalization_explanation` and an `evidence[]` array citing the exact matching facts used, so the candidate can verify every claim before sending.

---

## 5. Tools and AI used

- **AI Coding Assistant**: Used during development to scaffold Next.js routes, TypeScript interfaces, SQL schemas, and UI components.
- **Open-Source LLM Runtime**: **Ollama** (`OLLAMA_BASE_URL`, default `llama3.2`) for local, zero-cost cold email generation.
- **Deterministic NLP Fallback**: Built-in TypeScript skill-matching and structured template generator when Ollama is unavailable.
- **PDF Resume Parsing**: Python `scripts/parse_resume.py` using **PyMuPDF (`fitz`)** / **`pdftotext`**, with a Node `pdf-parse` fallback.
- **Email Testing**: **Nodemailer** configured for SMTP, **Ethereal Email** free test accounts, or local RFC-2822 MIME preview.

---

## 6. Tech stack and architecture

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Lucide React, and custom shadcn/ui-style primitives.
- **Backend**: Next.js API Route Handlers with `zod` input validation and HMAC-signed HTTP-only session cookies (`crypto.scryptSync` + `crypto.timingSafeEqual`).
- **Database**:
  - **Production / Cloud Schema**: Normalized 11-table PostgreSQL schema with foreign keys, indexes, and Supabase Row Level Security (`supabase/migrations/001_initial_schema.sql`).
  - **Zero-Config Local Runtime**: `sql.js` (WASM SQLite persisted to `data/founderconnect.sqlite`) mirroring the exact 11-table schema so the app runs end-to-end immediately with zero external setup.

---

## 7. Costs

### Current Assignment Cost: **\$0 / month**
- Hosting: Vercel Hobby (free tier) or local Node.js.
- Database: Local SQLite (`sql.js`) or Supabase Free Tier (500 MB PostgreSQL).
- AI Inference: Local Ollama or deterministic fallback (\$0).
- Resume Parsing: Local PyMuPDF / `pdftotext` (\$0).
- Test Email: Ethereal / local MIME preview or free Gmail/Brevo SMTP (\$0).

### Estimated Cost at Scale (e.g., 10,000 Monthly Active Candidates)
- **Hosting (Vercel Pro / Railway / Fly.io)**: ~\$20–\$50/month.
- **Database (Supabase Pro)**: \$25/month.
- **AI Inference (Self-hosted vLLM/Ollama on GPU or Groq/Together free/low-cost tier for Llama 3.2 8B)**: ~\$15–\$40/month for ~200k short emails.
- **Email Verification & Enrichment**: ~\$4–\$10 per 1,000 new founders added.
- **Total at 10k MAU**: ~**\$75–\$130/month** (<\$0.015 per active user).

---

## 8. Limitations and trade-offs

1. **No Automated Live Email Delivery to Founders**: By design (and per assignment safety rules), test sends only go to the user's own email address. Real outreach requires copying or connecting a user's own Gmail/Outlook OAuth integration.
2. **Static Seed Dataset (35 Startups)**: While an admin form and CSV importer are included, there is no automated background crawler yet to keep funding stages or hiring status continuously updated.
3. **Rule-Based CV Section Extraction**: Resume parsing uses deterministic regex and keyword dictionaries rather than an LLM extractor when Ollama is offline, which works reliably on standard tech resumes but can miss non-standard layouts.
4. **Local SQLite Default**: `sql.js` runs in-process for zero-config local execution; for multi-instance serverless deployment on Vercel, connecting the provided Supabase PostgreSQL schema is required for shared persistence.

---

## 9. Beyond the product (brownie points)

If I were the founder or product owner taking FounderConnect AI beyond the reference workflow (Mapped / Backdoor AI):
1. **Hiring Intent & Signal Engine**: Monitor startup `/careers` pages, YC "Work at a Startup", LinkedIn job posts, and GitHub commit velocity to surface founders who *actually* just raised or opened a role in the last 14 days—turning cold outreach into warm, timely outreach.
2. **GitHub & Portfolio Proof Matching**: Instead of matching only on resume keywords, ingest a candidate's public GitHub repos and match them against a startup's actual open-source repos or tech stack (e.g., *"You contributed to an OpenTelemetry exporter in Go → SigNoz"*).
3. **Outreach Quality & Spam-Risk Scoring**: Score drafts before sending for word count, specificity, and generic-phrase density, and suggest concrete edits.
4. **Candidate Relationship Management (CRM) & Follow-Up Copilot**: Automated 4-day and 10-day follow-up reminders with context-aware bump drafts, plus Gmail/Outlook OAuth thread tracking so replies automatically update status.
5. **Defensibility**: Anyone can wrap an LLM to write cold emails. Defensibility comes from **(a) verified, continuously refreshed founder & hiring-signal data** and **(b) outcome feedback loops** (learning which message angles and candidate-founder pairs actually get replies).
