import { Link } from 'react-router-dom';
import { PublicLayout } from '../components/Layout';
import { useAuth } from '../contexts/AuthContext';

export function HowItWorksPage() {
  const { user } = useAuth();
  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          How IssueSnap Works
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
          IssueSnap helps you turn vague bug notes into structured,
          developer-ready reports.
        </p>

        <div className="mt-8 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              1. Create a free account
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Sign up with your email and a strong password (minimum 12
              characters). Authentication is handled securely via Supabase Auth.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              2. Fill in the structured report form
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Record the title, description, step-by-step reproduction
              instructions, expected vs. actual results, severity, priority,
              environment, browser/OS, and an optional screenshot or URL.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              3. Track and export
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Filter reports on your dashboard, update status as issues are
              resolved, copy formatted Markdown, or export JSON and CSV files.
            </p>
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-6 dark:border-blue-900/60 dark:bg-blue-950/30">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Free-tier usage &amp; fair-use note
            </h2>
            <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
              IssueSnap is free to use. Core features do not require a paid
              subscription. Because the project runs on free-tier hosting and
              database services (Vercel and Supabase), standard fair-use and
              storage limits apply rather than unlimited usage.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          {user ? (
            <>
              <Link
                to="/dashboard"
                className="inline-flex rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Go to Dashboard
              </Link>
              <Link
                to="/reports/new"
                className="inline-flex rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Report a Bug
              </Link>
            </>
          ) : (
            <Link
              to="/signup"
              className="inline-flex rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Create a Free Account
            </Link>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}
