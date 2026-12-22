# IssueSnap

**Create clear bug reports. Share the details developers need.**

IssueSnap is a portfolio bug-reporting web application designed to help users capture structured, developer-ready bug reports with reproduction steps, expected vs. actual behavior, environment details, optional screenshots, and clean Markdown/JSON/CSV exports.

> **Free-cost note:** IssueSnap is free to use. Core features do not require a paid subscription. It runs on free-tier hosting and database services (Vercel and Supabase), so standard fair-use limits apply rather than unlimited usage.

## Problem Statement

Bug reports are often vague ("it doesn't work"), missing reproduction steps, environment context, or expected vs. actual outcomes—slowing down debugging and triage.

## Solution & Main Features

- **Structured Bug Report Form:** Title, description, dynamic multi-step reproduction list, expected result, actual result, severity, priority, environment, browser/OS auto-detection, optional URL, and optional screenshot upload (PNG/JPG/WEBP up to 5 MB).
- **Light & Dark Mode:** Persistent theme toggle respecting system preferences.
- **Reports Dashboard:** Search by title or description, filter by severity and status, sort by newest/oldest, edit reports, and delete with confirmation.
- **Developer-Ready Exports:** Copy formatted Markdown, or download JSON and CSV exports.
- **Secure Authentication & Isolation:** Supabase Auth with a 12-character strong password policy and PostgreSQL Row Level Security (RLS) so users can access only their own reports.

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, React Router, Lucide Icons
- **Backend / Auth / Storage:** Supabase (Auth, PostgreSQL with RLS, Storage)
- **Testing:** Vitest, Testing Library, Playwright
- **CI/CD & Hosting:** GitHub Actions, Vercel

## Setup Instructions

1. Clone the repository:
   ```bash
   git clone https://github.com/hassan-the-hacker/issuesnap.git
   cd issuesnap
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file from `.env.example` and add your Supabase project values:
   ```bash
   cp .env.example .env
   ```
   Required environment variable names:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

   Never commit `.env` or expose `SUPABASE_SERVICE_ROLE_KEY` in frontend code.

4. Run the development server:
   ```bash
   npm run dev
   ```

## Database Setup (Supabase)

1. Create a free Supabase project.
2. Open the **SQL Editor** in your Supabase dashboard and run [`supabase/schema.sql`](supabase/schema.sql).
   This creates:
   - The `public.bug_reports` table with field constraints and `updated_at` trigger
   - Strict RLS policies (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) scoped to `auth.uid() = user_id`
   - The `bug-screenshots` storage bucket (5 MB limit, PNG/JPG/WEBP) with user-scoped policies
3. Configure your **Site URL** and **Redirect URLs** in Supabase Auth settings (e.g., `http://localhost:5173/dashboard` and your Vercel URL).

## Testing

- **Unit tests (Vitest):**
  ```bash
  npx vitest run
  ```
- **End-to-end tests (Playwright):**
  ```bash
  npx playwright install chromium
  npm run build
  npx playwright test
  ```

## Known Limitations

- IssueSnap is a portfolio project running on free-tier Supabase and Vercel plans, which have fair-use storage and bandwidth limits.
- User-submitted URLs in bug reports are stored and displayed as plain text and are not automatically visited or verified as safe.

## Links

- **Live Vercel URL:** (https://issuesnap-tau.vercel.app/)
- **GitHub Repository:** `https://github.com/hassan-the-hacker/issuesnap`
