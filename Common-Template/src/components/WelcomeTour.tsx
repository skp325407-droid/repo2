import React, { useEffect, useState } from 'react';

const STEPS = [
  {
    target: 'customize',
    icon: '🎛️',
    title: '1. Customize your proportions',
    body: 'Pick a meal type and diet, then drag the five sliders. Lock any group you want to keep fixed — the rest rebalance to 100%.',
  },
  {
    target: 'plate',
    icon: '🍽️',
    title: '2. Build your visual plate',
    body: 'Tap floating + badges, drag foods from the quick tray onto a wedge, or tap a food on the plate to remove it.',
  },
  {
    target: 'breakdown',
    icon: '📊',
    title: '3. Watch your score & insights',
    body: 'Your Plate Balance Score, target markers, benefits, and nutrition estimates update live as you build.',
  },
];

export const TOUR_KEY = 'freshplate-tour-v1';

interface WelcomeTourProps {
  onFinish: () => void;
}

export const WelcomeTour: React.FC<WelcomeTourProps> = ({ onFinish }) => {
  const [step, setStep] = useState(0);
  const [box, setBox] = useState<{ top: number; left: number; width: number } | null>(null);

  useEffect(() => {
    const current = STEPS[step];
    const el = document.querySelector<HTMLElement>(`[data-tour="${current.target}"]`);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const update = () => {
      const rect = el.getBoundingClientRect();
      const width = Math.min(360, window.innerWidth - 32);
      const left = Math.max(16, Math.min(window.innerWidth - width - 16, rect.left + rect.width / 2 - width / 2));
      const below = rect.bottom + 14;
      const top = below + 220 > window.innerHeight ? Math.max(16, rect.top - 226) : below;
      setBox({ top, left, width });
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [step]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFinish();
      if (e.key === 'ArrowRight') setStep((s) => Math.min(STEPS.length - 1, s + 1));
      if (e.key === 'ArrowLeft') setStep((s) => Math.max(0, s - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onFinish]);

  const current = STEPS[step];

  return (
    <div className="fixed inset-0 z-[60] bg-slate-900/35 backdrop-blur-[2px]">
      {box && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tour-title"
          className="fp-slide-up fixed rounded-2xl border border-leaf-200 bg-white p-5 shadow-2xl dark:border-leaf-700 dark:bg-slate-900"
          style={{ top: box.top, left: box.left, width: box.width }}
        >
          <div className="flex items-start justify-between gap-3">
            <span className="text-2xl">{current.icon}</span>
            <button
              type="button"
              onClick={onFinish}
              aria-label="Skip tour"
              className="rounded-lg px-2 py-1 text-xs font-bold text-slate-400 transition hover:bg-sand-100 hover:text-slate-700 dark:hover:bg-slate-800"
            >
              Skip
            </button>
          </div>
          <h3
            id="tour-title"
            className="mt-2 font-display text-lg font-bold text-slate-900 dark:text-slate-100"
          >
            {current.title}
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {current.body}
          </p>
          <div className="mt-4 flex items-center justify-between">
            <div className="flex gap-1.5">
              {STEPS.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all ${
                    i === step ? 'w-5 bg-leaf-600' : 'w-1.5 bg-sand-300 dark:bg-slate-700'
                  }`}
                />
              ))}
            </div>
            <div className="flex gap-2">
              {step > 0 && (
                <button
                  type="button"
                  onClick={() => setStep((s) => s - 1)}
                  className="rounded-lg px-3 py-1.5 text-xs font-bold text-slate-500 hover:bg-sand-100 dark:text-slate-400 dark:hover:bg-slate-800"
                >
                  Back
                </button>
              )}
              <button
                type="button"
                onClick={() => (step === STEPS.length - 1 ? onFinish() : setStep((s) => s + 1))}
                className="fp-btn bg-leaf-600 px-3.5 py-1.5 text-xs text-white hover:bg-leaf-700 focus-visible:ring-leaf-200"
              >
                {step === STEPS.length - 1 ? 'Start building ✨' : 'Next →'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
