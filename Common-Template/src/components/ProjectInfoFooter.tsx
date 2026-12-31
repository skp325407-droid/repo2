import React, { useEffect, useState } from 'react';

const META = 'Department: BCA • Year: II • Project: Food Group Plate Builder';

export const ProjectInfoFooter: React.FC = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <>
      {/* Sleek bottom pill */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3">
        <div className="pointer-events-auto flex max-w-full items-center gap-2.5 rounded-full border border-white/90 bg-white/90 py-1.5 pl-4 pr-1.5 shadow-[0_10px_35px_rgba(45,95,67,0.16)] backdrop-blur-lg dark:border-slate-700 dark:bg-slate-900/95">
          <span className="h-2 w-2 shrink-0 rounded-full bg-leaf-500" />
          <span className="truncate text-[11px] font-semibold text-slate-700 dark:text-slate-200 sm:text-xs">
            {META}
          </span>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-haspopup="dialog"
            className="fp-btn shrink-0 rounded-full bg-leaf-600 px-3 py-1.5 text-[11px] text-white shadow-sm hover:bg-leaf-700 focus-visible:ring-leaf-200 sm:text-xs"
          >
            <span>Project Info</span>
            <svg
              className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m6 15 6-6 6 6" />
            </svg>
          </button>
        </div>
      </div>

      {/* Project overview modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-info-title"
            onClick={(e) => e.stopPropagation()}
            className="fp-slide-up w-full max-w-2xl rounded-3xl border border-white bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900 sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="fp-chip bg-leaf-50 text-leaf-800 dark:bg-leaf-900/60 dark:text-leaf-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-leaf-500" />
                  BCA Year II • Food &amp; Nutrition
                </span>
                <h2
                  id="project-info-title"
                  className="mt-3 font-display text-2xl font-bold text-slate-900 dark:text-slate-100 sm:text-3xl"
                >
                  Food Group Plate Builder
                </h2>
                <p className="mt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {META}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close project overview"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sand-100 text-lg text-slate-600 transition hover:bg-coral-50 hover:text-coral-600 dark:bg-slate-800 dark:text-slate-300"
              >
                ×
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-coral-100 bg-coral-50/70 p-4 dark:border-coral-900/60 dark:bg-coral-900/25 sm:p-5">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🧩</span>
                  <h3 className="text-sm font-bold text-coral-900 dark:text-coral-200">
                    Problem Description
                  </h3>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300 sm:text-[13px]">
                  Many students and young adults find it hard to plan balanced meals. Conflicting
                  diet advice, limited nutrition knowledge, and busy routines often lead to meals
                  that skip entire food groups or rely heavily on processed foods. Conventional
                  diet trackers feel clinical and demand tedious logging, so people rarely use them
                  consistently.
                </p>
              </div>

              <div className="rounded-2xl border border-leaf-100 bg-leaf-50/70 p-4 dark:border-leaf-900/60 dark:bg-leaf-900/25 sm:p-5">
                <div className="flex items-center gap-2">
                  <span className="text-xl">💡</span>
                  <h3 className="text-sm font-bold text-leaf-900 dark:text-leaf-200">
                    Solution Overview
                  </h3>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300 sm:text-[13px]">
                  PlateBuilder turns food-group guidance into a quick, visual experience. Users
                  tap or drag foods onto a color-coded plate, fine-tune portions, and watch a live
                  balance score and nutrition breakdown update instantly. Dietary filters, meal
                  presets, and saved plates make healthy planning practical instead of a chore.
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-sand-50 px-4 py-3 dark:bg-slate-800">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Built with HTML5 · Tailwind CSS · React + TypeScript · Chart.js
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="fp-btn bg-leaf-600 px-4 py-2 text-xs text-white hover:bg-leaf-700 focus-visible:ring-leaf-200"
              >
                Back to builder
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
