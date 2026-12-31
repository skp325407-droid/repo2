import React from 'react';
import { FOOD_GROUPS, FoodGroupId } from '../data/foods';
import { GroupPercentages } from '../utils/portions';

interface TargetActualBarsProps {
  percentages: GroupPercentages;
  target: GroupPercentages;
}

export const TargetActualBars: React.FC<TargetActualBarsProps> = ({ percentages, target }) => {
  return (
    <div className="mt-5 space-y-3.5" aria-label="Target versus actual percentages">
      {FOOD_GROUPS.map((group) => {
        const actual = percentages[group.id];
        const goal = target[group.id];
        const delta = actual - goal;
        const aligned = Math.abs(delta) <= 3;
        return (
          <div key={group.id}>
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200">
                <span className="text-sm">{group.emoji}</span>
                {group.name}
              </span>
              <span className="font-bold text-slate-500 dark:text-slate-400">
                {actual}%{' '}
                <span className={aligned ? 'text-leaf-600 dark:text-leaf-300' : 'text-slate-400 dark:text-slate-500'}>
                  / goal {goal}%
                </span>
              </span>
            </div>
            <div className="relative mt-1.5 h-2.5 w-full overflow-visible rounded-full bg-sand-100 dark:bg-slate-700">
              <div
                className={`h-full rounded-full transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${group.solid}`}
                style={{ width: `${Math.min(100, actual)}%` }}
              />
              <span
                aria-hidden="true"
                title={`Target ${goal}%`}
                className="absolute w-0.5 -translate-x-1/2 rounded-full bg-slate-900/80 shadow-sm dark:bg-white/90"
                style={{ height: '18px', top: '-4px', left: `${Math.min(100, goal)}%` }}
              />
            </div>
          </div>
        );
      })}
      <p className="pt-1 text-[10px] font-medium text-slate-400 dark:text-slate-500">
        The vertical marker shows your recommended target for each group.
      </p>
    </div>
  );
};
