import React from 'react';
import { FOOD_GROUPS, FoodGroupId } from '../data/foods';

export const PORTION_OPTIONS = [
  { value: 0.75, label: 'Light', sub: '0.75×' },
  { value: 1, label: 'Standard', sub: '1×' },
  { value: 1.25, label: 'Generous', sub: '1.25×' },
  { value: 1.5, label: 'Large', sub: '1.5×' },
] as const;

interface PortionControlsProps {
  counts: Record<FoodGroupId, number>;
  portionScale: number;
  onPortionScaleChange: (scale: number) => void;
  onIncrement: (group: FoodGroupId) => void;
  onDecrement: (group: FoodGroupId) => void;
}

export const PortionControls: React.FC<PortionControlsProps> = ({
  counts,
  portionScale,
  onPortionScaleChange,
  onIncrement,
  onDecrement,
}) => {
  return (
    <section className="fp-card p-5">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-100 text-base">
          🍴
        </span>
        <h2 className="font-display text-xl font-bold text-slate-800">Portion Controls</h2>
      </div>
      <p className="mt-1 text-xs text-slate-500">
        Adjust serving size and fine-tune each food group.
      </p>

      {/* Portion size selector */}
      <div className="mt-4">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Serving size
        </span>
        <div className="mt-2 grid grid-cols-4 gap-1.5 rounded-2xl bg-sand-100/80 p-1">
          {PORTION_OPTIONS.map((option) => {
            const active = portionScale === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onPortionScaleChange(option.value)}
                className={`rounded-xl px-1 py-2 text-center transition ${
                  active
                    ? 'bg-white text-leaf-700 shadow-sm ring-1 ring-leaf-200'
                    : 'text-slate-500 hover:text-slate-700'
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
              className="flex items-center gap-2.5 rounded-xl border border-sand-200/70 bg-white/80 px-3 py-2"
            >
              <span className="text-lg leading-none">{group.emoji}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-bold text-slate-700">
                  {group.shortName}
                </span>
                <span className="block text-[10px] text-slate-400">
                  target {group.targetMin}–{group.targetMax}
                </span>
              </span>
              <div className="flex items-center gap-1 rounded-lg bg-sand-100 p-0.5">
                <button
                  type="button"
                  onClick={() => onDecrement(group.id)}
                  disabled={count === 0}
                  aria-label={`Remove one ${group.shortName} serving`}
                  className="flex h-6 w-6 items-center justify-center rounded-md text-sm font-bold text-slate-500 transition hover:bg-white hover:text-coral-600 disabled:opacity-40"
                >
                  −
                </button>
                <span
                  className={`w-5 text-center text-xs font-bold ${
                    inRange ? 'text-leaf-700' : 'text-slate-600'
                  }`}
                >
                  {count}
                </span>
                <button
                  type="button"
                  onClick={() => onIncrement(group.id)}
                  aria-label={`Add one ${group.shortName} serving`}
                  className="flex h-6 w-6 items-center justify-center rounded-md text-sm font-bold text-slate-500 transition hover:bg-white hover:text-leaf-700"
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
