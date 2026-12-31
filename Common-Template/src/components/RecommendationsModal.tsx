import React, { useEffect, useMemo } from 'react';
import { DIETS, DietId, RECOMMENDATIONS, MealRecommendation, computeBalanceScore } from '../data/plans';
import { GroupPercentages } from '../utils/portions';

interface RecommendationsModalProps {
  open: boolean;
  percentages: GroupPercentages;
  diet: DietId;
  onClose: () => void;
  onPick: (rec: MealRecommendation) => void;
}

export const RecommendationsModal: React.FC<RecommendationsModalProps> = ({
  open,
  percentages,
  diet,
  onClose,
  onPick,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const suggestions = useMemo(() => {
    return [...RECOMMENDATIONS]
      .map((rec) => ({
        rec,
        match: computeBalanceScore(percentages, rec.target),
        dietBonus: rec.diets.includes(diet) ? 4 : 0,
      }))
      .sort((a, b) => b.match + b.dietBonus - (a.match + a.dietBonus))
      .slice(0, 4);
  }, [percentages, diet]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="rec-title"
        onClick={(e) => e.stopPropagation()}
        className="fp-slide-up max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900 sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="fp-chip bg-leaf-50 text-leaf-800 dark:bg-leaf-900/60 dark:text-leaf-200">
              <span className="h-1.5 w-1.5 rounded-full bg-leaf-500" />
              Matched to your plate
            </span>
            <h2
              id="rec-title"
              className="mt-3 font-display text-2xl font-bold text-slate-900 dark:text-slate-100 sm:text-3xl"
            >
              Meal Recommendations
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Real-world meals ranked by how closely they match your current ratios
              {diet !== 'balanced' ? ` and ${DIETS.find((d) => d.id === diet)?.label} preference` : ''}.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close meal recommendations"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sand-100 text-lg text-slate-500 transition hover:bg-coral-50 hover:text-coral-600 dark:bg-slate-800 dark:text-slate-300"
          >
            ×
          </button>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {suggestions.map(({ rec, match }) => {
            const pct = Math.min(100, match + (rec.diets.includes(diet) ? 4 : 0));
            return (
              <div
                key={rec.id}
                className="flex flex-col justify-between rounded-2xl border border-sand-200 bg-sand-50/60 p-4 transition hover:shadow-soft dark:border-slate-700 dark:bg-slate-800/60"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-3xl">{rec.emoji}</span>
                    <span className="fp-chip bg-leaf-100 text-leaf-800 dark:bg-leaf-900/60 dark:text-leaf-200">
                      {Math.min(99, pct)}% match
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-slate-800 dark:text-slate-100">
                    {rec.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {rec.description}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {rec.diets.map((d) => (
                      <span
                        key={d}
                        className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                      >
                        {DIETS.find((x) => x.id === d)?.label}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onPick(rec)}
                  className="fp-btn mt-4 w-full bg-leaf-600 py-2 text-xs text-white hover:bg-leaf-700 focus-visible:ring-leaf-200"
                >
                  Load this meal
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
