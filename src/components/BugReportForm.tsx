import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Check,
  Lightbulb,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  ENVIRONMENTS,
  PRIORITIES,
  REPORT_STATUSES,
  SEVERITIES,
  type BugReportInput,
  type Environment,
  type Priority,
  type ReportStatus,
  type Severity,
} from '../types/bugReport';
import {
  validateBugReport,
  validateScreenshotFile,
  type BugReportValidationErrors,
} from '../lib/validation';

interface BugReportFormProps {
  mode: 'create' | 'edit';
  initialValues?: BugReportInput;
  onSubmit: (
    values: BugReportInput,
    screenshotFile: File | null,
  ) => Promise<void>;
  onCancel: () => void;
}

const DEFAULT_VALUES: BugReportInput = {
  title: '',
  description: '',
  steps_to_reproduce: [''],
  expected_result: '',
  actual_result: '',
  severity: 'High',
  priority: 'Normal',
  environment: 'Web app',
  browser: '',
  operating_system: '',
  page_url: '',
  status: 'Open',
  screenshot_path: null,
};

function detectBrowserAndOs(): { browser: string; os: string } {
  const ua = navigator.userAgent;
  let browser = 'Unknown';
  if (ua.includes('Edg/')) browser = 'Microsoft Edge';
  else if (ua.includes('Chrome/')) browser = 'Google Chrome';
  else if (ua.includes('Firefox/')) browser = 'Mozilla Firefox';
  else if (ua.includes('Safari/') && !ua.includes('Chrome/'))
    browser = 'Safari';

  let os = 'Unknown';
  if (ua.includes('Windows')) os = 'Windows';
  else if (ua.includes('Mac OS X')) os = 'macOS';
  else if (ua.includes('Linux')) os = 'Linux';
  else if (ua.includes('Android')) os = 'Android';
  else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';

  return { browser, os };
}

export function BugReportForm({
  mode,
  initialValues,
  onSubmit,
  onCancel,
}: BugReportFormProps) {
  const [values, setValues] = useState<BugReportInput>(() => ({
    ...DEFAULT_VALUES,
    ...initialValues,
    steps_to_reproduce:
      initialValues?.steps_to_reproduce?.length
        ? initialValues.steps_to_reproduce
        : [''],
  }));

  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [errors, setErrors] = useState<BugReportValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleStepChange = (index: number, nextValue: string) => {
    setValues((prev) => {
      const nextSteps = [...prev.steps_to_reproduce];
      nextSteps[index] = nextValue;
      return { ...prev, steps_to_reproduce: nextSteps };
    });
  };

  const addStep = () => {
    setValues((prev) => ({
      ...prev,
      steps_to_reproduce: [...prev.steps_to_reproduce, ''],
    }));
  };

  const removeStep = (index: number) => {
    setValues((prev) => {
      if (prev.steps_to_reproduce.length <= 1) return prev;
      return {
        ...prev,
        steps_to_reproduce: prev.steps_to_reproduce.filter(
          (_, i) => i !== index,
        ),
      };
    });
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setScreenshotFile(null);
      return;
    }
    const err = validateScreenshotFile(file);
    if (err) {
      setFileError(err);
      setScreenshotFile(null);
      e.target.value = '';
      return;
    }
    setScreenshotFile(file);
  };

  const handleAutoDetect = () => {
    const detected = detectBrowserAndOs();
    setValues((prev) => ({
      ...prev,
      browser: detected.browser,
      operating_system: detected.os,
    }));
  };

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateBugReport(values);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await onSubmit(
        {
          ...values,
          steps_to_reproduce: values.steps_to_reproduce
            .map((s) => s.trim())
            .filter(Boolean),
        },
        screenshotFile,
      );
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Could not save bug report. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form
        onSubmit={handleFormSubmit}
        noValidate
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-2"
      >
        {submitError && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
          >
            {submitError}
          </div>
        )}

        <div>
          <label
            htmlFor="bug-title"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Issue Title <span className="text-red-500">*</span>
          </label>
          <input
            id="bug-title"
            type="text"
            required
            value={values.title}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, title: e.target.value }))
            }
            placeholder="e.g. Login button not responding on mobile Safari"
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          {errors.title && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {errors.title}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="bug-description"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Short Description <span className="text-red-500">*</span>
          </label>
          <textarea
            id="bug-description"
            rows={3}
            required
            value={values.description}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, description: e.target.value }))
            }
            placeholder="Summarize what happened and where it occurred..."
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          {errors.description && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {errors.description}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Steps to Reproduce <span className="text-red-500">*</span>
            </label>
            <button
              type="button"
              onClick={addStep}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/60"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add step
            </button>
          </div>
          <div className="mt-2 space-y-2">
            {values.steps_to_reproduce.map((step, index) => (
              <div key={index} className="flex items-center gap-2">
                <span className="w-6 shrink-0 text-right text-xs font-semibold text-slate-400">
                  {index + 1}.
                </span>
                <input
                  type="text"
                  aria-label={`Step ${index + 1}`}
                  value={step}
                  onChange={(e) => handleStepChange(index, e.target.value)}
                  placeholder={`Step ${index + 1}`}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                {values.steps_to_reproduce.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeStep(index)}
                    aria-label={`Remove step ${index + 1}`}
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-800 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            ))}
          </div>
          {errors.steps_to_reproduce && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {errors.steps_to_reproduce}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="bug-expected"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Expected Result <span className="text-red-500">*</span>
            </label>
            <textarea
              id="bug-expected"
              rows={3}
              required
              value={values.expected_result}
              onChange={(e) =>
                setValues((prev) => ({
                  ...prev,
                  expected_result: e.target.value,
                }))
              }
              placeholder="What should happen?"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            {errors.expected_result && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.expected_result}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="bug-actual"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Actual Result <span className="text-red-500">*</span>
            </label>
            <textarea
              id="bug-actual"
              rows={3}
              required
              value={values.actual_result}
              onChange={(e) =>
                setValues((prev) => ({
                  ...prev,
                  actual_result: e.target.value,
                }))
              }
              placeholder="What actually happened?"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            {errors.actual_result && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.actual_result}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="bug-severity"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Severity
            </label>
            <select
              id="bug-severity"
              value={values.severity}
              onChange={(e) =>
                setValues((prev) => ({
                  ...prev,
                  severity: e.target.value as Severity,
                }))
              }
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {SEVERITIES.map((sev) => (
                <option key={sev} value={sev}>
                  {sev}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="bug-priority"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Priority
            </label>
            <select
              id="bug-priority"
              value={values.priority}
              onChange={(e) =>
                setValues((prev) => ({
                  ...prev,
                  priority: e.target.value as Priority,
                }))
              }
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {PRIORITIES.map((pri) => (
                <option key={pri} value={pri}>
                  {pri}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="bug-environment"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Environment
            </label>
            <select
              id="bug-environment"
              value={values.environment}
              onChange={(e) =>
                setValues((prev) => ({
                  ...prev,
                  environment: e.target.value as Environment,
                }))
              }
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {ENVIRONMENTS.map((env) => (
                <option key={env} value={env}>
                  {env}
                </option>
              ))}
            </select>
          </div>
        </div>

        {mode === 'edit' && (
          <div>
            <label
              htmlFor="bug-status"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Status
            </label>
            <select
              id="bug-status"
              value={values.status ?? 'Open'}
              onChange={(e) =>
                setValues((prev) => ({
                  ...prev,
                  status: e.target.value as ReportStatus,
                }))
              }
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white sm:max-w-xs"
            >
              {REPORT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              System Context
            </span>
            <button
              type="button"
              onClick={handleAutoDetect}
              className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              Auto-detect browser &amp; OS
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="bug-browser"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Browser
              </label>
              <input
                id="bug-browser"
                type="text"
                value={values.browser}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, browser: e.target.value }))
                }
                placeholder="e.g. Chrome 124"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="bug-os"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Operating System
              </label>
              <input
                id="bug-os"
                type="text"
                value={values.operating_system}
                onChange={(e) =>
                  setValues((prev) => ({
                    ...prev,
                    operating_system: e.target.value,
                  }))
                }
                placeholder="e.g. Windows 11, macOS"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="bug-url"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Relevant URL <span className="text-slate-400">(optional)</span>
          </label>
          <input
            id="bug-url"
            type="url"
            value={values.page_url}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, page_url: e.target.value }))
            }
            placeholder="https://example.com/page"
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          {errors.page_url && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {errors.page_url}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="bug-screenshot"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Screenshot Attachment{' '}
            <span className="text-slate-400">(optional, PNG/JPG/WEBP, max 5 MB)</span>
          </label>
          <div className="mt-1.5 flex flex-wrap items-center gap-3">
            <label
              htmlFor="bug-screenshot"
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Upload Screenshot</span>
              <input
                id="bug-screenshot"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            {screenshotFile && (
              <span className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                {screenshotFile.name}
                <button
                  type="button"
                  onClick={() => setScreenshotFile(null)}
                  aria-label="Remove selected screenshot"
                  className="hover:text-red-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            )}

            {!screenshotFile && values.screenshot_path && (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Existing screenshot attached
              </span>
            )}
          </div>
          {fileError && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {fileError}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:bg-blue-500"
          >
            {submitting
              ? mode === 'edit'
                ? 'Saving changes...'
                : 'Submitting report...'
              : mode === 'edit'
                ? 'Save Changes'
                : 'Submit Report'}
          </button>
        </div>
      </form>

      <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
          <Lightbulb
            className="h-4 w-4 text-amber-500"
            aria-hidden="true"
          />
          Quick Tips
        </div>
        <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
          <li className="flex items-start gap-2">
            <Check
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            <span>Be specific about the issue in the title.</span>
          </li>
          <li className="flex items-start gap-2">
            <Check
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            <span>Add clear step-by-step reproduction instructions.</span>
          </li>
          <li className="flex items-start gap-2">
            <Check
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            <span>Include browser and OS details when relevant.</span>
          </li>
          <li className="flex items-start gap-2">
            <Check
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            <span>Attach a screenshot if the issue is visual.</span>
          </li>
        </ul>
      </aside>
    </div>
  );
}
