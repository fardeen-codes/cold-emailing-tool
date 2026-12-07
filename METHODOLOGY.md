# FounderConnect AI — Methodology

Live app: https://cold-emailing-tool-nine.vercel.app
GitHub: https://github.com/fardeen-codes/cold-emailing-tool

## 1. Approach

Job portals bury good candidates under hundreds of generic applications, while cold-emailing founders takes hours of manual research. Looking at Mapped's landing page and product video alongside tools like Backdoor AI, the core loop is straightforward: take a candidate's background, rank the right people to contact, explain why they match, and draft a short personal email.

I built FounderConnect AI around that exact loop for engineers and grads targeting startups in India. Instead of adding bloated features, I focused on getting the full flow working end to end: CV upload and editable profile extraction, a curated Indian startup pool, transparent weighted ranking, fact-grounded email generation, safe test sending (restricted to the user's own inbox), and a simple outreach tracker.

## 2. Data sourcing

I put together 36 Indian startups and 38 founders in `src/data/seed-startups.ts`. Every entry was collected manually from public company websites, `/careers` pages, GitHub repos, and public announcements—no automated scraping against site rules.

I picked startups I would genuinely want to work at as a founding or full-stack engineer: applied AI teams (Sarvam AI, Krutrim, Portkey, TrueFoundry, Soket AI, Smallest.ai), open-source dev tools (Composio, Appsmith, ToolJet, Hasura, Postman, SigNoz, Requestly), and B2B SaaS or fintech infrastructure (Razorpay, Setu, Juspay, Sprinto, Rocketlane, Chatwoot). Each record tracks its `data_source`, `last_verified_date`, and whether the funding stage is publicly verified. I did not invent any founder names, rounds, or email addresses. There is also a CSV importer and manual form under `/settings` to add more startups.

## 3. Email-finding method

In this assignment build, founder emails are left as `not_listed` unless publicly published, so nothing is guessed or fabricated.

In production, I would find and verify 1,000 founder emails in three steps:
1. Check public first-party sources first (`/about`, `/team`, `/contact` pages, press releases, and GitHub commit author emails for open-source founders).
2. Generate common domain patterns (`first@domain`, `first.last@domain`, `f@domain`) using the founder's name and company domain.
3. Verify via DNS MX lookup (free) followed by an SMTP `RCPT TO` check on port 25, while testing a random fake address on the same domain to catch catch-all servers. Any catch-all or inconclusive domains would go to a verification API like MillionVerifier or ZeroBounce.

Cost per 1,000 founders: roughly **$0–$5** using a DIY MX + SMTP pipeline on a $5/month VPS (resolves ~55–65% of non-catch-all domains), or **$4–$10** when routing catch-alls through a paid verification API ($35–$50 if buying missing contacts from enrichment APIs).

## 4. Matching and personalisation

Founders are ranked 0–100 (`src/lib/matching.ts`) using six weighted signals: skills (30%), industry (20%), target role (20%), experience vs. stage (15%), city/remote fit (10%), and verified stage (5%). Every result shows the exact breakdown and three plain-English reasons based on overlapping fields. The UI makes clear this measures profile alignment, not odds of getting hired.

To stop the LLM from hallucinating mutual connections or fake product usage (`src/lib/email-generator.ts`), the prompt only receives verified fields from the user's saved profile and the startup record. Every draft also returns an `evidence` list showing the exact facts used, and users edit and approve every email before sending a test to themselves.

## 5. Tools and AI used

I used Antigravity (Gemini) as my coding assistant to scaffold the Next.js routes, write the PostgreSQL/SQLite schemas, build the UI, and debug Vercel deployment issues.

For runtime AI, the app uses Groq's free tier (`openai/gpt-oss-20b` with `openai/gpt-oss-120b` fallback) when a `GROQ_API_KEY` is provided, local Ollama (`llama3.2`) when running locally, and a built-in deterministic template engine when no LLM key is configured. For CV parsing, it runs a Python script (`scripts/parse_resume.py` using PyMuPDF / `pdftotext`) with a Node `pdf-parse` fallback. Test emails run through Nodemailer (SMTP, Ethereal test accounts, or local MIME preview).

## 6. Tech stack and architecture

The app is built with Next.js 14 (App Router), TypeScript, Tailwind CSS, Lucide icons, and Framer Motion, deployed on Vercel. Auth uses `scrypt` password hashing and HMAC-SHA256 HTTP-only session cookies verified in memory (`0ms` per request).

For storage, it supports a dual setup: Supabase PostgreSQL (`@supabase/supabase-js`) with 11 normalized tables and RLS policies in production, and an automatic `sql.js` (WASM SQLite) fallback locally so anyone can clone and run the repo with zero setup.

## 7. Costs

Right now the entire stack runs for **$0/month** on Vercel Hobby, Supabase Free Tier, Groq free tier / deterministic fallback, local CV parsing, and Ethereal test emails.

At 10,000 monthly active candidates, estimated running cost would be **$75–$130/month** (~$20–$50 for hosting, $25 for Supabase Pro, $15–$40 for LLM inference across ~200k short drafts, plus ~$4–$10 per 1,000 newly verified founders).

## 8. Limitations and trade-offs

- **No real outbound sending**: By design, test sends only go to the logged-in user's own email. Live outreach would need Gmail/Outlook OAuth.
- **Static seed pool**: The 36 startups don't auto-refresh yet; adding more requires the CSV importer or admin form in `/settings`.
- **Rule-based CV parsing**: The parser uses keyword matching and section headers rather than an LLM, so unusual resume layouts can miss fields (which is why everything is editable before saving).
- **Silent LLM fallback**: If Groq errors or hits a rate limit, it falls back to Ollama or the deterministic engine so the flow never breaks, flagged by the `Engine` badge.

## 9. Beyond the product (brownie points)

If I were building this into a real product beyond the reference workflow:

1. **Hiring intent signals**: Watch `/careers` pages, YC job boards, and GitHub commit activity to highlight founders who just raised or opened a role in the last two weeks—turning cold emails into timely ones.
2. **GitHub proof matching**: Match candidates using their actual public repos and PRs against a startup's stack (for example, pointing out a candidate's Go OpenTelemetry work when reaching out to SigNoz).
3. **Follow-up copilot & Gmail sync**: Score drafts for specificity before sending, schedule 4-day follow-up nudges, and auto-update outreach status when a founder replies.
4. **Where the moat is**: Anyone can wrap an LLM around a prompt. The real defensibility is fresh, verified startup/hiring data combined with reply-rate feedback loops showing which angles actually get responses.
