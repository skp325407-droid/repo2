import React, { useEffect, useState } from 'react';

export const NAV_TABS = [
  { id: 'builder', label: 'Plate Builder', icon: '🍽️' },
  { id: 'pantry', label: 'Food Database', icon: '🧺' },
  { id: 'balance', label: 'Meal Balance', icon: '⚖️' },
  { id: 'insights', label: 'Nutrition Insights', icon: '✨' },
  { id: 'saved', label: 'Saved Plates', icon: '💾' },
] as const;

export type NavTabId = (typeof NAV_TABS)[number]['id'];

interface HeaderProps {
  onSurpriseMe: () => void;
}

function PlateLogo() {
  return (
    <svg
      viewBox="0 0 48 48"
      className="h-11 w-11 shrink-0 drop-shadow-sm"
      role="img"
      aria-label="PlateBuilder plate logo"
    >
      {/* Outer ceramic rim */}
      <circle cx="24" cy="24" r="22.5" fill="#ffffff" stroke="#c5e3ce" strokeWidth="1.5" />
      {/* Food group quadrants */}
      <path d="M24 24 L24 2 A22 22 0 0 1 36.93 41.8 Z" fill="#c5e3ce" />
      <path d="M24 24 L36.93 41.8 A22 22 0 0 1 11.07 41.8 Z" fill="#ffd5d2" />
      <path d="M24 24 L11.07 41.8 A22 22 0 0 1 3.08 17.2 Z" fill="#ffdcb3" />
      <path d="M24 24 L3.08 17.2 A22 22 0 0 1 24 2 Z" fill="#c7e3f4" />
      {/* White dividers & center */}
      <circle cx="24" cy="24" r="22" fill="none" stroke="#ffffff" strokeWidth="1.4" />
      <circle cx="24" cy="24" r="7.5" fill="#ffffff" stroke="#e1f1e6" strokeWidth="1" />
      <circle cx="24" cy="24" r="2.5" fill="#4a9267" />
      {/* Dairy side cup */}
      <circle cx="40.5" cy="39.5" r="7.5" fill="#e4f1fa" stroke="#ffffff" strokeWidth="2.5" />
      <circle cx="40.5" cy="39.5" r="2.5" fill="#68b3dc" opacity="0.7" />
    </svg>
  );
}

export const Header: React.FC<HeaderProps> = ({ onSurpriseMe }) => {
  const [activeTab, setActiveTab] = useState<NavTabId>('builder');

  useEffect(() => {
    // Tabs that sit side-by-side in the same layout row share a scroll band,
    // so the active tab stays steady until the user crosses into a new row.
    const TAB_BAND: Record<NavTabId, string> = {
      builder: 'dashboard',
      pantry: 'dashboard',
      balance: 'dashboard',
      insights: 'insights',
      saved: 'saved',
    };
    const ROW_ANCHORS: Array<{ id: NavTabId }> = [
      { id: 'builder' },
      { id: 'insights' },
      { id: 'saved' },
    ];

    const onScroll = () => {
      const threshold = window.scrollY + 180;
      let current: NavTabId = 'builder';
      for (const { id } of ROW_ANCHORS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top + window.scrollY <= threshold) {
          current = id;
        }
      }
      setActiveTab((prev) => (TAB_BAND[prev] === TAB_BAND[current] ? prev : current));
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const goToTab = (id: NavTabId) => {
    setActiveTab(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/80 bg-white/80 backdrop-blur-lg">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <a href="#top" className="flex items-center gap-3">
          <PlateLogo />
          <span className="leading-tight">
            <span className="block font-display text-xl font-bold tracking-tight text-leaf-800 sm:text-2xl">
              PlateBuilder
            </span>
            <span className="block text-[10px] font-bold tracking-wide text-slate-500 sm:text-[11px]">
              BCA Project <span className="text-citrus-500">•</span> Food &amp; Nutrition
            </span>
          </span>
        </a>

        <button
          type="button"
          onClick={onSurpriseMe}
          className="fp-btn bg-citrus-500 text-white shadow-sm shadow-citrus-200 hover:bg-citrus-600 focus-visible:ring-citrus-200"
        >
          <span>✨</span>
          <span className="hidden sm:inline">Surprise me</span>
        </button>
      </div>

      {/* Navigation tabs */}
      <nav
        aria-label="Primary navigation"
        className="border-t border-sand-100/90 bg-white/50"
      >
        <div className="mx-auto flex max-w-7xl gap-1.5 overflow-x-auto px-4 py-2 sm:px-6 lg:px-8">
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => goToTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition duration-200 sm:text-sm ${
                  isActive
                    ? 'bg-leaf-600 text-white shadow-sm shadow-leaf-200'
                    : 'text-slate-500 hover:bg-leaf-50 hover:text-leaf-700'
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
