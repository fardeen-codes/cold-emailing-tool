# FounderConnect AI

An AI-powered Indian startup founder discovery and personalized cold-outreach platform, built with Next.js 14 (App Router), TypeScript, Tailwind CSS, local SQLite (`sql.js`) + Supabase PostgreSQL schema, PyMuPDF/`pdftotext` resume parsing, Ollama open-source LLM inference (with deterministic fallback), and Nodemailer test-email delivery.

## Core Workflow

`Sign Up / Login` → `Upload CV & Edit Profile` → `Discover Ranked Indian Startups & Founders` → `Inspect Founder Profile & Score Math` → `Generate & Edit Grounded Cold Email` → `Send Test Email to Yourself` → `Track Outreach Status`

## Features

- **Candidate Onboarding & CV Parsing (`/profile`)**: Upload a PDF/TXT resume (parsed locally via Python `scripts/parse_resume.py` using PyMuPDF / `pdftotext` or Node `pdf-parse`), review the extracted preview, and save skills, projects, experience, and preferences.
- **Curated Indian Startup Database**: 35 real Indian startups and 37 founders across AI, Developer Tools, SaaS, Fintech, and B2B Tech (`src/data/seed-startups.ts`), with source attribution, verification dates, and an Admin/CSV Importer in `/settings`.
- **Transparent Weighted Matching (`/discover`)**: Ranks founders 0–100 using Skills (30%), Industry (20%), Role (20%), Experience (15%), Location/Remote (10%), and Stage (5%), with 3 specific reasons per founder.
- **Founder Profile & AI Email Generator (`/founders/[id]`)**: Generates 80–130 word personalized cold emails using Ollama (`OLLAMA_BASE_URL`) or a deterministic grounded fallback, complete with personalization explanation and evidence citations.
- **Safe Test Sending & Outreach Tracker (`/outreach`, `/leads`, `/activity`)**: Test emails are locked to the signed-in user's own email address via Nodemailer (SMTP, Ethereal, or RFC-2822 MIME preview).

## Quick Start (Zero Paid APIs)

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment** (optional—runs out-of-the-box with local SQLite and deterministic fallback):
   ```bash
   cp .env.example .env.local
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Optional Integrations

- **Local Open-Source AI (Ollama)**:
  Install Ollama and pull a model (e.g. `ollama pull llama3.2`). Set `OLLAMA_BASE_URL=http://localhost:11434` and `OLLAMA_MODEL=llama3.2` in `.env.local`.
- **PyMuPDF Resume Parsing**:
  ```bash
  pip install -r requirements.txt
  ```
  (Falls back automatically to `pdftotext` or `pdf-parse` if `fitz` is not installed.)
- **Supabase PostgreSQL**:
  Run `supabase/migrations/001_initial_schema.sql` in your Supabase SQL Editor and set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.
- **SMTP Test Emails**:
  Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, and `SMTP_PASS` in `.env.local`. If unset, Nodemailer uses Ethereal test accounts or generates a local MIME preview.

## Documentation

See [METHODOLOGY.md](./METHODOLOGY.md) for the full methodology document (Approach, Data Sourcing, Email-Finding & Cost per 1,000 Founders, Matching & Personalization, Stack, Costs, Limitations, and Beyond the Product).
