import React from 'react';
import { GroupPercentages } from '../utils/portions';
import { DietId } from '../data/plans';

interface BenefitItem {
  tone: 'good' | 'warn' | 'info';
  title: string;
  text: string;
}

export function buildFeedback(
  percentages: GroupPercentages,
  score: number,
  diet: DietId
): BenefitItem[] {
  const items: BenefitItem[] = [];
  const produce = percentages.vegetables + percentages.fruits;
  const protein = percentages.protein;

  if (produce >= 45) {
    items.push({
      tone: 'good',
      title: 'High Fiber & Micronutrients',
      text: `${produce}% veggies + fruit brings fiber, vitamin C and antioxidants.`,
    });
  } else if (percentages.vegetables < 20) {
    items.push({
      tone: 'warn',
      title: 'Add more colorful vegetables',
      text: 'Veggies should cover roughly a third to half of your plate.',
    });
  } else {
    items.push({
      tone: 'info',
      title: 'Room for more produce',
      text: `Bump veggies + fruit toward 45% for extra fiber (currently ${produce}%).`,
    });
  }

  if (protein < 15) {
    items.push({
      tone: 'warn',
      title: 'Add more protein for satiety',
      text: `Protein is at ${protein}% — a lean source helps keep you full longer.`,
    });
  } else if (protein >= 30) {
    items.push({
      tone: 'good',
      title: 'Protein-Powered',
      text: `${protein}% protein supports muscle repair and steady energy.`,
    });
  } else {
    items.push({
      tone: 'good',
      title: 'Balanced Protein',
      text: `${protein}% protein fits a steady, satisfying meal.`,
    });
  }

  if (percentages.grains > 35) {
    items.push({
      tone: 'warn',
      title: 'Ease back on grains',
      text: 'Large grain portions can crowd out veg and protein; choose whole grains.',
    });
  }
  if (percentages.dairy < 5 && diet !== 'keto') {
    items.push({
      tone: 'info',
      title: 'Don’t forget calcium or healthy fats',
      text: 'A small dairy or plant-based alternative rounds out the plate.',
    });
  }
  if (score >= 95) {
    items.push({
      tone: 'good',
      title: 'Ideal Balance Reached!',
      text: 'Your plate closely matches the recommended ratio — enjoy your meal.',
    });
  }
  return items.slice(0, 4);
}

const TONES = {
  good: {
    wrap: 'border-leaf-100 bg-leaf-50/80 dark:border-leaf-800/60 dark:bg-leaf-900/30',
    badge: 'bg-leaf-600 text-white',
    icon: '✓',
  },
  warn: {
    wrap: 'border-coral-100 bg-coral-50/80 dark:border-coral-800/60 dark:bg-coral-900/30',
    badge: 'bg-coral-600 text-white',
    icon: '!',
  },
  info: {
    wrap: 'border-sky-100 bg-sky-50/80 dark:border-sky-800/60 dark:bg-sky-900/30',
    badge: 'bg-sky-600 text-white',
    icon: 'i',
  },
};

export const BenefitsFeedback: React.FC<{
  percentages: GroupPercentages;
  score: number;
  diet: DietId;
}> = ({ percentages, score, diet }) => {
  const items = buildFeedback(percentages, score, diet);
  return (
    <div className="mt-5 border-t border-sand-100 pt-4 dark:border-slate-700">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-citrus-100 text-base dark:bg-citrus-900/50">
          💡
        </span>
        <h3 className="font-display text-lg font-bold text-slate-800 dark:text-slate-100">
          Key Benefits &amp; Tips
        </h3>
      </div>
      <div className="mt-3 space-y-2" aria-live="polite">
        {items.map((item) => {
          const tone = TONES[item.tone];
          return (
            <div key={item.title} className={`flex gap-2.5 rounded-xl border p-3 ${tone.wrap}`}>
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold ${tone.badge}`}
              >
                {tone.icon}
              </span>
              <div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{item.title}</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.text}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
