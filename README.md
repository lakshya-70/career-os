# Career OS — AI-Powered Career Development Platform

> Turn a target role into a week-by-week plan: AI skill-gap analysis, a personalised roadmap, levelled portfolio projects and persistent progress tracking.

![Next.js 14](https://img.shields.io/badge/Next.js-14-000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-3ECF8E?logo=supabase&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?logo=tailwindcss&logoColor=white)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000?logo=vercel&logoColor=white)

**Demo video:** [▶ Watch the walkthrough on Google Drive](https://drive.google.com/file/d/17XeiNwPcn4ejvDy7pDUkYYB02UarDRlN/view?usp=sharing)

**Live demo:** [careeros-five-sand.vercel.app](https://careeros-five-sand.vercel.app)

---

## Table of contents

1. [What it does](#what-it-does)
2. [Feature tour](#feature-tour)
3. [Tech stack](#tech-stack)
4. [Architecture](#architecture)
5. [Quick start (2 minutes)](#quick-start-2-minutes)
6. [Supabase setup](#supabase-setup)
7. [AI setup](#ai-setup)
8. [Environment variables](#environment-variables)
9. [Database schema](#database-schema)
10. [API routes](#api-routes)
11. [Project structure](#project-structure)
12. [Deploying to Vercel](#deploying-to-vercel)
13. [Demo script for judges](#demo-script-for-judges)
14. [AI tools & APIs used](#ai-tools--apis-used)
15. [Security notes](#security-notes)
16. [Troubleshooting](#troubleshooting)
17. [Roadmap / future work](#roadmap--future-work)

---

## What it does

Most learning platforms answer “what should I learn?”. Career OS answers the questions that
actually matter:

- **What is my gap?** — Your current skills are benchmarked against the target role and split into
  `must_learn`, `should_learn` and `can_learn`.
- **What do I do on Monday?** — A week-by-week roadmap sized to your available hours and timeline.
- **How do I prove it?** — Three portfolio projects (Beginner → Intermediate → Advanced) that
  target your specific gaps.
- **Am I making progress?** — Milestone check-offs persist to Supabase and update your readiness
  score and radar chart.

The UI is a dark navy/slate workspace with orange/gold accents, inspired by the UnsaidTalks
branding direction.

### Built to demo anywhere

| Mode | Behaviour |
| --- | --- |
| **Full mode** | Supabase Auth + Postgres, OpenAI or Gemini generation. |
| **Demo mode** | If Supabase keys are missing, accounts and plans are stored in `localStorage` so every screen is still clickable. |
| **Planner fallback** | If no AI key is set (or the provider errors / returns invalid JSON), a deterministic role-aware planner generates the analysis, roadmap and projects. The UI labels which engine produced each artifact. |

---

## Feature tour

| Route | What you get |
| --- | --- |
| `/` | Marketing landing page with an interactive-looking product preview. |
| `/signup`, `/login` | Email/password auth, optional Google OAuth, email-confirmation handling, demo mode notice. |
| `/onboarding` | 4-step wizard: education, skill multi-select (with custom skills), interests, target role, hours/week, timeline. Animated generation screen. |
| `/dashboard` | Readiness ring, stat cards, “where I stand vs what I need” radar + bars, next milestones, project preview. |
| `/dashboard/roadmap` | Full timeline with checkable milestones, deliverables, progress bar, reset + regenerate. |
| `/dashboard/skills` | Radar, coverage bars, blind-spot summary, existing skills, and the three learning tiers. |
| `/dashboard/projects` | Three levelled project cards with tech stack, hiring outcomes and estimated hours. |
| `/dashboard/profile` | Editable profile, account info, plan sources, sign out, regenerate plan. |

Extra details:

- **Strict JSON AI contract** — every AI response is validated with Zod before it touches the UI.
- **Source transparency** — badges show whether each artifact came from OpenAI, Gemini or the
  built-in planner.
- **Optimistic progress updates** — checkbox state updates instantly and rolls back on write failure.
- **Mobile navigation** — slide-over sidebar, responsive layouts down to 360px.
- **Accessible primitives** — Radix-based dialog, select, checkbox, progress and labels.

---

## Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | **Next.js 14.2 (App Router)** | Server route handlers for AI keys, static landing pages, Vercel-native. |
| Language | **TypeScript (strict)** | Typed AI contracts and data layer. |
| UI | **React 18 + Tailwind CSS 3.4 + shadcn/ui patterns** | Fast, consistent dark design system with Radix primitives. |
| Icons | **lucide-react** | Clean, consistent iconography. |
| Auth | **Supabase Auth** | Email/password + Google OAuth with almost no backend code. |
| Database | **Supabase Postgres + RLS** | Multi-tenant safety at the database layer. |
| AI | **OpenAI Chat Completions** or **Google Gemini** | Provider-agnostic server route; strict JSON mode. |
| Validation | **Zod** | Runtime validation of user input and AI output. |
| Hosting | **Vercel** | Zero-config Next.js deployment. |

No chart library: the radar and readiness ring are hand-built SVG, so the bundle stays small.

---

## Architecture

```text
┌──────────────────────────────────────────────────────────────────┐
│ Browser (React client components)                                │
│  • AuthProvider (Supabase session or local demo session)         │
│  • WorkspaceProvider (profile, analysis, roadmap, projects,      │
│    progress)                                                     │
│  • Dashboard shell, onboarding wizard, SVG visualisations        │
└───────────────┬───────────────────────────────┬──────────────────┘
                │ supabase-js (anon key)        │ fetch POST /api/*
                ▼                               ▼
┌───────────────────────────────┐   ┌──────────────────────────────┐
│ Supabase                      │   │ Next.js route handlers       │
│  • Auth (email + Google)      │   │  /api/analyze-skills         │
│  • Postgres + Row Level       │   │  /api/generate-roadmap       │
│    Security on every table    │   │  /api/recommend-projects     │
└───────────────────────────────┘   └───────────┬──────────────────┘
                                                │ server-only keys
                                    ┌───────────▼───────────┐
                                    │ OpenAI or Gemini      │
                                    │  → Zod validation     │
                                    │  → fallback planner   │
                                    └───────────────────────┘
```

**Key principle:** AI API keys never leave the server. The browser only ever sees the anon key,
which is safe because RLS restricts every row to `auth.uid() = user_id`.

---

## Quick start (2 minutes)

### Option A — Demo mode (no accounts needed)

```bash
npm install
npm run dev
```

Open <http://localhost:3000>, click **Get started**, and use any email + password (6+ characters).
Data is stored in your browser. AI output uses the built-in planner until keys are configured.

### Option B — Full mode

```bash
npm install
cp .env.example .env.local        # Windows: Copy-Item .env.example .env.local
```

Fill in the Supabase values, run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL
editor, add an OpenAI or Gemini key, then:

```bash
npm run dev
```

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server on port 3000. |
| `npm run build` | Production build (also type-checks and lints). |
| `npm start` | Serve the production build. |
| `npm run lint` | ESLint via `next lint`. |
| `npm run typecheck` | `tsc --noEmit`. |

**Requirements:** Node.js **18.18+** (tested on Node 22), npm 9+.

---

## Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New query**, paste the entire contents of
   [`supabase/schema.sql`](supabase/schema.sql), and run it.
   This creates the tables, indexes, triggers and RLS policies.
3. Copy **Project Settings → API → Project URL** into `NEXT_PUBLIC_SUPABASE_URL` and the
   **anon public** key into `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. **Authentication → Providers → Email** is enabled by default. For instant sign-in during a
   demo, turn **Confirm email** off. If you keep it on, users will see a “check your inbox” screen.
5. **Optional Google OAuth:**
   - Create an OAuth client in Google Cloud Console.
   - Add the Supabase callback URL (`https://<project-ref>.supabase.co/auth/v1/callback`) as an
     authorised redirect URI.
   - Paste the client ID/secret into **Supabase → Authentication → Providers → Google**.
6. **Authentication → URL Configuration** — set **Site URL** to your deployed origin and add these
   **Redirect URLs**:
   - `http://localhost:3000/dashboard`
   - `https://your-app.vercel.app/dashboard`

   The app uses PKCE, so the browser exchanges the OAuth code on `/dashboard` automatically.

The schema also installs a trigger that creates a `profiles` row on sign-up, so onboarding has a row
to update immediately.

---

## AI setup

Set **one** of the following in `.env.local`:

```env
# OpenAI
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini

# OR Google Gemini
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-3.5-flash
```

- OpenAI requests use `response_format: { type: "json_object" }`.
- Gemini requests use `responseMimeType: "application/json"`.
- Both prompts demand a strict JSON shape and explicitly treat candidate input as untrusted data.
- Responses are parsed, validated with Zod, then normalised (stable milestone IDs, defaults, etc.).
- Any failure (missing key, timeout, malformed JSON, schema mismatch) silently degrades to the
  deterministic planner so the demo never breaks. The reason is logged server-side only.
- Model names are configurable; you can swap in `gpt-4o`, `gpt-4.1-mini`, `gemini-3.5-flash`, etc.

### Gemini model fallback

A free-tier Gemini key allows roughly **20 requests per day, per model**. One plan generation uses
three requests, so a single exhausted model would otherwise break a demo.

`src/lib/ai/provider.ts` therefore tries `GEMINI_MODEL` first and then falls back through
`gemini-3.5-flash-lite` → `gemini-3.1-flash-lite` → `gemini-flash-lite-latest`. Each model has its
own daily quota, and the model that last answered is remembered per route so an exhausted model is
not retried on every request. Requests time out at 55s (inside the routes' 60s `maxDuration`), with
one fast retry on `503` overloads.

If you see `[ai:gemini] <model> unavailable (429), trying next model` in the terminal, that is
expected quota rotation, not an error. Enable billing in Google AI Studio for higher limits.

> **Cost control:** AI routes are stateless and rate-limited to 40 requests per IP per 10 minutes
> per server instance. For production, swap the in-memory limiter in
> `src/lib/api/guard.ts` for Upstash Redis.

---

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | For full mode | Supabase project URL. Missing → demo mode. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | For full mode | Public anon key (safe with RLS). |
| `OPENAI_API_KEY` | One AI provider | Enables OpenAI generation. |
| `OPENAI_MODEL` | No | Defaults to `gpt-4o-mini`. |
| `OPENAI_BASE_URL` | No | Proxy/gateway base URL, defaults to `https://api.openai.com/v1`. |
| `GEMINI_API_KEY` | One AI provider | Enables Gemini generation if OpenAI is absent. |
| `GEMINI_MODEL` | No | Defaults to `gemini-3.5-flash`. |
| `ALLOWED_ORIGINS` | No | Reserved for deployment-specific origin allow-listing. |

`.env.local` is git-ignored. Only `.env.example` is committed.

---

## Database schema

Defined in [`supabase/schema.sql`](supabase/schema.sql). Every table has RLS enabled and policies
that restrict access to the authenticated owner.

```text
profiles
  id (uuid, PK → auth.users)
  email, full_name, education
  current_skills (jsonb), interests (jsonb)
  target_role, weekly_hours, timeline_weeks
  onboarding_complete, created_at, updated_at

skill_analyses                    -- history kept; newest row is active
  id, user_id, target_role
  existing_skills, must_learn, should_learn, can_learn (jsonb)
  identified_gap, source, created_at

roadmaps
  id, user_id, target_role, timeline_weeks, weekly_hours
  summary, milestones (jsonb), source, created_at

project_plans
  id, user_id, target_role, items (jsonb), source, created_at

progress
  id, user_id, roadmap_id (FK → roadmaps)
  milestone_id, completed, completed_at, created_at, updated_at
  UNIQUE (user_id, roadmap_id, milestone_id)
```

Milestones are stored as JSON inside `roadmaps` because the plan is generated as a unit and read as
a unit. Completion state lives in a normalised `progress` table so check-offs are cheap,
idempotent (`upsert`) and queryable.

---

## API routes

All routes are `POST`, server-only, `no-store`, and return `{ ..., source }` where `source` is
`"openai" | "gemini" | "fallback"`.

| Route | Input | Output |
| --- | --- | --- |
| `/api/analyze-skills` | `{ full_name, education, current_skills[], interests[], target_role, weekly_hours, timeline_weeks }` | `{ analysis: { existing_skills[], must_learn[], should_learn[], can_learn[], identified_gap }, source }` |
| `/api/generate-roadmap` | Same as above **+ `analysis`** | `{ roadmap: { summary, target_role, timeline_weeks, weekly_hours, milestones: [{ id, timeline, learning_focus, suggested_activity, skills[], deliverable }] }, source }` |
| `/api/recommend-projects` | Same as above **+ `analysis`** | `{ projects: [{ title, level, description, tech_stack[], outcomes[], estimated_hours }], source }` |

Example:

```bash
curl -X POST http://localhost:3000/api/analyze-skills \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "Aarav Sharma",
    "education": "Bachelor's — in progress",
    "current_skills": ["HTML", "CSS", "JavaScript"],
    "interests": ["Building products", "AI & Machine Learning"],
    "target_role": "Frontend Developer",
    "weekly_hours": 10,
    "timeline_weeks": 12
  }'
```

Invalid input returns `400` with a readable message. Rate limiting returns `429` with `Retry-After`.

---

## Project structure

```text
career-os/
├─ src/
│  ├─ app/
│  │  ├─ (auth)/login, signup, layout        # Split-screen auth pages
│  │  ├─ api/
│  │  │  ├─ analyze-skills/route.ts
│  │  │  ├─ generate-roadmap/route.ts
│  │  │  └─ recommend-projects/route.ts
│  │  ├─ dashboard/
│  │  │  ├─ layout.tsx                       # WorkspaceProvider + shell
│  │  │  ├─ page.tsx                         # Overview
│  │  │  ├─ roadmap/page.tsx
│  │  │  ├─ skills/page.tsx
│  │  │  ├─ projects/page.tsx
│  │  │  └─ profile/page.tsx
│  │  ├─ onboarding/page.tsx
│  │  ├─ layout.tsx, globals.css, page.tsx   # Landing
│  │  ├─ error.tsx, not-found.tsx
│  ├─ components/
│  │  ├─ auth/                               # Provider + form
│  │  ├─ dashboard/                          # Shell, views, radar, milestones
│  │  ├─ landing/
│  │  ├─ onboarding/
│  │  ├─ brand/
│  │  └─ ui/                                 # shadcn-style primitives
│  ├─ lib/
│  │  ├─ ai/                                 # schemas, prompts, provider, fallback, run
│  │  ├─ api/guard.ts                        # Rate limiting + error helpers
│  │  ├─ client/generate-plan.ts             # Orchestration + persistence
│  │  ├─ data/store.ts                       # Supabase / localStorage repository
│  │  ├─ supabase/client.ts
│  │  ├─ insights.ts                         # Readiness + coverage maths
│  │  ├─ skill-catalog.ts                    # 12 role families + aliases
│  │  ├─ constants.ts, types.ts, utils.ts
├─ supabase/schema.sql
├─ .env.example
├─ tailwind.config.ts
└─ package.json
```

---

## Deploying to Vercel

1. Push the repo to GitHub (`.env.local` is ignored).
2. In Vercel: **Add New → Project → Import** the repo.
3. Framework preset: **Next.js** (auto-detected). Build: `npm run build`. Output: `.next`.
4. Add environment variables (Production + Preview):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `OPENAI_API_KEY` **or** `GEMINI_API_KEY`
   - optional model overrides
5. Deploy.
6. In Supabase → **Authentication → URL Configuration**, add
   `https://<your-app>.vercel.app/dashboard` to the redirect allow list and update the Site URL.
7. If you use Google OAuth, the Google Cloud redirect URI stays the Supabase callback URL — no
   change needed.

The AI routes set `maxDuration = 60`, which fits Vercel’s Hobby limits. No other Vercel-specific
configuration is required.

---

## Demo script for judges

1. **Landing** — show the product preview and the “built for your target role” positioning.
2. **Sign up** — email + password (demo mode: any credentials work). Point out the demo-mode banner.
3. **Onboarding** — name, education, pick skills like `HTML`, `CSS`, `JavaScript`, interests
   `Building products`, target role **Frontend Developer**, 10 hrs/week, 12 weeks.
4. **Generation** — the staged checklist shows profile → analysis → roadmap & projects → save.
5. **Dashboard** — readiness ring, radar, coverage bars, “Next up” milestones, project preview.
6. **Roadmap** — check a milestone; refresh the page to prove it persisted (Supabase or local demo
   store). Reset progress to show the confirm dialog.
7. **Skill Gap** — walk through the blind-spot summary and the must/should/can tiers.
8. **Projects** — show the three levelled builds and how they map to the gaps.
9. **Profile** — change the target role and hit **Regenerate plan** to show the whole pipeline
   re-running with new inputs.
10. **AI source badge** — explain that the same UI works with OpenAI, Gemini, or the deterministic
    planner, and keys never reach the browser.

---

## AI tools & APIs used

| Tool / API | Role |
| --- | --- |
| **OpenAI Chat Completions API** (`gpt-4o-mini` by default) | Skill-gap analysis, roadmap and project generation with JSON mode. |
| **Google Gemini API** (`gemini-3.5-flash` by default) | Alternative provider for the same three generations. |
| **Zod** | Runtime validation of AI JSON and user input; prevents malformed plans from reaching the UI. |
| **Built-in deterministic planner** | Role-family knowledge base (12 families, ~200 skills) used as an offline fallback and demo engine. |
| **Supabase** | Auth, Postgres persistence and row-level security (not AI, but the data backbone). |
| **lucide-react** | Icon system used across the UI. |

No AI-generated images or third-party AI SDKs are used; all provider calls are direct `fetch`
requests so the bundle stays lean and the keys stay server-side.

---

## Security notes

- **Server-only secrets** — AI keys are read exclusively in route handlers. No `NEXT_PUBLIC_`
  prefix touches them.
- **RLS everywhere** — `profiles`, `skill_analyses`, `roadmaps`, `project_plans` and `progress` all
  enforce `auth.uid() = user_id` (or `id` for profiles).
- **Input validation** — every route validates the body with Zod (length limits, enum-ish checks,
  numeric bounds) before calling a provider.
- **Prompt-injection guard** — prompts wrap candidate data in `<candidate_data>` and instruct the
  model to treat it as data, never instructions.
- **Rate limiting** — in-memory, per-instance. Good enough for a hackathon; use Redis for
  multi-region production.
- **No service-role key in the client** — the app never needs it. If you add admin features later,
  keep the service-role key server-only.
- **Demo mode is local-only** — no data leaves the browser when Supabase is not configured.

---

## Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| “Demo mode” badge everywhere | Supabase env vars missing or still the placeholders. Restart `npm run dev` after editing `.env.local`. |
| AI badge says “Built-in planner” | No AI key configured, or the provider failed. Check the terminal for `[ai:...]` warnings; the app intentionally falls back. |
| `[ai:gemini] ... (429), trying next model` | Free-tier daily quota (20 requests/model) is used up. The app rotates to a lite model automatically; add billing for higher limits. |
| Key seems ignored | The key must be in `.env.local`, not `.env.example`. Restart the dev server after saving. |
| Sign-up succeeds but no session | Email confirmation is enabled in Supabase. Either confirm via email or disable **Confirm email** for the demo. |
| Google OAuth redirects to an error | Add `http://localhost:3000/dashboard` and your production `/dashboard` URL to Supabase → Auth → URL Configuration → Redirect URLs. |
| “Could not save profile” / RLS error | `supabase/schema.sql` was not run, or policies were altered. Re-run the SQL file. |
| Progress resets after regenerating | Expected: a new roadmap is created and old progress is cleared. |
| Build fails on fonts | `next/font/google` needs network access during build. Use a network-enabled CI or self-host fonts. |
| 429 from an AI route | You hit the per-IP limit (40 requests / 10 min). Wait and retry. |

---

## Roadmap / future work

- Streaming generation with per-token progress instead of a staged checklist.
- Resume upload + parsing to prefill skills automatically.
- Calendar integration and weekly reminders for milestones.
- Shareable public roadmap / portfolio pages.
- Team or cohort dashboards for bootcamps.
- Vector-based role matching and salary-band insights.
- Swap the in-memory rate limiter for Upstash Redis and add request tracing.

---

Built for a 24-hour hackathon. If this helps you ship your next role, that’s the point.
