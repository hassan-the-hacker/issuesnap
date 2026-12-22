import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppLayout } from '../components/Layout';
import { BugReportForm } from '../components/BugReportForm';
import { useAuth } from '../contexts/AuthContext';
import {
  getBugReport,
  serializeScreenshotPaths,
  updateBugReport,
  uploadScreenshot,
} from '../lib/bugReportsApi';
import type { BugReport, BugReportInput } from '../types/bugReport';

export function EditReportPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [report, setReport] = useState<BugReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    getBugReport(id)
      .then((data) => {
        if (!active) return;
        if (!data) {
          setError('Report not found or you do not have access.');
        } else {
          setReport(data);
        }
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load report.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleUpdate = async (
    values: BugReportInput,
    screenshotFiles: File[],
    keptScreenshotPaths: string[],
  ) => {
    if (!id || !user || !report) throw new Error('Missing report context.');

    const newPaths =
      screenshotFiles.length > 0
        ? await Promise.all(
          screenshotFiles.map((file) => uploadScreenshot(user.id, file)),
        )
        : [];

    const allPaths = [...keptScreenshotPaths, ...newPaths];

    await updateBugReport(id, {
      ...values,
      screenshot_path: serializeScreenshotPaths(allPaths),
    });

    navigate(`/reports/${id}?updated=1`, { replace: true });
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Edit Bug Report
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Update details or change the current report status.
          </p>
        </div>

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
          <BugReportForm
            mode="edit"
            initialValues={{
              title: report.title,
              description: report.description,
              steps_to_reproduce: report.steps_to_reproduce,
              expected_result: report.expected_result,
              actual_result: report.actual_result,
              severity: report.severity,
              priority: report.priority,
              environment: report.environment,
              browser: report.browser,
              operating_system: report.operating_system,
              page_url: report.page_url,
              status: report.status,
              screenshot_path: report.screenshot_path,
            }}
            onSubmit={handleUpdate}
            onCancel={() => navigate(`/reports/${report.id}`)}
          />
        ) : null}
      </div>
    </AppLayout>
  );
}
