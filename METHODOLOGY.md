# FounderConnect AI — Methodology Document

**Live Application:** https://cold-emailing-tool-nine.vercel.app  
**GitHub Repository:** https://github.com/fardeen-codes/cold-emailing-tool  

---

## 1. Approach

### The Problem
Cold outreach to startup founders fails for two reasons: candidates either send generic mass-emails that get ignored, or they spend hours manually researching startups, identifying founders, and drafting bespoke messages. Studying the landing page and product video of Mapped (`mpped.com`) alongside tools like Backdoor AI highlighted a focused workflow: turn a candidate's background into ranked targets, explain why each person is relevant, and draft a personalized cold email.

### From Minimal Brief to Product
**FounderConnect AI** adapts this workflow for **software engineers, fresh graduates, and builders targeting Indian startups**. From the minimal brief, I prioritized shipping a complete, end-to-end functional product:

1. **Candidate Onboarding & CV Parsing**: Upload a PDF or text resume (or enter background manually), inspect extracted skills, education, projects, and experience in an editable preview, and save without ever fabricating qualifications.
2. **Curated Indian Startup Directory**: A normalized database of 36 real Indian startups and 38 founders across AI, Developer Tools, SaaS, Fintech, and B2B Tech.
3. **Transparent Weighted Matching**: An explainable scoring engine (0–100) with 3 specific, truthful reasons per founder.
4. **Grounded AI Email Generation**: Short (90–135 word) personalized cold emails generated via free open-source LLMs (Groq `openai/gpt-oss-20b` or local Ollama `llama3.2`) with a zero-key deterministic fallback, plus explicit supporting evidence.
5. **Safe Test Sending & Outreach Tracking**: Nodemailer test sends locked strictly to the user's own email address, paired with a full outreach status tracker (`Draft`, `Ready to Send`, `Test Sent`, `Sent (manually confirmed)`, `Replied`, `Follow-up Due`, `Archived`).

---

## 2. Data sourcing

### How the Indian Startup Database Was Sourced
I curated an initial dataset of **36 real Indian startups and 38 founders** (`src/data/seed-startups.ts`) using publicly available first-party sources: company websites, official `/careers` pages, GitHub repositories, and public announcements—respecting every site's terms of service without automated scraping.

### Selection Criteria
I chose engineering-led, product-first Indian startups where I would genuinely want to work as a founding or full-stack engineer:
- **AI & Applied ML**: Sarvam AI, Krutrim, Neysa, Soket AI Labs, Smallest.ai, Portkey, TrueFoundry, Uniphore, Mad Street Den, SquadStack, DevRev.
- **Developer Tools & Open-Source**: Composio, Appsmith, ToolJet, Hasura, Postman, BrowserStack, SigNoz, Requestly, TestSigma.
- **B2B SaaS & Fintech Infrastructure**: Razorpay, Setu, Juspay, Finbox, Cashfree Payments, Sprinto, Rocketlane, Chatwoot, Toplyne, Plum, Keka HR, Darwinbox, Wingify, Chargebee, Kissflow, HyperVerge.

### Data Integrity Rules
- Every startup and founder record stores `data_source` and `last_verified_date`.
- Funding stages are marked `stage_verified: true` only when publicly confirmed; otherwise they are labeled unverified.
- No founder names, funding rounds, or email addresses were invented.
- An admin interface and CSV bulk importer (`/settings`) allow adding and verifying new startups without code changes.

---

## 3. Email-finding method

### Current Implementation vs. Production Pipeline
In the current assignment build, founder emails are **not** scraped or guessed—`founder_emails.verification_status` is set to `not_listed` unless a public email is explicitly listed on the company's website. This avoids fabricating contact details or violating site terms.

### How Founder Email Discovery & Verification Would Work in Production
1. **Public First-Party Sources (Free)**: Check company `/about`, `/team`, `/contact` pages, press releases, and public GitHub commit author emails (especially effective for open-source developer-tool founders).
2. **Domain Pattern Generation**: Combine the founder's verified name and company domain to generate standard candidate patterns (`first@domain`, `first.last@domain`, `f@domain`).
3. **DNS & SMTP Verification Pipeline**:
   - **MX Record Lookup (Free via DNS)**: Confirm the domain accepts mail and identify the provider (Google Workspace, Zoho, Microsoft 365).
   - **SMTP Handshake (`RCPT TO`)**: Connect on port 25 without sending an email to verify mailbox existence, while probing a random non-existent address on the same domain to detect **catch-all domains** (which accept all addresses and cannot be verified via `RCPT TO` alone).
   - **API Fallback for Catch-Alls**: Route only catch-all or inconclusive domains to a verification API (e.g., MillionVerifier or ZeroBounce).

### Estimated Cost per 1,000 Founders
- **DIY Open-Source Pipeline (DNS MX + SMTP `RCPT TO` + GitHub/Website lookup)**: **\$0 – \$5 per 1,000 founders** (requires only a \$5/month VPS with clean port-25 egress; resolves ~55–65% of non-catch-all domains).
- **Hybrid Pipeline (DIY SMTP + Paid Verification API for Catch-Alls)**: **\$4 – \$10 per 1,000 founders** for verification, or **\$35 – \$50 per 1,000 founders** if using paid enrichment APIs (e.g., Apollo or Hunter) for missing contacts.

---

## 4. Matching and personalisation

### Transparent Weighted Matching Algorithm
Each founder is scored against the candidate's saved profile (`src/lib/matching.ts`) using six normalized sub-scores (0–100):
- **Skill Relevance (30%)**: Token overlap between candidate skills and the startup's tech stack + founder focus areas.
- **Industry Alignment (20%)**: Alignment with the startup's industry and founder focus areas.
- **Role Alignment (20%)**: Overlap between candidate's preferred roles and the startup's target roles.
- **Experience Relevance (15%)**: Alignment between candidate's years of experience/projects and startup stage.
- **Location / Remote Preference (10%)**: Match against startup headquarters or remote openness.
- **Startup Stage Preference (5%)**: Alignment with verified funding stage.

Every result displays the exact sub-scores and **3 specific, truthful reasons** generated from the overlapping fields. The UI explicitly notes that the score reflects profile alignment, not hiring probability.

### Grounded Email Personalization (Anti-Hallucination Design)
`src/lib/email-generator.ts` enforces strict factual grounding across all inference modes:
- **Strict Fact Injection**: Only verified database fields (candidate's saved skills, projects, education, past companies; founder's bio, focus areas, startup description, tech stack) are passed to the model.
- **Negative Constraints**: Prompts forbid generic openers, fabricated mutual connections, and false claims about using the startup's product.
- **Evidence Audit Trail**: Every generated draft outputs a `personalization_explanation` and an `evidence[]` array citing the exact matching facts used, so the candidate can verify every claim before sending.

---

## 5. Tools and AI used

- **Agentic AI Coding Assistant (Antigravity / Gemini)**: Used to architect the Next.js App Router codebase, design the normalized PostgreSQL/SQLite schemas, build API routes, refine the UI/UX with Framer Motion, and debug serverless deployment issues.
- **Free Open-Source LLM Inference**:
  - **Groq Free Tier** (`openai/gpt-oss-20b` with `openai/gpt-oss-120b` fallback) when `GROQ_API_KEY` is configured.
  - **Local Ollama** (`llama3.2`) when running locally.
  - **Deterministic Grounded Fallback**: Built-in TypeScript skill-matching and structured template engine so the application runs end-to-end with **zero API keys**.
- **PDF Resume Parsing**: Python `scripts/parse_resume.py` using **PyMuPDF (`fitz`)** / **`pdftotext`**, with a Node `pdf-parse` fallback.
- **Email Testing**: **Nodemailer** configured for SMTP, **Ethereal Email** free test accounts, or local RFC-2822 MIME preview.

---

## 6. Tech stack and architecture

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Lucide React, Framer Motion, and custom shadcn/ui-style primitives.
- **Backend**: Next.js API Route Handlers & Server Components with `zod` input validation and `scrypt` + HMAC-SHA256 HTTP-only session cookies (0ms in-memory cookie verification for authenticated requests).
- **Database (Dual-Mode Architecture)**:
  - **Production / Cloud**: **Supabase PostgreSQL** (`@supabase/supabase-js`) with 11 normalized tables, foreign keys, indexes, and Row Level Security (`supabase/migrations/001_initial_schema.sql`).
  - **Zero-Config Local Fallback**: `sql.js` (WASM SQLite persisted to `data/founderconnect.sqlite`) mirroring the exact schema so anyone can clone and run the app immediately with zero external setup.
- **Hosting**: Deployed live on **Vercel** (`https://cold-emailing-tool-nine.vercel.app`).

---

## 7. Costs

### Current Assignment Cost: **\$0 / month**
- **Hosting**: Vercel Hobby (free tier).
- **Database**: Supabase Free Tier (500 MB PostgreSQL) or local SQLite (`sql.js`).
- **AI Inference**: Groq free tier / local Ollama / deterministic fallback (\$0).
- **Resume Parsing**: Local PyMuPDF / `pdftotext` / `pdf-parse` (\$0).
- **Test Email**: Ethereal test accounts / local MIME preview (\$0).

### Estimated Cost at Scale (10,000 Monthly Active Candidates)
- **Hosting (Vercel Pro / Fly.io)**: ~\$20–\$50/month.
- **Database (Supabase Pro)**: \$25/month.
- **AI Inference (Self-hosted vLLM or Groq/Together for ~200k short emails)**: ~\$15–\$40/month.
- **Email Verification & Enrichment**: ~\$4–\$10 per 1,000 new founders added.
- **Total at 10k MAU**: ~**\$75–\$130/month** (<\$0.015 per active user).

---

## 8. Limitations and trade-offs

1. **No Automated Live Email Delivery to Founders**: By design (and per assignment safety rules), test sends only go to the signed-in user's own email address. Real outreach requires copying the draft or connecting a user's own Gmail/Outlook OAuth integration.
2. **Static Seed Dataset (36 Startups)**: While an admin form and CSV importer are included in `/settings`, there is no automated background crawler yet to keep funding stages or hiring status continuously updated.
3. **Rule-Based CV Section Extraction**: Resume parsing uses deterministic regex and keyword dictionaries rather than an LLM extractor, which works reliably on standard tech resumes but can miss non-standard layouts.
4. **Resilient Fallback Trade-off**: If Groq returns a transient error or rate limit, the generator silently falls back to Ollama or the deterministic engine so the user always gets a working draft, clearly labeled via the `Engine` badge.

---

## 9. Beyond the product (brownie points)

If I were the founder or product owner taking FounderConnect AI beyond the reference workflow (Mapped / Backdoor AI):

1. **Hiring Intent & Signal Engine**: Monitor startup `/careers` pages, YC "Work at a Startup", LinkedIn job posts, and GitHub commit velocity to surface founders who raised or opened a role in the last 14 days—turning cold outreach into warm, timely outreach.
2. **GitHub & Portfolio Proof Matching**: Instead of matching only on resume keywords, ingest a candidate's public GitHub repos and PRs and match them against a startup's open-source repos or tech stack (e.g., *"You contributed to an OpenTelemetry exporter in Go → SigNoz"*).
3. **Outreach Quality & Spam-Risk Scoring**: Score drafts before sending for word count, specificity, and generic-phrase density, and suggest concrete edits.
4. **Candidate Relationship Management (CRM) & Follow-Up Copilot**: Automated 4-day and 10-day follow-up reminders with context-aware bump drafts, plus Gmail/Outlook OAuth thread tracking so replies automatically update outreach status.
5. **Defensibility**: Anyone can wrap an LLM to write cold emails. Long-term defensibility comes from **(a) verified, continuously refreshed founder and hiring-signal data** and **(b) outcome feedback loops** that learn which candidate-founder angles actually earn replies.
