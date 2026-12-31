import React, { useMemo, useState } from 'react';
import { FOOD_GROUPS, FOODS, Food, FoodGroupId, GROUP_BY_ID, PlateItem } from '../data/foods';

type DietTag = 'all' | 'vegan' | 'vegetarian' | 'gluten-free' | 'dairy-free';

const DIET_OPTIONS: { id: DietTag; label: string }[] = [
  { id: 'all', label: 'All foods' },
  { id: 'vegan', label: 'Vegan' },
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'gluten-free', label: 'Gluten-free' },
  { id: 'dairy-free', label: 'Dairy-free' },
];

const GROUP_STYLES: Record<FoodGroupId, { active: string; dot: string; hover: string }> = {
  vegetables: { active: 'bg-leaf-500 text-white shadow-sm', dot: 'bg-leaf-400', hover: 'hover:border-leaf-300 hover:bg-leaf-50/60' },
  fruits: { active: 'bg-coral-500 text-white shadow-sm', dot: 'bg-coral-400', hover: 'hover:border-coral-300 hover:bg-coral-50/60' },
  grains: { active: 'bg-citrus-500 text-white shadow-sm', dot: 'bg-citrus-400', hover: 'hover:border-citrus-300 hover:bg-citrus-50/60' },
  protein: { active: 'bg-sky-500 text-white shadow-sm', dot: 'bg-sky-400', hover: 'hover:border-sky-300 hover:bg-sky-50/60' },
  dairy: { active: 'bg-sky-400 text-white shadow-sm', dot: 'bg-sky-300', hover: 'hover:border-sky-200 hover:bg-sky-50/60' },
};

interface FoodPantryProps {
  selectedGroup: FoodGroupId | 'all';
  onSelectGroup: (group: FoodGroupId | 'all') => void;
  items: PlateItem[];
  onAddFood: (foodId: string) => void;
}

export const FoodPantry: React.FC<FoodPantryProps> = ({
  selectedGroup,
  onSelectGroup,
  items,
  onAddFood,
}) => {
  const [query, setQuery] = useState('');
  const [diet, setDiet] = useState<DietTag>('all');

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of items) map[item.foodId] = (map[item.foodId] || 0) + 1;
    return map;
  }, [items]);

  const visibleFoods = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FOODS.filter((food) => {
      if (selectedGroup !== 'all' && food.group !== selectedGroup) return false;
      if (diet !== 'all' && !food.tags?.includes(diet)) return false;
      if (q && !food.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [query, diet, selectedGroup]);

  return (
    <section className="fp-card flex flex-col p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-citrus-100 text-base">
              🧺
            </span>
            <h2 className="font-display text-xl font-bold text-slate-800">Food Pantry</h2>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Pick foods from each group to build your plate.
          </p>
        </div>
        <span className="fp-chip bg-leaf-50 text-leaf-700">
          {FOODS.length} fresh foods
        </span>
      </div>

      {/* Group tabs */}
      <div className="-mx-1 mt-5 flex gap-1.5 overflow-x-auto px-1 pb-1">
        <button
          type="button"
          onClick={() => onSelectGroup('all')}
          className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
            selectedGroup === 'all'
              ? 'bg-slate-800 text-white shadow-sm'
              : 'bg-sand-100 text-slate-600 hover:bg-sand-200'
          }`}
        >
          All groups
        </button>
        {FOOD_GROUPS.map((group) => {
          const isActive = selectedGroup === group.id;
          return (
            <button
              key={group.id}
              type="button"
              onClick={() => onSelectGroup(isActive ? 'all' : group.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                isActive ? GROUP_STYLES[group.id].active : 'bg-sand-100 text-slate-600 hover:bg-sand-200'
              }`}
            >
              <span className="text-sm leading-none">{group.emoji}</span>
              {group.shortName}
            </button>
          );
        })}
      </div>

      {/* Search + diet filters */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <svg
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <circle cx="11" cy="11" r="7" />
            <path strokeLinecap="round" d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search foods..."
            aria-label="Search foods"
            className="w-full rounded-xl border border-sand-200 bg-sand-50/70 py-2.5 pl-10 pr-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-leaf-400 focus:bg-white focus:ring-4 focus:ring-leaf-100"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {DIET_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setDiet(option.id)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                diet === option.id
                  ? 'bg-leaf-600 text-white shadow-sm'
                  : 'border border-sand-200 bg-white text-slate-500 hover:border-leaf-200 hover:text-leaf-700'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Selected group banner */}
      {selectedGroup !== 'all' && (
        <div
          className={`mt-4 flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium ${GROUP_BY_ID[selectedGroup].badge}`}
        >
          <span className="text-base">{GROUP_BY_ID[selectedGroup].emoji}</span>
          <span>
            <strong>{GROUP_BY_ID[selectedGroup].name}:</strong>{' '}
            {GROUP_BY_ID[selectedGroup].tagline} · Aim for{' '}
            {GROUP_BY_ID[selectedGroup].targetMin}–{GROUP_BY_ID[selectedGroup].targetMax} servings.
          </span>
        </div>
      )}

      {/* Food grid */}
      <div className="mt-4 grid max-h-[510px] grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3 xl:grid-cols-2 2xl:grid-cols-3">
        {visibleFoods.map((food: Food) => {
          const group = GROUP_BY_ID[food.group];
          const added = counts[food.id] || 0;
          return (
            <button
              key={food.id}
              type="button"
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', food.id);
                e.dataTransfer.effectAllowed = 'copy';
              }}
              onClick={() => onAddFood(food.id)}
              className={`group relative flex items-center gap-2.5 rounded-2xl border border-sand-200/80 bg-white p-2.5 text-left transition duration-150 hover:-translate-y-0.5 hover:shadow-soft active:scale-[0.98] ${GROUP_STYLES[food.group].hover}`}
              title={`Add ${food.name} (${food.serving})`}
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-2xl ${group.soft}`}
              >
                {food.emoji}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-bold text-slate-800">
                  {food.name}
                </span>
                <span className="block truncate text-[11px] text-slate-400">
                  {food.serving} · {food.calories} cal
                </span>
              </span>
              {added > 0 ? (
                <span
                  className={`absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-bold text-white shadow-sm ${group.solid}`}
                >
                  {added}
                </span>
              ) : (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sand-100 text-base font-bold text-slate-400 transition group-hover:bg-leaf-500 group-hover:text-white">
                  +
                </span>
              )}
            </button>
          );
        })}
      </div>

      {visibleFoods.length === 0 && (
        <div className="mt-6 rounded-2xl border border-dashed border-sand-300 bg-sand-50/60 px-4 py-10 text-center">
          <span className="text-3xl">🔍</span>
          <p className="mt-2 text-sm font-semibold text-slate-600">No foods match that filter</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setDiet('all');
              onSelectGroup('all');
            }}
            className="mt-3 text-xs font-bold text-leaf-600 hover:underline"
          >
            Reset filters
          </button>
        </div>
      )}
    </section>
  );
};
