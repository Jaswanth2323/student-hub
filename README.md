# Student Hub v2 — All-in-One Student Platform

A production-ready, iOS-inspired React + TypeScript + Tailwind CSS + Supabase ecosystem designed for students across India.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router (`HashRouter`), Lucide React, Recharts, Framer Motion
- **State & Validation:** TanStack Query, React Hook Form, Zod
- **Backend & Auth:** Supabase Authentication, PostgreSQL with Row Level Security (RLS), Supabase Storage (`avatars` bucket), optional Supabase Edge Function for AI

## Included Modules (18 Routes)

1. **Overview:** Dashboard (real user analytics & Recharts charts), My Activity
2. **Learn:** Learning Resources Library (search, category filters, bookmarks, recently viewed), Coding & DSA Hub (Python, Java, C, C++, JS, SQL, DSA, Interview Prep + roadmaps), Quizzes & Assessments (timed MCQs with non-repeating randomization & score analytics), AI Student Assistant (server-side Edge Function ready + honest offline study utilities), UPSC Preparation (GS I–IV tracker, official current affairs sources, answer-writing counter, revision notes)
3. **Productivity:** Study Planner (CRUD tasks with `Low` / `Normal` / `High` priorities, weekly view, Pomodoro timer, daily goals, exam reminders), Weekly Timetable, Student Tools (CGPA, Semester GPA, Attendance, Marks, Unit Converter, Date Diff, Scientific Calculator)
4. **Career:** Career & Placements (Freshers/Experienced tracks, HR/Tech interview prep, ATS checklist), ATS Resume Builder (3 templates, live preview, PDF print export), Scholarships & Opportunities (Indian portals with `Official Portal` vs `External Platform` badges)
5. **Community:** Student Community (real Supabase-backed posts, comments & reporting), Updates & Official Announcements, Market Information (official NSE/BSE/SEBI portals + optional live feed proxy)
6. **Account:** Profile (avatar upload, education details, interests, read-only email), Settings (preferences, password change, integration status)

## Unified Theme Selector

A **single continuous pill segmented control** (`Default | Day | Night`) governs the entire application globally and persists across refreshes:
- **Default:** Follows system preference
- **Day:** Forces light mode
- **Night:** Forces dark mode

## Quick Local Setup

```bash
npm install
cp .env.example .env.local   # fill in your Supabase public URL & anon/publishable key
npm run dev
```

Build & preview locally:

```bash
npm run build
npm run preview
```

## Database Setup & Migrations

1. Open your Supabase project **SQL Editor**.
2. Run [`supabase/migrations/20261227000001_student_hub_schema.sql`](./supabase/migrations/20261227000001_student_hub_schema.sql).
   - Preserves compatibility with the starter `student_data` table.
   - Creates normalized tables with UUID PKs, FKs, indexes, `updated_at` triggers, and strict Row Level Security policies:
     `profiles`, `user_preferences`, `subjects`, `study_tasks`, `study_sessions`, `timetable_entries`, `saved_resources`, `bookmarks`, `learning_progress`, `quiz_questions`, `quiz_attempts`, `quiz_answers`, `community_posts`, `community_comments`, `content_reports`, `notifications`, `user_activities`, `saved_opportunities`, `resumes`.
   - Creates the `avatars` storage bucket with per-user upload policies.
3. Never place a `service_role` key in frontend code or `.env` variables prefixed with `VITE_`.

## Optional Server-Side AI Setup

Deploy the included Supabase Edge Function so provider API keys stay strictly server-side:

```bash
supabase functions deploy ai-assistant
supabase secrets set GEMINI_API_KEY=your_key_here   # or OPENAI_API_KEY
```

Then set `VITE_AI_ENDPOINT` to your deployed Edge Function URL. When unconfigured, the UI honestly notifies the user and never fabricates AI responses.

## Optional Live Market Feed

Set `VITE_MARKET_API_URL` to a proxy endpoint returning `{ quotes: [{ symbol, name, price, changePercent }], updatedAt }`. When unconfigured, the page links directly to official NSE, BSE, SEBI, and NISM portals without inventing prices.

## Testing

```bash
npm run test:unit                         # Vitest unit tests
python3 tests/e2e_verify.py               # Playwright E2E suite (43 checks)
```

## Deployment (Deferred Until Review Approval)

Current work is kept on the `feat/student-hub-v2` branch without pushing to `main` so GitHub Pages does not deploy automatically before review. Once approved:
1. Update `.github/workflows/pages.yml` to run `npm ci && npm run build` and upload `./dist` with repository secrets `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
2. Merge `feat/student-hub-v2` into `main` to deploy to GitHub Pages — or connect the repo to Vercel / Cloudflare Pages / Netlify for instant previews.
