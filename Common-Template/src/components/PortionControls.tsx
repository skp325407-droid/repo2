import React from 'react';
import { FOOD_GROUPS, FoodGroupId } from '../data/foods';
import { PORTION_SIZES, PortionSizeId } from '../utils/nutrition';

interface PortionControlsProps {
  counts: Record<FoodGroupId, number>;
  portionSize: PortionSizeId;
  onPortionSizeChange: (size: PortionSizeId) => void;
  onIncrement: (group: FoodGroupId) => void;
  onDecrement: (group: FoodGroupId) => void;
}

export const PortionControls: React.FC<PortionControlsProps> = ({
  counts,
  portionSize,
  onPortionSizeChange,
  onIncrement,
  onDecrement,
}) => {
  return (
    <section className="fp-card p-5">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-100 text-base dark:bg-sky-900/50">
          🍴
        </span>
        <h2 className="font-display text-xl font-bold text-slate-800 dark:text-slate-100">
          Serving Size &amp; Counts
        </h2>
      </div>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        Scale the whole meal or fine-tune servings per group.
      </p>

      {/* Small / Medium / Large */}
      <div className="mt-4">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Portion size
        </span>
        <div
          role="group"
          aria-label="Portion size"
          className="mt-2 grid grid-cols-3 gap-1.5 rounded-2xl bg-sand-100 p-1 dark:bg-slate-800"
        >
          {PORTION_SIZES.map((option) => {
            const active = portionSize === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onPortionSizeChange(option.id)}
                aria-pressed={active}
                className={`rounded-xl px-1 py-2 text-center transition duration-200 ${
                  active
                    ? 'bg-white text-leaf-800 shadow-sm ring-1 ring-leaf-200 dark:bg-slate-700 dark:text-leaf-200 dark:ring-leaf-700'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                <span className="block text-xs font-bold">{option.label}</span>
                <span className="block text-[10px] opacity-70">{option.sub}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Per-group steppers */}
      <div className="mt-4 space-y-2.5">
        {FOOD_GROUPS.map((group) => {
          const count = counts[group.id];
          const inRange = count >= group.targetMin && count <= group.targetMax;
          return (
            <div
              key={group.id}
              className="flex items-center gap-2.5 rounded-xl border border-sand-200/70 bg-white/80 px-3 py-2 dark:border-slate-700 dark:bg-slate-800/70"
            >
              <span className="text-lg leading-none">{group.emoji}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-bold text-slate-700 dark:text-slate-200">
                  {group.shortName}
                </span>
                <span className="block text-[10px] text-slate-400 dark:text-slate-500">
                  target {group.targetMin}–{group.targetMax}
                </span>
              </span>
              <div className="flex items-center gap-1 rounded-lg bg-sand-100 p-0.5 dark:bg-slate-700">
                <button
                  type="button"
                  onClick={() => onDecrement(group.id)}
                  disabled={count === 0}
                  aria-label={`Remove one ${group.shortName} serving`}
                  className="flex h-6 w-6 items-center justify-center rounded-md text-sm font-bold text-slate-500 transition hover:bg-white hover:text-coral-600 disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-600"
                >
                  −
                </button>
                <span
                  className={`w-5 text-center text-xs font-bold ${
                    inRange ? 'text-leaf-700 dark:text-leaf-300' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {count}
                </span>
                <button
                  type="button"
                  onClick={() => onIncrement(group.id)}
                  aria-label={`Add one ${group.shortName} serving`}
                  className="flex h-6 w-6 items-center justify-center rounded-md text-sm font-bold text-slate-500 transition hover:bg-white hover:text-leaf-700 dark:text-slate-300 dark:hover:bg-slate-600"
                >
                  +
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
