import { PublicLayout } from '../components/Layout';

export function PrivacyPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Last updated: {new Date().getFullYear()}
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              What data we store
            </h2>
            <p className="mt-2">
              IssueSnap stores only the information needed to provide your
              account and bug reports: your email address, optional name, and
              the bug reports (including optional screenshot attachments) that
              you choose to create.
            </p>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              How your data is protected
            </h2>
            <p className="mt-2">
              Authentication is managed by Supabase Auth. Your bug reports are
              protected by PostgreSQL Row Level Security (RLS) so only your
              authenticated account can read, edit, or delete your reports.
              Passwords are never stored in plain text or browser storage.
            </p>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Deleting your data
            </h2>
            <p className="mt-2">
              You can delete any bug report at any time from your dashboard or
              report detail page. Deleting a report also removes any attached
              screenshot from storage.
            </p>
          </section>
        </div>
      </div>
    </PublicLayout>
  );
}
