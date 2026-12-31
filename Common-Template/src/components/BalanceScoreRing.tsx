import React from 'react';

interface BalanceScoreRingProps {
  score: number;
  mealLabel: string;
  dietLabel: string;
}

export const BalanceScoreRing: React.FC<BalanceScoreRingProps> = ({
  score,
  mealLabel,
  dietLabel,
}) => {
  const r = 44;
  const circumference = 2 * Math.PI * r;
  const tone =
    score >= 95
      ? { text: 'text-leaf-700 dark:text-leaf-300', label: 'Ideal balance! 🎉' }
      : score >= 80
      ? { text: 'text-leaf-700 dark:text-leaf-300', label: 'Nearly there!' }
      : score >= 60
      ? { text: 'text-citrus-700 dark:text-citrus-300', label: 'Good start' }
      : { text: 'text-coral-700 dark:text-coral-300', label: 'Keep tuning' };

  return (
    <div className="mt-4 flex items-center gap-4 rounded-2xl bg-gradient-to-br from-leaf-50/90 via-white to-citrus-50/80 p-4 dark:from-slate-800 dark:via-slate-800/80 dark:to-slate-700/60">
      <div className="relative h-24 w-24 shrink-0" role="img" aria-label={`Plate Balance Score ${score} percent`}>
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          <defs>
            <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4a9267" />
              <stop offset="100%" stopColor="#f0ae41" />
            </linearGradient>
          </defs>
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke="#ece6da"
            strokeWidth="8"
            className="dark:hidden"
          />
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke="#334155"
            strokeWidth="8"
            className="hidden dark:block"
          />
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke="url(#scoreGradient)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - score / 100)}
            className="transition-[stroke-dashoffset] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`font-display text-2xl font-bold leading-none ${tone.text}`}>
            {score}%
          </span>
          <span className="mt-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            score
          </span>
        </div>
      </div>
      <div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-leaf-700 dark:text-leaf-300">
          Plate Balance Score
        </span>
        <p className="mt-1 font-display text-lg font-bold text-slate-800 dark:text-slate-100">
          {tone.label}
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Measured against <strong>{mealLabel}</strong> + <strong>{dietLabel}</strong> targets
        </p>
      </div>
    </div>
  );
};
