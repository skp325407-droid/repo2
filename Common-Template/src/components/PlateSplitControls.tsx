import React from 'react';
import { FOOD_GROUPS, FoodGroupId } from '../data/foods';
import { GroupPercentages } from '../utils/portions';

interface PlateSplitControlsProps {
  percentages: GroupPercentages;
  onChange: (group: FoodGroupId, value: number) => void;
  onAutoSplit: () => void;
}

export const PlateSplitControls: React.FC<PlateSplitControlsProps> = ({
  percentages,
  onChange,
  onAutoSplit,
}) => {
  return (
    <section className="fp-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-leaf-100 text-base">
            🍰
          </span>
          <h2 className="font-display text-xl font-bold text-slate-800">Plate Split</h2>
        </div>
        <span className="fp-chip bg-leaf-50 text-leaf-800">Total 100%</span>
      </div>
      <p className="mt-1 text-xs text-slate-500">
        Move a slider to resize wedges live — the rest rebalance automatically.
      </p>

      <div className="mt-4 space-y-3">
        {FOOD_GROUPS.map((group) => (
          <div key={group.id}>
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor={`split-${group.id}`}
                className="flex items-center gap-1.5 font-bold text-slate-700"
              >
                <span className="text-sm">{group.emoji}</span>
                {group.name}
              </label>
              <span className={`font-bold ${group.text}`}>{percentages[group.id]}%</span>
            </div>
            <input
              id={`split-${group.id}`}
              type="range"
              min={0}
              max={70}
              value={percentages[group.id]}
              onChange={(e) => onChange(group.id, Number(e.target.value))}
              className="mt-1.5 h-2 w-full cursor-pointer appearance-none rounded-full bg-sand-200 accent-leaf-600"
              style={{ accentColor: group.hexDeep }}
            />
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onAutoSplit}
        className="fp-btn mt-4 w-full border border-sand-200 bg-sand-50 text-xs text-slate-600 hover:border-leaf-300 hover:bg-leaf-50 hover:text-leaf-700 focus-visible:ring-leaf-200"
      >
        <span>🔄</span> Auto-split from plate contents
      </button>
    </section>
  );
};
