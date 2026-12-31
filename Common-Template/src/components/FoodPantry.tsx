import React, { useMemo, useState } from 'react';
import { FOOD_GROUPS, FOODS, Food, FoodGroupId, GROUP_BY_ID, PlateItem } from '../data/foods';
import { DietId, DIETS } from '../data/plans';

type DietTag = 'all' | 'vegan' | 'vegetarian' | 'gluten-free' | 'dairy-free';

const DIET_OPTIONS: { id: DietTag; label: string }[] = [
  { id: 'all', label: 'All foods' },
  { id: 'vegan', label: 'Vegan' },
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'gluten-free', label: 'Gluten-free' },
  { id: 'dairy-free', label: 'Dairy-free' },
];

const GROUP_STYLES: Record<FoodGroupId, { active: string; hover: string }> = {
  vegetables: { active: 'bg-leaf-600 text-white shadow-sm', hover: 'hover:border-leaf-300 hover:bg-leaf-50/60 dark:hover:bg-leaf-900/30' },
  grains: { active: 'bg-citrus-500 text-slate-950 shadow-sm', hover: 'hover:border-citrus-300 hover:bg-citrus-50/60 dark:hover:bg-citrus-900/30' },
  protein: { active: 'bg-coral-600 text-white shadow-sm', hover: 'hover:border-coral-300 hover:bg-coral-50/60 dark:hover:bg-coral-900/30' },
  fruits: { active: 'bg-orange-500 text-white shadow-sm', hover: 'hover:border-orange-300 hover:bg-orange-50/60 dark:hover:bg-orange-900/30' },
  dairy: { active: 'bg-sky-600 text-white shadow-sm', hover: 'hover:border-sky-300 hover:bg-sky-50/60 dark:hover:bg-sky-900/30' },
};

interface FoodPantryProps {
  selectedGroup: FoodGroupId | 'all';
  onSelectGroup: (group: FoodGroupId | 'all') => void;
  items: PlateItem[];
  onAddFood: (foodId: string) => void;
  diet?: DietId;
  expanded?: boolean;
}

export const FoodPantry: React.FC<FoodPantryProps> = ({
  selectedGroup,
  onSelectGroup,
  items,
  onAddFood,
  diet = 'balanced',
  expanded = false,
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<DietTag>('all');

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of items) map[item.foodId] = (map[item.foodId] || 0) + 1;
    return map;
  }, [items]);

  const visibleFoods = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FOODS.filter((food) => {
      if (selectedGroup !== 'all' && food.group !== selectedGroup) return false;
      if (filter !== 'all' && !food.tags?.includes(filter)) return false;
      if (diet === 'vegan' && !food.tags?.includes('vegan')) return false;
      if (diet === 'vegetarian' && !food.tags?.includes('vegetarian')) return false;
      if (diet === 'keto' && (food.group === 'grains' || food.carbs > 14)) return false;
      if (q && !food.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [query, filter, selectedGroup, diet]);

  const grouped = useMemo(() => {
    return FOOD_GROUPS.map((group) => ({
      group,
      foods: visibleFoods.filter((f) => f.group === group.id),
    })).filter((entry) => entry.foods.length > 0);
  }, [visibleFoods]);

  const renderCard = (food: Food) => {
    const group = GROUP_BY_ID[food.group];
    const added = counts[food.id] || 0;
    return (
      <div
        key={food.id}
        draggable
        onDragStart={(e) => {
          e.dataTransfer.setData('text/plain', food.id);
          e.dataTransfer.effectAllowed = 'copy';
        }}
        className={`group relative flex items-center gap-2.5 rounded-2xl border border-sand-200/80 bg-white p-2.5 transition duration-200 hover:-translate-y-0.5 hover:shadow-soft dark:border-slate-700 dark:bg-slate-800/80 ${GROUP_STYLES[food.group].hover}`}
      >
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-2xl ${group.soft} dark:bg-slate-700`}
        >
          {food.emoji}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <span className="block truncate text-[13px] font-bold text-slate-800 dark:text-slate-100">
              {food.name}
            </span>
            {added > 0 && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${group.badge} dark:bg-slate-700 dark:text-slate-200`}
              >
                ×{added}
              </span>
            )}
          </span>
          <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">
            {food.serving} · {food.calories} kcal · {Math.round(food.protein)}g protein
          </span>
        </span>
        <button
          type="button"
          onClick={() => onAddFood(food.id)}
          aria-label={`Add to My Plate: ${food.name}`}
          title={`Add ${food.name} to ${group.name}`}
          className="flex shrink-0 items-center gap-1 rounded-xl bg-leaf-50 px-2.5 py-1.5 text-[11px] font-bold text-leaf-800 transition hover:bg-leaf-600 hover:text-white focus-visible:ring-4 focus-visible:ring-leaf-200 dark:bg-leaf-900/50 dark:text-leaf-200 dark:hover:bg-leaf-600 dark:hover:text-white"
        >
          <span className="text-sm leading-none">+</span>
          {expanded && <span>Add to My Plate</span>}
        </button>
      </div>
    );
  };

  return (
    <section className={`fp-card flex flex-col ${expanded ? 'p-5 sm:p-6' : 'p-5'}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-citrus-100 text-base dark:bg-citrus-900/50">
              🧺
            </span>
            <h2 className="font-display text-xl font-bold text-slate-800 dark:text-slate-100">
              Food Database
            </h2>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Search common foods by group, check serving sizes, and add them to your plate.
          </p>
        </div>
        <span className="fp-chip bg-leaf-50 text-leaf-800 dark:bg-leaf-900/60 dark:text-leaf-200">
          {FOODS.length} fresh foods
        </span>
      </div>

      {/* Group tabs */}
      <div className="-mx-1 mt-5 flex gap-1.5 overflow-x-auto px-1 pb-1">
        <button
          type="button"
          onClick={() => onSelectGroup('all')}
          aria-pressed={selectedGroup === 'all'}
          className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
            selectedGroup === 'all'
              ? 'bg-slate-800 text-white shadow-sm dark:bg-slate-100 dark:text-slate-900'
              : 'bg-sand-100 text-slate-600 hover:bg-sand-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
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
              aria-pressed={isActive}
              className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                isActive
                  ? GROUP_STYLES[group.id].active
                  : 'bg-sand-100 text-slate-600 hover:bg-sand-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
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
            className="w-full rounded-xl border border-sand-200 bg-sand-50/70 py-2.5 pl-10 pr-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-leaf-400 focus:bg-white focus:ring-4 focus:ring-leaf-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-900"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {DIET_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setFilter(option.id)}
              aria-pressed={filter === option.id}
              className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                filter === option.id
                  ? 'bg-leaf-600 text-white shadow-sm'
                  : 'border border-sand-200 bg-white text-slate-600 hover:border-leaf-200 hover:text-leaf-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {diet !== 'balanced' && (
        <p className="mt-3 rounded-xl bg-leaf-50/80 px-3 py-2 text-[11px] font-medium text-leaf-800 dark:bg-leaf-900/40 dark:text-leaf-200">
          Showing foods suited to <strong>{DIETS.find((d) => d.id === diet)?.label}</strong>.{' '}
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="underline hover:no-underline"
          >
            Clear extra filters
          </button>
        </p>
      )}

      {/* Food grid */}
      {expanded ? (
        <div className="mt-6 space-y-6">
          {grouped.map(({ group, foods }) => (
            <div key={group.id}>
              <div className="mb-3 flex items-center gap-2">
                <span className="text-xl">{group.emoji}</span>
                <h3 className="font-display text-lg font-bold text-slate-800 dark:text-slate-100">
                  {group.name}
                </h3>
                <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                  ({foods.length})
                </span>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">{foods.map(renderCard)}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-4 grid max-h-[430px] grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
          {visibleFoods.map(renderCard)}
        </div>
      )}

      {visibleFoods.length === 0 && (
        <div className="mt-6 rounded-2xl border border-dashed border-sand-300 bg-sand-50/60 px-4 py-10 text-center dark:border-slate-700 dark:bg-slate-800/50">
          <span className="text-3xl">🔍</span>
          <p className="mt-2 text-sm font-semibold text-slate-600 dark:text-slate-200">
            No foods match that filter
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setFilter('all');
              onSelectGroup('all');
            }}
            className="mt-3 text-xs font-bold text-leaf-700 hover:underline dark:text-leaf-300"
          >
            Reset filters
          </button>
        </div>
      )}
    </section>
  );
};
