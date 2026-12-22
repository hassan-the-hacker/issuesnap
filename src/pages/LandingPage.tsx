import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  Lock,
  Search,
} from 'lucide-react';
import { PublicLayout } from '../components/Layout';
import { useAuth } from '../contexts/AuthContext';

export function LandingPage() {
  const { user } = useAuth();

  return (
    <PublicLayout>
      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/60 dark:text-blue-300">
                Report &bull; Track &bull; Resolve
              </div>
              <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
                Create clear bug reports. Share the details developers need.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
                IssueSnap helps you capture structured reproduction steps,
                expected vs. actual behavior, environment context, and export
                clean Markdown, JSON, or CSV reports in seconds.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {user ? (
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 dark:hover:bg-blue-500"
                  >
                    Go to Dashboard
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/signup"
                      className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 dark:hover:bg-blue-500"
                    >
                      Get Started Free
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to="/login"
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      Sign In
                    </Link>
                  </>
                )}
                <Link
                  to="/how-it-works"
                  className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                >
                  How it works
                </Link>
              </div>

              <p className="mt-5 text-xs text-slate-500 dark:text-slate-400">
                IssueSnap is free to use. Core features do not require a paid
                subscription.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                  Structured Report Format
                </span>
                <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                  Developer-Ready
                </span>
              </div>
              <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="text-slate-900 dark:text-white">
                      Multi-step reproduction:
                    </strong>{' '}
                    Numbered steps so engineers can reproduce the issue reliably.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="text-slate-900 dark:text-white">
                      Expected vs. actual results:
                    </strong>{' '}
                    Clear comparison with severity, priority, and environment.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="text-slate-900 dark:text-white">
                      Instant exports:
                    </strong>{' '}
                    Copy formatted Markdown or download JSON and CSV files.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="text-slate-900 dark:text-white">
                      Private by default:
                    </strong>{' '}
                    Protected by Supabase Auth and Row Level Security.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="inline-flex rounded-lg bg-blue-50 p-2.5 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
              Consistent Bug Forms
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Capture title, description, reproduction steps, browser, OS, and
              optional screenshots in one clean form.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="inline-flex rounded-lg bg-blue-50 p-2.5 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400">
              <Search className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
              Filter &amp; Track Status
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Search your reports, filter by severity or status, and keep
              everything organized from Open to Resolved.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="inline-flex rounded-lg bg-blue-50 p-2.5 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400">
              <Download className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
              Export Anywhere
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Copy clean Markdown for GitHub issues, or export structured JSON
              and CSV directly from your dashboard.
            </p>
          </div>
        </div>

        <div className="mt-8 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <Lock
            className="h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400"
            aria-hidden="true"
          />
          <span>
            Your reports belong strictly to your account. IssueSnap enforces
            user isolation with Supabase Row Level Security (RLS).
          </span>
        </div>
      </section>
    </PublicLayout>
  );
}
