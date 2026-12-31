import React from 'react';
import { PORTION_SIZES, PortionSizeId } from '../utils/nutrition';

interface MealSummaryCardProps {
  calories: number;
  protein: number;
  carbs: number;
  fiber: number;
  portionSize: PortionSizeId;
  onPortionSizeChange: (size: PortionSizeId) => void;
}

export const MealSummaryCard: React.FC<MealSummaryCardProps> = ({
  calories,
  protein,
  carbs,
  fiber,
  portionSize,
  onPortionSizeChange,
}) => {
  return (
    <section className="fp-card p-5 sm:p-6" aria-label="Estimated meal summary">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-coral-100 text-base dark:bg-coral-900/50">
            ✨
          </span>
          <h2 className="font-display text-xl font-bold text-slate-800 dark:text-slate-100">
            Estimated Meal
          </h2>
        </div>
        <span className="fp-chip bg-citrus-50 text-citrus-800 dark:bg-citrus-900/50 dark:text-citrus-200">
          Proportions
        </span>
      </div>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        Live estimate from your plate split and portion size
      </p>

      <div
        role="group"
        aria-label="Meal summary portion size"
        className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-sand-100 p-1 dark:bg-slate-800"
      >
        {PORTION_SIZES.map((option) => {
          const active = portionSize === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onPortionSizeChange(option.id)}
              aria-pressed={active}
              className={`rounded-lg py-1.5 text-xs font-bold transition ${
                active
                  ? 'bg-white text-leaf-800 shadow-sm dark:bg-slate-700 dark:text-leaf-200'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {option.label}{' '}
              <span className="text-[10px] font-medium opacity-70">{option.sub}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-citrus-50 p-3.5 dark:bg-citrus-900/30">
          <div className="text-2xl font-bold text-citrus-800 dark:text-citrus-200">
            {Math.round(calories)}
          </div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-citrus-700 dark:text-citrus-300">
            Calories (kcal)
          </div>
        </div>
        <div className="rounded-2xl bg-sky-50 p-3.5 dark:bg-sky-900/30">
          <div className="text-2xl font-bold text-sky-800 dark:text-sky-200">
            {Math.round(protein)}g
          </div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-300">
            Protein
          </div>
        </div>
        <div className="rounded-2xl bg-leaf-50 p-3.5 dark:bg-leaf-900/30">
          <div className="text-2xl font-bold text-leaf-800 dark:text-leaf-200">
            {Math.round(fiber)}g
          </div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-leaf-700 dark:text-leaf-300">
            Fiber
          </div>
        </div>
        <div className="rounded-2xl bg-coral-50 p-3.5 dark:bg-coral-900/30">
          <div className="text-2xl font-bold text-coral-800 dark:text-coral-200">
            {Math.round(carbs)}g
          </div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-coral-700 dark:text-coral-300">
            Carbs
          </div>
        </div>
      </div>
    </section>
  );
};
