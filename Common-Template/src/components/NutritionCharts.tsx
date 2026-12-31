import React, { useMemo } from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import { FOOD_GROUPS } from '../data/foods';
import { MACRO_GUIDELINES, STANDARD_GUIDELINES } from '../data/plans';
import { GroupPercentages } from '../utils/portions';
import { NutritionTotals, macroShares } from '../utils/nutrition';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

interface NutritionChartsProps {
  percentages: GroupPercentages;
  totals: NutritionTotals;
  dark: boolean;
}

export const NutritionCharts: React.FC<NutritionChartsProps> = ({
  percentages,
  totals,
  dark,
}) => {
  const shares = macroShares(totals);
  const textColor = dark ? '#e2e8f0' : '#334155';
  const gridColor = dark ? 'rgba(148, 163, 184, 0.2)' : 'rgba(100, 116, 139, 0.12)';

  const doughnutData = useMemo(
    () => ({
      labels: MACRO_GUIDELINES.map((m) => m.label),
      datasets: [
        {
          data: [shares.carbs, shares.protein, shares.fat],
          backgroundColor: MACRO_GUIDELINES.map((m) => m.color),
          borderColor: dark ? '#1e293b' : '#ffffff',
          borderWidth: 3,
          hoverOffset: 6,
        },
      ],
    }),
    [shares.carbs, shares.protein, shares.fat, dark]
  );

  const barData = useMemo(
    () => ({
      labels: FOOD_GROUPS.map((g) => g.shortName),
      datasets: [
        {
          label: 'Your plate (%)',
          data: FOOD_GROUPS.map((g) => percentages[g.id]),
          backgroundColor: FOOD_GROUPS.map((g) => g.hexDeep),
          borderRadius: 6,
          borderSkipped: false as const,
        },
        {
          label: 'Standard guide (%)',
          data: FOOD_GROUPS.map((g) => STANDARD_GUIDELINES[g.id]),
          backgroundColor: dark ? 'rgba(226, 232, 240, 0.35)' : 'rgba(148, 163, 184, 0.35)',
          borderRadius: 6,
          borderSkipped: false as const,
        },
      ],
    }),
    [percentages, dark]
  );

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-2">
      {/* Macronutrient doughnut */}
      <section className="fp-card p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-leaf-600 dark:text-leaf-300">
              Macro distribution
            </span>
            <h3 className="mt-1 font-display text-xl font-bold text-slate-800 dark:text-slate-100">
              Carbs · Protein · Fats
            </h3>
          </div>
          <span className="text-2xl">🍩</span>
        </div>
        <div className="mx-auto mt-4 h-60 w-60 sm:h-64 sm:w-64">
          <Doughnut
            data={doughnutData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              cutout: '66%',
              plugins: {
                legend: {
                  position: 'bottom',
                  labels: { color: textColor, usePointStyle: true, boxWidth: 8, padding: 16, font: { size: 12 } },
                },
                tooltip: {
                  callbacks: { label: (ctx) => ` ${ctx.label}: ${ctx.parsed}% of calories` },
                },
              },
            }}
          />
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          {MACRO_GUIDELINES.map((m, idx) => {
            const value = [shares.carbs, shares.protein, shares.fat][idx];
            const good = value >= m.min && value <= m.max;
            return (
              <div
                key={m.key}
                className="rounded-xl bg-sand-50 px-2 py-2 dark:bg-slate-800"
              >
                <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                  {value}%
                </div>
                <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                  {m.label} · {m.min}–{m.max}%
                </div>
                <div className={`text-[10px] font-bold ${good ? 'text-leaf-600 dark:text-leaf-300' : 'text-citrus-700 dark:text-citrus-300'}`}>
                  {good ? 'in range' : 'adjust'}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Compare to guidelines */}
      <section className="fp-card p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-leaf-600 dark:text-leaf-300">
              Guideline comparison
            </span>
            <h3 className="mt-1 font-display text-xl font-bold text-slate-800 dark:text-slate-100">
              Your Plate vs. Standard Guide
            </h3>
          </div>
          <span className="text-2xl">📊</span>
        </div>
        <div className="mt-4 h-64 w-full">
          <Bar
            data={barData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: 'bottom',
                  labels: { color: textColor, usePointStyle: true, boxWidth: 8, padding: 16, font: { size: 12 } },
                },
                tooltip: { callbacks: { label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y}%` } },
              },
              scales: {
                x: {
                  ticks: { color: textColor, font: { size: 11 } },
                  grid: { display: false },
                },
                y: {
                  beginAtZero: true,
                  max: 60,
                  ticks: { color: textColor, stepSize: 15, callback: (v) => `${v}%` },
                  grid: { color: gridColor },
                },
              },
            }}
          />
        </div>
        <p className="mt-3 rounded-xl bg-sky-50/80 p-3 text-[11px] leading-relaxed text-slate-600 dark:bg-sky-900/30 dark:text-slate-300">
          <strong>Standard guide:</strong> half the plate from vegetables &amp; fruit, a quarter
          whole grains, a quarter lean protein, plus a dairy or healthy-fat side. Values are
          educational estimates, not medical advice.
        </p>
      </section>
    </div>
  );
};
