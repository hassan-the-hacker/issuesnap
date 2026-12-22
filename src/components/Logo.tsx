interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export function Logo({ size = 'md', showTagline = false }: LogoProps) {
  const iconSize = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';
  const textSize =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <circle cx="32" cy="32" r="24" stroke="#2563EB" strokeWidth="5" />
        <path
          d="M32 4V14M32 50V60M4 32H14M50 32H60"
          stroke="#2563EB"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <ellipse
          cx="32"
          cy="35"
          rx="9"
          ry="11"
          className="fill-slate-900 dark:fill-slate-100"
        />
        <circle
          cx="32"
          cy="22"
          r="5"
          className="fill-slate-900 dark:fill-slate-100"
        />
        <path
          d="M23 28L18 24M41 28L46 24M23 35H16M41 35H48M24 42L19 47M40 42L45 47"
          className="stroke-slate-900 dark:stroke-slate-100"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M32 27V45"
          className="stroke-slate-50 dark:stroke-slate-900"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span className={`${textSize} font-bold tracking-tight`}>
          <span className="text-slate-900 dark:text-white">Issue</span>
          <span className="text-blue-600 dark:text-blue-400">Snap</span>
        </span>
        {showTagline && (
          <span className="mt-1 text-[11px] font-medium tracking-wide text-slate-500 dark:text-slate-400">
            Report &bull; Track &bull; Resolve
          </span>
        )}
      </span>
    </span>
  );
}
