import { PublicLayout } from '../components/Layout';

export function TermsPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Terms of Use
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Last updated: {new Date().getFullYear()}
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Acceptable use
            </h2>
            <p className="mt-2">
              IssueSnap is a free-to-use bug reporting tool. You agree not to
              upload malicious files, abuse service limits, or submit sensitive
              personal data of third parties without permission.
            </p>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Service availability
            </h2>
            <p className="mt-2">
              IssueSnap is a portfolio project hosted on free-tier
              infrastructure. While care is taken to keep the service reliable,
              availability and storage are subject to free-tier fair-use
              limits and provided &ldquo;as is&rdquo;.
            </p>
          </section>
        </div>
      </div>
    </PublicLayout>
  );
}
