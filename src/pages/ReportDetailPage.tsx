import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Pencil,
  Trash2,
} from 'lucide-react';
import { AppLayout } from '../components/Layout';
import {
  PriorityBadge,
  SeverityBadge,
  StatusBadge,
} from '../components/Badges';
import {
  deleteBugReport,
  getBugReport,
  getScreenshotSignedUrls,
  parseScreenshotPaths,
} from '../lib/bugReportsApi';
import {
  formatReportAsJson,
  formatReportAsMarkdown,
  formatReportsAsCsv,
  triggerFileDownload,
} from '../lib/exportReport';
import type { BugReport } from '../types/bugReport';

export function ReportDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [report, setReport] = useState<BugReport | null>(null);
  const [screenshotUrls, setScreenshotUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedMd, setCopiedMd] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const justCreated = searchParams.get('created') === '1';
  const justUpdated = searchParams.get('updated') === '1';

  const loadReport = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getBugReport(id);
      if (!data) {
        setError('Bug report not found or you do not have access.');
        setReport(null);
      } else {
        setReport(data);
        const paths = parseScreenshotPaths(data.screenshot_path);
        if (paths.length > 0) {
          const signed = await getScreenshotSignedUrls(paths);
          setScreenshotUrls(signed);
        } else {
          setScreenshotUrls([]);
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load bug report.',
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadReport();
  }, [loadReport]);

  const handleCopyMarkdown = async () => {
    if (!report) return;
    await navigator.clipboard.writeText(formatReportAsMarkdown(report));
    setCopiedMd(true);
    setTimeout(() => setCopiedMd(false), 2000);
  };

  const handleCopyPageUrl = async () => {
    if (!report?.page_url) return;
    await navigator.clipboard.writeText(report.page_url);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const handleDownloadJson = () => {
    if (!report) return;
    triggerFileDownload(
      `bug-report-${report.id.slice(0, 8)}.json`,
      formatReportAsJson(report),
      'application/json',
    );
  };

  const handleDownloadCsv = () => {
    if (!report) return;
    triggerFileDownload(
      `bug-report-${report.id.slice(0, 8)}.csv`,
      formatReportsAsCsv([report]),
      'text/csv;charset=utf-8',
    );
  };

  const handleDelete = async () => {
    if (!report) return;
    setDeleting(true);
    try {
      await deleteBugReport(report);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to delete report.',
      );
      setDeleting(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Dashboard
          </Link>

          {report && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyMarkdown}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {copiedMd ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedMd ? 'Copied Markdown' : 'Copy Markdown'}
              </button>

              <button
                type="button"
                onClick={handleDownloadJson}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Download className="h-3.5 w-3.5" />
                JSON
              </button>

              <button
                type="button"
                onClick={handleDownloadCsv}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Download className="h-3.5 w-3.5" />
                CSV
              </button>

              <Link
                to={`/reports/${report.id}/edit`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </Link>

              <button
                type="button"
                onClick={() => setShowDeleteModal(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          )}
        </div>

        {justCreated && (
          <div
            role="status"
            className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300"
          >
            Bug report saved successfully.
          </div>
        )}

        {justUpdated && (
          <div
            role="status"
            className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300"
          >
            Bug report updated successfully.
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-16 text-sm text-slate-500">
            <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
            Loading report...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
            {error}
          </div>
        ) : report ? (
          <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-2">
                <SeverityBadge severity={report.severity} />
                <PriorityBadge priority={report.priority} />
                <StatusBadge status={report.status} />
              </div>
              <h1 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
                {report.title}
              </h1>
              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                <span>Report ID: {report.id}</span>
                <span>
                  Created: {new Date(report.created_at).toLocaleString()}
                </span>
                <span>
                  Updated: {new Date(report.updated_at).toLocaleString()}
                </span>
              </div>
            </div>

            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Description
              </h2>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {report.description}
              </p>
            </div>

            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Steps to Reproduce
              </h2>
              <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-slate-700 dark:text-slate-200">
                {report.steps_to_reproduce.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Expected Result
                </h2>
                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">
                  {report.expected_result}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Actual Result
                </h2>
                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">
                  {report.actual_result}
                </p>
              </div>
            </div>

            <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm dark:border-slate-800 dark:bg-slate-950 sm:grid-cols-3">
              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Environment
                </span>
                <p className="mt-0.5 font-medium text-slate-900 dark:text-white">
                  {report.environment}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Browser
                </span>
                <p className="mt-0.5 font-medium text-slate-900 dark:text-white">
                  {report.browser || 'Not specified'}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Operating System
                </span>
                <p className="mt-0.5 font-medium text-slate-900 dark:text-white">
                  {report.operating_system || 'Not specified'}
                </p>
              </div>
            </div>

            {report.page_url && (
              <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Relevant URL
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyPageUrl}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                  >
                    <Copy className="h-3 w-3" />
                    {copiedUrl ? 'Copied' : 'Copy URL'}
                  </button>
                </div>
                <p className="mt-1 break-all font-mono text-xs text-slate-700 dark:text-slate-300">
                  {report.page_url}
                </p>
                <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  User-submitted URLs are displayed as plain text and are not
                  automatically verified as safe.
                </p>
              </div>
            )}

            {screenshotUrls.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Screenshot Attachments ({screenshotUrls.length})
                </h2>
                <div className="mt-2 grid gap-4 sm:grid-cols-2">
                  {screenshotUrls.map((url, index) => (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950"
                    >
                      <img
                        src={url}
                        alt={`Screenshot ${index + 1} for ${report.title}`}
                        className="max-h-80 w-full object-contain transition-transform duration-150 group-hover:scale-[1.01]"
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>

      {showDeleteModal && report && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Delete bug report?
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              This will permanently delete{' '}
              <span className="font-semibold">{report.title}</span>.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Delete Report'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
