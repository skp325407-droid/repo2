import React, { useEffect, useState } from 'react';
import { FOOD_BY_ID, FOOD_GROUPS, PlateItem } from '../data/foods';

export interface SavedPlate {
  id: string;
  name: string;
  savedAt: string;
  items: PlateItem[];
  score: number;
  calories: number;
}

const SAVED_KEY = 'freshplate-saved-v1';

function loadSaved(): SavedPlate[] {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (p): p is SavedPlate =>
            p && typeof p.id === 'string' && typeof p.name === 'string' && Array.isArray(p.items)
        );
      }
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

interface SavedPlatesProps {
  items: PlateItem[];
  score: number;
  calories: number;
  onLoad: (items: PlateItem[], name: string) => void;
  onNotify: (message: string) => void;
}

export const SavedPlates: React.FC<SavedPlatesProps> = ({
  items,
  score,
  calories,
  onLoad,
  onNotify,
}) => {
  const [saved, setSaved] = useState<SavedPlate[]>(loadSaved);
  const [name, setName] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
    } catch {
      // ignore
    }
  }, [saved]);

  const handleSave = () => {
    if (items.length === 0) return;
    const title = name.trim() || `My Plate #${saved.length + 1}`;
    const entry: SavedPlate = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      name: title,
      savedAt: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      items: items.map((i) => ({ ...i })),
      score,
      calories,
    };
    setSaved((prev) => [entry, ...prev]);
    setName('');
    onNotify(`Saved "${title}" 💾`);
  };

  const handleDelete = (id: string) => {
    setSaved((prev) => prev.filter((p) => p.id !== id));
    onNotify('Saved plate removed');
  };

  return (
    <section id="saved" className="fp-card mt-8 scroll-mt-36 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-100 text-base">
              💾
            </span>
            <h2 className="font-display text-xl font-bold text-slate-800">Saved Plates</h2>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Keep your favorite combinations handy and reload them anytime.
          </p>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSave();
            }}
            placeholder="Name this plate..."
            aria-label="Name this plate"
            className="w-full rounded-xl border border-sand-200 bg-sand-50/70 px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-leaf-400 focus:bg-white focus:ring-4 focus:ring-leaf-100 sm:w-52"
          />
          <button
            type="button"
            onClick={handleSave}
            disabled={items.length === 0}
            className="fp-btn bg-leaf-600 text-white shadow-sm shadow-leaf-200 hover:bg-leaf-700 focus-visible:ring-leaf-200"
          >
            <span>💾</span> Save current plate
          </button>
        </div>
      </div>

      {saved.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-sand-300 bg-sand-50/60 px-4 py-8 text-center">
          <span className="text-3xl">🍱</span>
          <p className="mt-2 text-sm font-semibold text-slate-600">No saved plates yet</p>
          <p className="mt-1 text-xs text-slate-400">
            Build a plate above, give it a name, and hit Save to keep it here.
          </p>
        </div>
      ) : (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {saved.map((plate) => {
            const groupCounts = FOOD_GROUPS.reduce<Record<string, number>>((acc, g) => {
              acc[g.id] = 0;
              return acc;
            }, {});
            for (const item of plate.items) {
              const food = FOOD_BY_ID[item.foodId];
              if (food) groupCounts[food.group] += 1;
            }
            const preview = FOOD_GROUPS.filter((g) => groupCounts[g.id] > 0)
              .map((g) => FOOD_BY_ID[plate.items.find((i) => FOOD_BY_ID[i.foodId]?.group === g.id)?.foodId ?? '']?.emoji)
              .filter(Boolean)
              .slice(0, 5);

            return (
              <div
                key={plate.id}
                className="fp-slide-up flex flex-col justify-between rounded-2xl border border-sand-200/80 bg-white p-4 transition hover:shadow-soft"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="truncate text-sm font-bold text-slate-800">{plate.name}</h3>
                    <span
                      className={`fp-chip shrink-0 ${
                        plate.score >= 90
                          ? 'bg-leaf-100 text-leaf-800'
                          : plate.score >= 60
                          ? 'bg-citrus-100 text-citrus-800'
                          : 'bg-sand-200 text-slate-600'
                      }`}
                    >
                      {plate.score}/100
                    </span>
                  </div>
                  <div className="mt-3 flex items-center gap-1 rounded-xl bg-sand-50 px-2.5 py-2 text-lg">
                    {preview.map((emoji, idx) => (
                      <span key={idx}>{emoji}</span>
                    ))}
                    <span className="ml-auto text-[11px] font-medium text-slate-400">
                      {plate.calories} cal
                    </span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {FOOD_GROUPS.filter((g) => groupCounts[g.id] > 0).map((g) => (
                      <span key={g.id} className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${g.badge}`}>
                        {g.shortName} {groupCounts[g.id]}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-sand-100 pt-3">
                  <span className="text-[11px] text-slate-400">Saved {plate.savedAt}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onLoad(plate.items.map((i) => ({ ...i })), plate.name)}
                      className="rounded-lg bg-leaf-50 px-2.5 py-1.5 text-xs font-bold text-leaf-700 transition hover:bg-leaf-100"
                    >
                      Load
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(plate.id)}
                      aria-label={`Delete ${plate.name}`}
                      className="rounded-lg px-2 py-1.5 text-xs font-bold text-slate-400 transition hover:bg-coral-50 hover:text-coral-600"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
