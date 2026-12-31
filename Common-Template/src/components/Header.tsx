import React from 'react';

export const NAV_TABS = [
  { id: 'builder', label: 'Plate Builder', icon: '🍽️' },
  { id: 'pantry', label: 'Food Database', icon: '🧺' },
  { id: 'balance', label: 'Meal Balance', icon: '⚖️' },
  { id: 'insights', label: 'Nutrition Insights', icon: '📊' },
  { id: 'saved', label: 'Saved Plates', icon: '💾' },
] as const;

export type NavTabId = (typeof NAV_TABS)[number]['id'];

interface HeaderProps {
  activeTab: NavTabId;
  onTabChange: (tab: NavTabId) => void;
  dark: boolean;
  onToggleDark: () => void;
  onSurpriseMe: () => void;
  apkUrl: string;
}

function PlateLogo() {
  return (
    <svg
      viewBox="0 0 48 48"
      className="h-11 w-11 shrink-0 drop-shadow-sm"
      role="img"
      aria-label="PlateBuilder plate logo"
    >
      <circle cx="24" cy="24" r="22.5" fill="#ffffff" stroke="#c5e3ce" strokeWidth="1.5" />
      <path d="M24 24 L24 2 A22 22 0 0 1 36.93 41.8 Z" fill="#9fd6ae" />
      <path d="M24 24 L36.93 41.8 A22 22 0 0 1 11.07 41.8 Z" fill="#ffaca0" />
      <path d="M24 24 L11.07 41.8 A22 22 0 0 1 3.08 17.2 Z" fill="#f9d07b" />
      <path d="M24 24 L3.08 17.2 A22 22 0 0 1 24 2 Z" fill="#a7d6ee" />
      <circle cx="24" cy="24" r="22" fill="none" stroke="#ffffff" strokeWidth="1.4" />
      <circle cx="24" cy="24" r="7.5" fill="#ffffff" stroke="#e1f1e6" strokeWidth="1" />
      <circle cx="24" cy="24" r="2.5" fill="#4a9267" />
      <circle cx="40.5" cy="39.5" r="7.5" fill="#e4f1fa" stroke="#ffffff" strokeWidth="2.5" />
      <circle cx="40.5" cy="39.5" r="2.5" fill="#68b3dc" opacity="0.7" />
    </svg>
  );
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  dark,
  onToggleDark,
  onSurpriseMe,
  apkUrl,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-white/80 bg-white/85 backdrop-blur-lg dark:border-slate-700 dark:bg-slate-900/90">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <a href="#top" className="flex items-center gap-3" onClick={() => onTabChange('builder')}>
          <PlateLogo />
          <span className="leading-tight">
            <span className="block font-display text-xl font-bold tracking-tight text-leaf-800 dark:text-leaf-200 sm:text-2xl">
              PlateBuilder
            </span>
            <span className="block text-[10px] font-bold tracking-wide text-slate-500 dark:text-slate-400 sm:text-[11px]">
              BCA Project <span className="text-citrus-600 dark:text-citrus-300">•</span> Food &amp; Nutrition
            </span>
          </span>
        </a>

        <div className="flex items-center gap-2">
          <a
            href={apkUrl}
            download="PlateBuilder.apk"
            title="Download PlateBuilder Android APK"
            aria-label="Download PlateBuilder Android APK"
            className="fp-btn bg-leaf-600 px-3 py-2 text-xs text-white shadow-sm shadow-leaf-200 hover:bg-leaf-700 focus-visible:ring-leaf-200 sm:px-3.5"
          >
            <span>📲</span>
            <span className="hidden sm:inline">APK</span>
          </a>
          <button
            type="button"
            onClick={onToggleDark}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={dark}
            title={dark ? 'Light mode' : 'Dark mode'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-sand-200 bg-white text-lg text-slate-600 transition hover:border-leaf-300 hover:text-leaf-700 focus-visible:ring-4 focus-visible:ring-leaf-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-leaf-500"
          >
            {dark ? '☀️' : '🌙'}
          </button>
          <button
            type="button"
            onClick={onSurpriseMe}
            className="fp-btn bg-citrus-500 text-white shadow-sm shadow-citrus-200 hover:bg-citrus-600 focus-visible:ring-citrus-200 dark:text-slate-950"
          >
            <span>✨</span>
            <span className="hidden sm:inline">Surprise me</span>
          </button>
        </div>
      </div>

      {/* Navigation tabs */}
      <nav
        aria-label="Primary navigation"
        className="border-t border-sand-100/90 bg-white/50 dark:border-slate-800 dark:bg-slate-900/40"
      >
        <div className="mx-auto flex max-w-[1440px] gap-1.5 overflow-x-auto px-4 py-2 sm:px-6 lg:px-8">
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition duration-200 focus-visible:ring-4 focus-visible:ring-leaf-200 sm:text-sm ${
                  isActive
                    ? 'bg-leaf-600 text-white shadow-sm shadow-leaf-200'
                    : 'text-slate-600 hover:bg-leaf-50 hover:text-leaf-800 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-leaf-200'
                }`}
              >
                <span className="text-sm leading-none">{tab.icon}</span>
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
};
