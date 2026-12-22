import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../components/Layout';
import { BugReportForm } from '../components/BugReportForm';
import { useAuth } from '../contexts/AuthContext';
import {
  createBugReport,
  serializeScreenshotPaths,
  uploadScreenshot,
} from '../lib/bugReportsApi';
import type { BugReportInput } from '../types/bugReport';

export function CreateReportPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCreate = async (
    values: BugReportInput,
    screenshotFiles: File[],
  ) => {
    if (!user) throw new Error('You must be signed in to submit a report.');

    const uploadedPaths =
      screenshotFiles.length > 0
        ? await Promise.all(
          screenshotFiles.map((file) => uploadScreenshot(user.id, file)),
        )
        : [];

    const created = await createBugReport(user.id, {
      ...values,
      screenshot_path: serializeScreenshotPaths(uploadedPaths),
    });

    navigate(`/reports/${created.id}?created=1`, { replace: true });
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Report a Bug
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Describe the issue you faced with clear reproduction steps.
          </p>
        </div>

        <BugReportForm
          mode="create"
          onSubmit={handleCreate}
          onCancel={() => navigate('/dashboard')}
        />
      </div>
    </AppLayout>
  );
}
