import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Pencil,
  PlusCircle,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { AppLayout } from '../components/Layout';
import { SeverityBadge, StatusBadge } from '../components/Badges';
import { DashboardCharts } from '../components/DashboardCharts';
import { SelectDropdown } from '../components/SelectDropdown';
import { deleteBugReport, listBugReports } from '../lib/bugReportsApi';
import { formatReportsAsCsv, triggerFileDownload } from '../lib/exportReport';
import {
  REPORT_STATUSES,
  SEVERITIES,
  type BugReport,
  type ReportStatus,
  type Severity,
} from '../types/bugReport';

export function DashboardPage() {
  const [reports, setReports] = useState<BugReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'All' | Severity>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | ReportStatus>('All');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  const [confirmDelete, setConfirmDelete] = useState<BugReport | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [showCharts, setShowCharts] = useState(true);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listBugReports();
      setReports(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load bug reports.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchReports();
  }, [fetchReports]);

  const filteredReports = useMemo(() => {
    const query = search.trim().toLowerCase();
    const list = reports.filter((r) => {
      if (severityFilter !== 'All' && r.severity !== severityFilter) {
        return false;
      }
      if (statusFilter !== 'All' && r.status !== statusFilter) {
        return false;
      }
      if (query) {
        const matchTitle = r.title.toLowerCase().includes(query);
        const matchDesc = r.description.toLowerCase().includes(query);
        if (!matchTitle && !matchDesc) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const timeA = new Date(a.created_at).getTime();
      const timeB = new Date(b.created_at).getTime();
      return sortOrder === 'newest' ? timeB - timeA : timeA - timeB;
    });
  }, [reports, search, severityFilter, statusFilter, sortOrder]);

  const stats = useMemo(() => {
    const total = reports.length;
    const open = reports.filter((r) => r.status === 'Open').length;
    const inProgress = reports.filter((r) => r.status === 'In Progress').length;
    const resolved = reports.filter(
      (r) => r.status === 'Resolved' || r.status === 'Closed',
    ).length;
    return { total, open, inProgress, resolved };
  }, [reports]);

  const handleDeleteConfirmed = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await deleteBugReport(confirmDelete);
      setReports((prev) => prev.filter((r) => r.id !== confirmDelete.id));
      setConfirmDelete(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to delete report.',
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCsv = () => {
    const csv = formatReportsAsCsv(filteredReports);
    triggerFileDownload('issuesnap-reports.csv', csv, 'text/csv;charset=utf-8');
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Here&apos;s an overview of your bug reports.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCharts((prev) => !prev)}
              aria-pressed={showCharts}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              {showCharts ? 'Hide Charts' : 'Show Charts'}
            </button>
            {reports.length > 0 && (
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Export CSV
              </button>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Total Reports
              </span>
              <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {stats.total}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Open
              </span>
              <AlertCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {stats.open}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                In Progress
              </span>
              <Clock className="h-4 w-4 text-amber-500" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {stats.inProgress}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Resolved / Closed
              </span>
              <CheckCircle2 className="h-4 w-4 text-teal-600 dark:text-teal-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {stats.resolved}
            </p>
          </div>
        </div>

        {showCharts && <DashboardCharts reports={reports} />}

        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search reports by title or description"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reports by title or description..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
              <SelectDropdown
                ariaLabel="Filter by severity"
                value={severityFilter}
                onChange={setSeverityFilter}
                className="min-w-[148px] flex-1 sm:flex-none"
                options={[
                  { value: 'All', label: 'All Severities' },
                  ...SEVERITIES.map((sev) => ({
                    value: sev,
                    label: sev,
                    dotClassName:
                      sev === 'Critical'
                        ? 'bg-rose-500'
                        : sev === 'High'
                          ? 'bg-red-500'
                          : sev === 'Medium'
                            ? 'bg-amber-500'
                            : 'bg-emerald-500',
                  })),
                ]}
              />

              <SelectDropdown
                ariaLabel="Filter by status"
                value={statusFilter}
                onChange={setStatusFilter}
                className="min-w-[142px] flex-1 sm:flex-none"
                options={[
                  { value: 'All', label: 'All Statuses' },
                  ...REPORT_STATUSES.map((st) => ({
                    value: st,
                    label: st,
                    dotClassName:
                      st === 'Open'
                        ? 'bg-blue-500'
                        : st === 'In Progress'
                          ? 'bg-amber-500'
                          : st === 'Resolved'
                            ? 'bg-emerald-500'
                            : 'bg-slate-400',
                  })),
                ]}
              />

              <SelectDropdown
                ariaLabel="Sort reports"
                value={sortOrder}
                onChange={setSortOrder}
                className="min-w-[138px] flex-1 sm:flex-none"
                options={[
                  { value: 'newest', label: 'Newest first' },
                  { value: 'oldest', label: 'Oldest first' },
                ]}
              />
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16 text-sm text-slate-500 dark:text-slate-400">
              <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
              Loading your reports...
            </div>
          ) : error ? (
            <div className="my-6 flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 p-8 text-center dark:border-red-900/60 dark:bg-red-950/40">
              <p className="text-sm font-medium text-red-700 dark:text-red-300">
                {error}
              </p>
              <button
                type="button"
                onClick={fetchReports}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Retry
              </button>
            </div>
          ) : reports.length === 0 ? (
            <div className="my-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-4 py-14 text-center dark:border-slate-800">
              <div className="rounded-full bg-blue-50 p-3 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                <FileText className="h-7 w-7" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
                No Bug Reports Yet
              </h2>
              <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
                Start reporting your first issue to keep bugs organized and
                easy to reproduce.
              </p>
              <Link
                to="/reports/new"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <PlusCircle className="h-4 w-4" aria-hidden="true" />
                Report a Bug
              </Link>
            </div>
          ) : filteredReports.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              No reports match your current search or filters.
            </div>
          ) : (
            <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
              {filteredReports.map((report) => (
                <div
                  key={report.id}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <SeverityBadge severity={report.severity} />
                      <Link
                        to={`/reports/${report.id}`}
                        className="truncate text-sm font-semibold text-slate-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                      >
                        {report.title}
                      </Link>
                    </div>
                    <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                      {report.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {new Date(report.created_at).toLocaleDateString()}
                    </span>
                    <StatusBadge status={report.status} />
                    <div className="flex items-center gap-1">
                      <Link
                        to={`/reports/${report.id}/edit`}
                        aria-label={`Edit ${report.title}`}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(report)}
                        aria-label={`Delete ${report.title}`}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/60 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <h2
              id="delete-modal-title"
              className="text-lg font-bold text-slate-900 dark:text-white"
            >
              Delete bug report?
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              This will permanently delete{' '}
              <span className="font-semibold">{confirmDelete.title}</span>. This
              action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                disabled={deleting}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirmed}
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
