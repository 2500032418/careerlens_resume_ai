import { useId } from 'react';

export function ScoreRing({
  score = 0,
  size = 160,
  strokeWidth = 12,
  dark = false,
  label = 'Match Score',
  sublabel = '',
}) {
  const gradId = useId();
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const [startColor, endColor] =
    clamped >= 80
      ? ['#10B981', '#06B6D4']
      : clamped >= 65
      ? ['#3B82F6', '#06B6D4']
      : clamped >= 50
      ? ['#F59E0B', '#F97316']
      : ['#EF4444', '#F43F5E'];

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${label}: ${clamped} percent`}
    >
      <svg width={size} height={size} className="-rotate-90 overflow-visible">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={startColor} />
            <stop offset="100%" stopColor={endColor} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={dark ? 'rgba(255,255,255,0.09)' : '#E2E8F0'}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            filter: dark ? `drop-shadow(0 0 8px ${startColor}66)` : 'none',
          }}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span
          className={`font-display font-extrabold leading-none tabular-nums ${
            size >= 140 ? 'text-4xl' : 'text-2xl'
          } ${dark ? 'text-white' : 'text-slate-900'}`}
        >
          {clamped}%
        </span>
        {label && (
          <span
            className={`mt-1.5 text-[11px] font-semibold uppercase tracking-wider ${
              dark ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            {label}
          </span>
        )}
        {sublabel && (
          <span className={`mt-0.5 text-[10px] ${dark ? 'text-slate-400' : 'text-slate-400'}`}>
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
