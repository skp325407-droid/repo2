import React from 'react';
import { FOOD_GROUPS, FoodGroupId } from '../data/foods';
import { DIETS, DietId, MEAL_TYPES, MealTypeId } from '../data/plans';
import { GroupPercentages, LockedGroups } from '../utils/portions';

interface CustomizationPanelProps {
  percentages: GroupPercentages;
  target: GroupPercentages;
  mealType: MealTypeId;
  diet: DietId;
  locks: LockedGroups;
  onMealTypeChange: (meal: MealTypeId) => void;
  onDietChange: (diet: DietId) => void;
  onSliderChange: (group: FoodGroupId, value: number) => void;
  onToggleLock: (group: FoodGroupId) => void;
  onResetIdeal: () => void;
  onAutoSplit: () => void;
}

export const CustomizationPanel: React.FC<CustomizationPanelProps> = ({
  percentages,
  target,
  mealType,
  diet,
  locks,
  onMealTypeChange,
  onDietChange,
  onSliderChange,
  onToggleLock,
  onResetIdeal,
  onAutoSplit,
}) => {
  const lockedCount = FOOD_GROUPS.filter((g) => locks[g.id]).length;

  return (
    <section className="fp-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-leaf-100 text-base dark:bg-leaf-900/50">
            🍰
          </span>
          <h2 className="font-display text-xl font-bold text-slate-800 dark:text-slate-100">
            Portion Controls
          </h2>
        </div>
        <span className="fp-chip bg-leaf-50 text-leaf-800 dark:bg-leaf-900/60 dark:text-leaf-200">
          Total 100%
        </span>
      </div>

      {/* Meal type segmented control */}
      <div className="mt-4">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Meal type
        </span>
        <div
          role="group"
          aria-label="Meal type"
          className="mt-2 grid grid-cols-4 gap-1 rounded-2xl bg-sand-100 p-1 dark:bg-slate-800"
        >
          {MEAL_TYPES.map((m) => {
            const active = mealType === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onMealTypeChange(m.id)}
                aria-pressed={active}
                title={m.description}
                className={`rounded-xl px-1 py-2 text-center transition duration-200 ${
                  active
                    ? 'bg-white text-leaf-800 shadow-sm ring-1 ring-leaf-200 dark:bg-slate-700 dark:text-leaf-200 dark:ring-leaf-700'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                <span className="block text-base leading-none">{m.emoji}</span>
                <span className="mt-1 block text-[11px] font-bold">{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dietary preference pills */}
      <div className="mt-4">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Dietary preference
        </span>
        <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Dietary preference">
          {DIETS.map((d) => {
            const active = diet === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => onDietChange(d.id)}
                aria-pressed={active}
                title={d.description}
                className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition duration-200 ${
                  active
                    ? 'bg-leaf-600 text-white shadow-sm shadow-leaf-200'
                    : 'border border-sand-200 bg-white text-slate-600 hover:border-leaf-300 hover:text-leaf-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-leaf-600'
                }`}
              >
                <span className="mr-1">{d.emoji}</span>
                {d.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5 synchronized sliders */}
      <div className="mt-5 border-t border-sand-100 pt-4 dark:border-slate-700">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Plate proportions
          </span>
          <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">
            {lockedCount > 0 ? `${lockedCount} locked · ` : ''}▏= target
          </span>
        </div>

        <div className="mt-3 space-y-3.5">
          {FOOD_GROUPS.map((group) => {
            const value = percentages[group.id];
            const targetValue = target[group.id];
            const locked = locks[group.id];
            const delta = value - targetValue;
            return (
              <div key={group.id}>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <label
                    htmlFor={`split-${group.id}`}
                    className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200"
                  >
                    <span className="text-base leading-none">{group.emoji}</span>
                    {group.name}
                  </label>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[10px] font-semibold ${
                        Math.abs(delta) <= 3
                          ? 'text-leaf-600 dark:text-leaf-300'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      goal {targetValue}%
                    </span>
                    <span className={`w-9 text-right font-extrabold ${group.text} dark:text-slate-100`}>
                      {value}%
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleLock(group.id)}
                      aria-pressed={locked}
                      aria-label={`${locked ? 'Unlock' : 'Lock'} ${group.name} percentage`}
                      title={locked ? `Unlock ${group.name}` : `Lock ${group.name} percentage`}
                      className={`flex h-6 w-6 items-center justify-center rounded-lg text-xs transition focus-visible:ring-2 focus-visible:ring-leaf-400 ${
                        locked
                          ? 'bg-slate-800 text-white dark:bg-leaf-500'
                          : 'bg-sand-100 text-slate-400 hover:text-slate-700 dark:bg-slate-700 dark:text-slate-400 dark:hover:text-slate-100'
                      }`}
                    >
                      {locked ? '🔒' : '🔓'}
                    </button>
                  </div>
                </div>
                <div className="relative mt-1.5 flex items-center">
                  <input
                    id={`split-${group.id}`}
                    type="range"
                    min={0}
                    max={70}
                    value={value}
                    onChange={(e) => onSliderChange(group.id, Number(e.target.value))}
                    aria-label={`${group.name} plate percentage`}
                    aria-valuetext={`${value} percent, target ${targetValue} percent${
                      locked ? ', locked' : ''
                    }`}
                    className="fp-range w-full"
                    style={
                      {
                        '--fill': `${(value / 70) * 100}%`,
                        '--fill-color': group.hexDeep,
                      } as React.CSSProperties
                    }
                  />
                  <span
                    aria-hidden="true"
                    title={`Recommended: ${targetValue}%`}
                    className="pointer-events-none absolute top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-slate-800/70 dark:bg-white/80"
                    style={{ left: `calc(${(targetValue / 70) * 100}% * 0.94 + 3%)` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={onResetIdeal}
            className="fp-btn bg-leaf-600 text-xs text-white shadow-sm shadow-leaf-200 hover:bg-leaf-700 focus-visible:ring-leaf-200"
          >
            <span>✨</span> Reset to Ideal Plate
          </button>
          <button
            type="button"
            onClick={onAutoSplit}
            className="fp-btn border border-sand-200 bg-sand-50 text-xs text-slate-700 hover:border-leaf-300 hover:bg-leaf-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-leaf-600"
          >
            <span>🔄</span> Auto-split from foods
          </button>
        </div>
      </div>
    </section>
  );
};
