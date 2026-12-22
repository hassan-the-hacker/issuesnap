import type { BugReport, ReportStatus, Severity } from '../types/bugReport';

interface DashboardChartsProps {
  reports: BugReport[];
}

const SEVERITY_BARS: {
  key: Severity;
  label: string;
  barClass: string;
  dotClass: string;
}[] = [
  {
    key: 'Critical',
    label: 'Critical',
    barClass: 'bg-rose-500',
    dotClass: 'bg-rose-500',
  },
  {
    key: 'High',
    label: 'High',
    barClass: 'bg-red-500',
    dotClass: 'bg-red-500',
  },
  {
    key: 'Medium',
    label: 'Medium',
    barClass: 'bg-amber-500',
    dotClass: 'bg-amber-500',
  },
  {
    key: 'Low',
    label: 'Low',
    barClass: 'bg-emerald-500',
    dotClass: 'bg-emerald-500',
  },
];

const STATUS_SLICES: {
  key: ReportStatus;
  label: string;
  stroke: string;
  dotClass: string;
}[] = [
  {
    key: 'Open',
    label: 'Open',
    stroke: '#2563eb',
    dotClass: 'bg-blue-600',
  },
  {
    key: 'In Progress',
    label: 'In Progress',
    stroke: '#f59e0b',
    dotClass: 'bg-amber-500',
  },
  {
    key: 'Resolved',
    label: 'Resolved',
    stroke: '#10b981',
    dotClass: 'bg-emerald-500',
  },
  {
    key: 'Closed',
    label: 'Closed',
    stroke: '#64748b',
    dotClass: 'bg-slate-500',
  },
];

export function DashboardCharts({ reports }: DashboardChartsProps) {
  const total = reports.length;

  const severityCounts = SEVERITY_BARS.map((item) => {
    const count = reports.filter((r) => r.severity === item.key).length;
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return { ...item, count, pct };
  });

  const maxSeverityCount = Math.max(
    1,
    ...severityCounts.map((item) => item.count),
  );

  const statusCounts = STATUS_SLICES.map((item) => {
    const count = reports.filter((r) => r.status === item.key).length;
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return { ...item, count, pct };
  });

  // SVG Donut geometry
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  let cumulativeFraction = 0;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Severity Bar Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Reports by Severity
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Distribution across severity levels
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {total} total
          </span>
        </div>

        <div className="mt-5 space-y-3.5">
          {severityCounts.map((item) => {
            const widthPct =
              item.count > 0
                ? Math.max(8, Math.round((item.count / maxSeverityCount) * 100))
                : 0;
            return (
              <div key={item.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
                    <span
                      className={`h-2 w-2 rounded-full ${item.dotClass}`}
                      aria-hidden="true"
                    />
                    {item.label}
                  </span>
                  <span className="tabular-nums text-slate-500 dark:text-slate-400">
                    {item.count} ({item.pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${item.barClass}`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Status Donut Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Reports by Status
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Current resolution progress
          </p>
        </div>

        <div className="mt-4 flex flex-col items-center gap-6 sm:flex-row">
          <div className="relative h-32 w-32 shrink-0">
            <svg
              viewBox="0 0 112 112"
              className="h-full w-full -rotate-90"
              role="img"
              aria-label={`Bug reports by status: ${total} total`}
            >
              <circle
                cx="56"
                cy="56"
                r={radius}
                fill="none"
                strokeWidth="14"
                className="stroke-slate-100 dark:stroke-slate-800"
              />
              {total > 0 &&
                statusCounts.map((slice) => {
                  if (slice.count === 0) return null;
                  const fraction = slice.count / total;
                  const dashLength = fraction * circumference;
                  const dashOffset = -cumulativeFraction * circumference;
                  cumulativeFraction += fraction;

                  return (
                    <circle
                      key={slice.key}
                      cx="56"
                      cy="56"
                      r={radius}
                      fill="none"
                      stroke={slice.stroke}
                      strokeWidth="14"
                      strokeDasharray={`${dashLength} ${circumference}`}
                      strokeDashoffset={dashOffset}
                      strokeLinecap="butt"
                    />
                  );
                })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold text-slate-900 dark:text-white">
                {total}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Reports
              </span>
            </div>
          </div>

          <div className="grid w-full flex-1 grid-cols-2 gap-2.5">
            {statusCounts.map((item) => (
              <div
                key={item.key}
                className="rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                  <span
                    className={`h-2 w-2 rounded-full ${item.dotClass}`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </div>
                <p className="mt-1 text-base font-bold tabular-nums text-slate-900 dark:text-white">
                  {item.count}{' '}
                  <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                    ({item.pct}%)
                  </span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

