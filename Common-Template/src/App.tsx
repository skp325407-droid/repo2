import React, { useEffect, useMemo, useState } from 'react';
import {
  FOOD_BY_ID,
  FOOD_GROUPS,
  FOODS,
  GROUP_BY_ID,
  PlateItem,
  PRESETS,
  TIPS,
  FoodGroupId,
} from './data/foods';
import { PlateCanvas } from './components/PlateCanvas';
import { FoodPantry } from './components/FoodPantry';
import { Header } from './components/Header';
import { PortionControls, PORTION_OPTIONS } from './components/PortionControls';
import { SavedPlates } from './components/SavedPlates';
import { ProjectInfoFooter } from './components/ProjectInfoFooter';
import { PlateSplitControls } from './components/PlateSplitControls';
import {
  DEFAULT_PERCENTAGES,
  GroupPercentages,
  percentagesFromCounts,
  rebalancePercentages,
} from './utils/portions';

const STORAGE_KEY = 'freshplate-items-v1';

function loadItems(): PlateItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (i): i is PlateItem =>
            i && typeof i.uid === 'string' && typeof i.foodId === 'string' && !!FOOD_BY_ID[i.foodId]
        );
      }
    }
  } catch {
    // ignore storage errors
  }
  return PRESETS[0].foodIds.map((foodId) => ({ uid: `${foodId}-${Math.random()}`, foodId }));
}

const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

function computeScore(counts: Record<FoodGroupId, number>) {
  let total = 0;
  for (const group of FOOD_GROUPS) {
    const n = counts[group.id];
    if (n <= 0) continue;
    if (n >= group.targetMin && n <= group.targetMax) {
      total += 20;
    } else if (n < group.targetMin) {
      total += (n / group.targetMin) * 20;
    } else {
      total += Math.max(12, 20 - (n - group.targetMax) * 4);
    }
  }
  return Math.round(total);
}

export default function App() {
  const [items, setItems] = useState<PlateItem[]>(loadItems);
  const [selectedGroup, setSelectedGroup] = useState<FoodGroupId | 'all'>('all');
  const [highlightGroup, setHighlightGroup] = useState<FoodGroupId | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<string | null>(PRESETS[0].id);
  const [portionScale, setPortionScale] = useState<number>(1);
  const [percentages, setPercentages] = useState<GroupPercentages>(DEFAULT_PERCENTAGES);
  const [bounceGroup, setBounceGroup] = useState<FoodGroupId | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const counts = useMemo(() => {
    const result = Object.fromEntries(FOOD_GROUPS.map((g) => [g.id, 0])) as Record<
      FoodGroupId,
      number
    >;
    for (const item of items) {
      const food = FOOD_BY_ID[item.foodId];
      if (food) result[food.group] += 1;
    }
    return result;
  }, [items]);

  const score = useMemo(() => computeScore(counts), [counts]);

  const totals = useMemo(() => {
    return items.reduce(
      (acc, item) => {
        const food = FOOD_BY_ID[item.foodId];
        if (!food) return acc;
        acc.calories += food.calories;
        acc.protein += food.protein;
        acc.carbs += food.carbs;
        acc.fiber += food.fiber;
        return acc;
      },
      { calories: 0, protein: 0, carbs: 0, fiber: 0 }
    );
  }, [items]);

  const scaledTotals = useMemo(
    () => ({
      calories: totals.calories * portionScale,
      protein: totals.protein * portionScale,
      carbs: totals.carbs * portionScale,
      fiber: totals.fiber * portionScale,
    }),
    [totals, portionScale]
  );

  const portionLabel =
    PORTION_OPTIONS.find((o) => o.value === portionScale)?.label ?? 'Standard';

  const scoreLabel =
    score >= 90 ? 'Beautifully balanced!' : score >= 60 ? 'Looking good!' : 'Keep building!';

  const triggerBounce = (group: FoodGroupId) => {
    setBounceGroup(null);
    window.requestAnimationFrame(() => setBounceGroup(group));
    window.setTimeout(() => setBounceGroup((prev) => (prev === group ? null : prev)), 460);
  };

  const addFood = (foodId: string) => {
    const food = FOOD_BY_ID[foodId];
    if (!food) return;
    setItems((prev) => [...prev, { uid: uid(), foodId }]);
    setActivePreset(null);
    triggerBounce(food.group);
    setToast(`Added ${food.name} to ${GROUP_BY_ID[food.group].shortName.toLowerCase()} 🍽️`);
  };

  const removeItem = (itemUid: string) => {
    const item = items.find((i) => i.uid === itemUid);
    setItems((prev) => prev.filter((i) => i.uid !== itemUid));
    setActivePreset(null);
    if (item) setToast(`Removed ${FOOD_BY_ID[item.foodId]?.name ?? 'item'}`);
  };

  const dropFood = (foodId: string, groupId: FoodGroupId) => {
    const food = FOOD_BY_ID[foodId];
    if (!food) return;
    if (food.group !== groupId) {
      setToast(`${food.name} belongs in ${GROUP_BY_ID[food.group].name} — try that section!`);
      return;
    }
    addFood(foodId);
  };

  const handleSplitChange = (group: FoodGroupId, value: number) => {
    setPercentages((prev) => rebalancePercentages(prev, group, value));
  };

  const handleAutoSplit = () => {
    const next = percentagesFromCounts(counts);
    setPercentages(next);
    setToast('Plate wedges now match your servings 🔄');
  };

  const incrementGroup = (group: FoodGroupId) => {
    const options = FOODS.filter((f) => f.group === group);
    if (!options.length) return;
    const used = new Set(items.map((i) => i.foodId));
    const next = options.find((f) => !used.has(f.id)) ?? options[0];
    addFood(next.id);
  };

  const decrementGroup = (group: FoodGroupId) => {
    const last = [...items].reverse().find((i) => FOOD_BY_ID[i.foodId]?.group === group);
    if (last) removeItem(last.uid);
  };

  const applyPreset = (presetId: string) => {
    const preset = PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setItems(preset.foodIds.map((foodId) => ({ uid: uid(), foodId })));
    setSelectedGroup('all');
    setActivePreset(presetId);
    setToast(`Loaded ${preset.name} ${preset.emoji}`);
  };

  const surpriseMe = () => {
    const pick = (groupId: FoodGroupId, count: number) =>
      FOODS.filter((f) => f.group === groupId)
        .sort(() => Math.random() - 0.5)
        .slice(0, count)
        .map((f) => ({ uid: uid(), foodId: f.id }));

    const next = [
      ...pick('vegetables', 2 + Math.floor(Math.random() * 2)),
      ...pick('fruits', 1 + Math.floor(Math.random() * 2)),
      ...pick('grains', 1 + Math.floor(Math.random() * 2)),
      ...pick('protein', 1 + Math.floor(Math.random() * 2)),
      ...pick('dairy', 1),
    ];
    setItems(next);
    setSelectedGroup('all');
    setActivePreset(null);
    setToast('Fresh plate created just for you! ✨');
  };

  const copySummary = async () => {
    const lines = ['My PlateBuilder Plate 🍽️', `Portion: ${portionLabel} (${portionScale}×)`, ''];
    for (const group of FOOD_GROUPS) {
      const groupFoods = items
        .map((i) => FOOD_BY_ID[i.foodId])
        .filter((f) => f && f.group === group.id);
      if (groupFoods.length) {
        lines.push(`${group.emoji} ${group.name}: ${groupFoods.map((f) => f.name).join(', ')}`);
      }
    }
    lines.push(
      '',
      `Balance score: ${score}/100 · ${Math.round(scaledTotals.calories)} cal · ${Math.round(
        scaledTotals.protein
      )}g protein · ${Math.round(scaledTotals.fiber)}g fiber`
    );
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setToast('Plate summary copied to clipboard!');
    } catch {
      setToast('Clipboard unavailable in this browser.');
    }
  };

  const macroTotal = scaledTotals.protein + scaledTotals.carbs;
  const proteinPct = macroTotal > 0 ? (scaledTotals.protein / macroTotal) * 100 : 0;
  const fiberPct = Math.min(100, (scaledTotals.fiber / 25) * 100);
  const uniqueFoods = new Set(items.map((i) => i.foodId)).size;
  const groupsCovered = FOOD_GROUPS.filter((g) => counts[g.id] > 0).length;
  const ringCircumference = 2 * Math.PI * 44;

  return (
    <div className="min-h-screen">
      <Header onSurpriseMe={surpriseMe} />

      <main id="top" className="mx-auto max-w-[1440px] px-4 pb-28 pt-8 sm:px-6 lg:px-8">
        {/* Hero */}
        <section className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="fp-chip border border-leaf-200 bg-white/90 text-leaf-700">
              <span className="h-1.5 w-1.5 rounded-full bg-leaf-500" />
              MyPlate-inspired · 5 food groups
            </span>
            <h1 className="mt-4 font-display text-4xl font-bold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem]">
              Build a plate that{' '}
              <span className="text-leaf-600">feels good.</span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-500 sm:text-lg">
              Mix colorful veggies, fruits, whole grains, lean protein, and a dairy side.
              Watch your balance come together in real time — no calorie counting stress.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <div className="flex items-center gap-2 rounded-2xl border border-white bg-white/90 px-3.5 py-2.5 shadow-card">
              <span className="text-xl">🥦</span>
              <span className="text-xs font-bold text-slate-700">Half plate veggies &amp; fruit</span>
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-white bg-white/90 px-3.5 py-2.5 shadow-card">
              <span className="text-xl">🌈</span>
              <span className="text-xs font-bold text-slate-700">Every color counts</span>
            </div>
          </div>
        </section>

        {/* Presets */}
        <section className="mt-8" aria-label="Meal presets">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Start with an idea
            </h2>
            <span className="text-xs font-medium text-slate-400">
              or build from scratch below
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={`group flex items-center gap-3 rounded-2xl border p-3.5 text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-card ${
                  activePreset === preset.id
                    ? 'border-leaf-300 bg-leaf-50/80 ring-2 ring-leaf-200'
                    : 'border-white bg-white/85 hover:border-leaf-200'
                }`}
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sand-100 text-2xl transition group-hover:scale-110">
                  {preset.emoji}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-slate-800">
                    {preset.name}
                  </span>
                  <span className="block truncate text-[11px] text-slate-500">
                    {preset.description}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Three-column desktop dashboard */}
        <section className="mt-8 grid items-start gap-6 lg:grid-cols-12">
          {/* LEFT: Interactive Visual Plate */}
          <div
            id="builder"
            className="fp-card flex scroll-mt-36 flex-col p-5 sm:p-6 lg:col-span-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-leaf-100 text-base">
                    🍽️
                  </span>
                  <h2 className="font-display text-xl font-bold text-slate-800">Your Plate</h2>
                </div>
                <p className="mt-1 text-sm text-slate-500">{scoreLabel}</p>
              </div>
              <span
                className={`fp-chip ${
                  score >= 90
                    ? 'bg-leaf-100 text-leaf-800'
                    : score >= 60
                    ? 'bg-citrus-100 text-citrus-800'
                    : 'bg-sand-200 text-slate-600'
                }`}
              >
                {score}/100 balance
              </span>
            </div>

            <div className="flex flex-1 items-center justify-center py-6 sm:py-8">
              <PlateCanvas
                items={items}
                percentages={percentages}
                score={score}
                selectedGroup={selectedGroup}
                bounceGroup={bounceGroup}
                onSelectGroup={setSelectedGroup}
                onRemove={removeItem}
                onQuickAdd={addFood}
                onDropFood={dropFood}
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 border-t border-sand-200 pt-4">
              <button
                type="button"
                onClick={copySummary}
                disabled={items.length === 0}
                className="fp-btn bg-leaf-600 text-white shadow-sm shadow-leaf-200 hover:bg-leaf-700 focus-visible:ring-leaf-200"
              >
                <span>📋</span> Copy plate
              </button>
              <button
                type="button"
                onClick={surpriseMe}
                className="fp-btn border border-sand-200 bg-white text-slate-600 hover:border-citrus-300 hover:text-citrus-700 focus-visible:ring-citrus-200"
              >
                <span>🎲</span> Shuffle
              </button>
              <button
                type="button"
                onClick={() => {
                  setItems([]);
                  setSelectedGroup('all');
                  setActivePreset(null);
                  setToast('Plate cleared — ready for a fresh start!');
                }}
                disabled={items.length === 0}
                className="fp-btn border border-sand-200 bg-white text-slate-600 hover:border-coral-300 hover:text-coral-600 focus-visible:ring-coral-200"
              >
                <span>🧹</span> Clear
              </button>
            </div>
          </div>

          {/* CENTER: Portion Controls & Filters */}
          <div className="flex flex-col gap-6 lg:col-span-4">
            <PlateSplitControls
              percentages={percentages}
              onChange={handleSplitChange}
              onAutoSplit={handleAutoSplit}
            />
            <PortionControls
              counts={counts}
              portionScale={portionScale}
              onPortionScaleChange={setPortionScale}
              onIncrement={incrementGroup}
              onDecrement={decrementGroup}
            />
            <div id="pantry" className="scroll-mt-36">
              <FoodPantry
                selectedGroup={selectedGroup}
                onSelectGroup={setSelectedGroup}
                items={items}
                onAddFood={addFood}
              />
            </div>
          </div>

          {/* RIGHT: Live Nutrition Breakdown & Score */}
          <div className="flex flex-col gap-6 lg:col-span-4">
            <div id="balance" className="fp-card scroll-mt-36 p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-100 text-base">
                  ⚖️
                </span>
                <h2 className="font-display text-xl font-bold text-slate-800">Meal Balance</h2>
              </div>

              {/* Live score gauge */}
              <div className="mt-4 flex items-center gap-4 rounded-2xl bg-gradient-to-br from-leaf-50/80 via-white to-citrus-50/70 p-4">
                <div className="relative h-24 w-24 shrink-0">
                  <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                    <defs>
                      <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#4a9267" />
                        <stop offset="100%" stopColor="#ff9f45" />
                      </linearGradient>
                    </defs>
                    <circle cx="50" cy="50" r="44" fill="none" stroke="#ece6da" strokeWidth="8" />
                    <circle
                      cx="50"
                      cy="50"
                      r="44"
                      fill="none"
                      stroke="url(#scoreGradient)"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringCircumference * (1 - score / 100)}
                      className="transition-all duration-500"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-display text-2xl font-bold leading-none text-leaf-800">
                      {score}
                    </span>
                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                      / 100
                    </span>
                  </div>
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-leaf-600">
                    Live score
                  </span>
                  <p className="mt-1 font-display text-lg font-bold text-slate-800">{scoreLabel}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {groupsCovered} of 5 food groups represented
                  </p>
                </div>
              </div>

              {/* Per-group serving bars */}
              <div className="mt-5 space-y-3.5">
                {FOOD_GROUPS.map((group) => {
                  const count = counts[group.id];
                  const pct = Math.min(100, (count / group.targetMax) * 100);
                  const inRange = count >= group.targetMin && count <= group.targetMax;
                  const over = count > group.targetMax;
                  return (
                    <div key={group.id}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 font-bold text-slate-700">
                          <span className="text-sm">{group.emoji}</span>
                          {group.name}
                        </span>
                        <span
                          className={`font-bold ${
                            inRange ? 'text-leaf-600' : over ? 'text-coral-600' : 'text-slate-400'
                          }`}
                        >
                          {percentages[group.id]}% · {count}/{group.targetMin}–{group.targetMax}{' '}
                          {inRange ? '✓' : ''}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-sand-100">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${group.solid}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div id="insights" className="fp-card scroll-mt-36 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-coral-100 text-base">
                    ✨
                  </span>
                  <h2 className="font-display text-xl font-bold text-slate-800">
                    Nutrition Insights
                  </h2>
                </div>
                <span className="fp-chip bg-citrus-50 text-citrus-700">
                  {portionLabel} · {portionScale}×
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Live estimates for your {portionLabel.toLowerCase()} portion
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-citrus-50 p-3.5">
                  <div className="text-2xl font-bold text-citrus-700">
                    {Math.round(scaledTotals.calories)}
                  </div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-citrus-600/80">
                    Calories
                  </div>
                </div>
                <div className="rounded-2xl bg-sky-50 p-3.5">
                  <div className="text-2xl font-bold text-sky-700">
                    {Math.round(scaledTotals.protein)}g
                  </div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-600/80">
                    Protein
                  </div>
                </div>
                <div className="rounded-2xl bg-leaf-50 p-3.5">
                  <div className="text-2xl font-bold text-leaf-700">
                    {Math.round(scaledTotals.fiber)}g
                  </div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-leaf-600/80">
                    Fiber
                  </div>
                </div>
                <div className="rounded-2xl bg-coral-50 p-3.5">
                  <div className="text-2xl font-bold text-coral-700">
                    {Math.round(scaledTotals.carbs)}g
                  </div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-coral-600/80">
                    Carbs
                  </div>
                </div>
              </div>

              <div className="mt-5 space-y-4 border-t border-sand-100 pt-4">
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                    <span>Protein / carb mix</span>
                    <span className="text-slate-400">{Math.round(proteinPct)}% protein</span>
                  </div>
                  <div className="mt-1.5 flex h-2.5 overflow-hidden rounded-full bg-sand-100">
                    <div
                      className="bg-sky-500 transition-all duration-500"
                      style={{ width: `${proteinPct}%` }}
                    />
                    <div
                      className="bg-citrus-400 transition-all duration-500"
                      style={{ width: `${100 - proteinPct}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                    <span>Fiber toward 25g daily guide</span>
                    <span className="text-leaf-700">{Math.round(fiberPct)}%</span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-sand-100">
                    <div
                      className="h-full rounded-full bg-leaf-500 transition-all duration-500"
                      style={{ width: `${fiberPct}%` }}
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="flex-1 rounded-xl bg-leaf-50/80 px-3 py-2 text-center">
                    <div className="text-base font-bold text-leaf-800">{uniqueFoods}</div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-leaf-600">
                      Unique foods
                    </div>
                  </div>
                  <div className="flex-1 rounded-xl bg-sky-50/80 px-3 py-2 text-center">
                    <div className="text-base font-bold text-sky-800">{groupsCovered}/5</div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-600">
                      Groups covered
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 border-t border-sand-100 pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800">On your plate</h3>
                  <span className="fp-chip bg-sand-100 text-slate-500">{items.length} items</span>
                </div>
                {items.length === 0 ? (
                  <p className="mt-3 rounded-xl border border-dashed border-sand-300 py-5 text-center text-xs text-slate-400">
                    Your plate is empty. Pick a food to get started!
                  </p>
                ) : (
                  <div className="mt-3 flex max-h-40 flex-wrap gap-2 overflow-y-auto">
                    {items.map((item) => {
                      const food = FOOD_BY_ID[item.foodId];
                      if (!food) return null;
                      const group = GROUP_BY_ID[food.group];
                      return (
                        <button
                          key={item.uid}
                          type="button"
                          onClick={() => removeItem(item.uid)}
                          title="Remove from plate"
                          className={`fp-slide-up flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition hover:opacity-75 ${group.badge}`}
                        >
                          <span>{food.emoji}</span>
                          {food.name}
                          <span className="ml-0.5 opacity-60">×</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <SavedPlates
          items={items}
          score={score}
          calories={Math.round(scaledTotals.calories)}
          onNotify={setToast}
          onLoad={(loaded, name) => {
            setItems(loaded);
            setSelectedGroup('all');
            setActivePreset(null);
            setToast(`Loaded "${name}" 🍽️`);
            document.getElementById('builder')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
        />

        {/* Tips */}
        <section id="tips" className="mt-12 scroll-mt-36">
          <div className="flex items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-leaf-600">
                Good to know
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                Simple habits for balanced meals
              </h2>
            </div>
            <span className="hidden text-3xl sm:inline">🌿</span>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TIPS.map((tip) => (
              <div key={tip.title} className={`rounded-2xl border p-4 ${tip.color}`}>
                <span className="text-2xl">{tip.emoji}</span>
                <h3 className="mt-2.5 text-sm font-bold text-slate-800">{tip.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{tip.text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-white bg-white/60 pb-20 pt-6 text-center text-xs text-slate-400">
        PlateBuilder · BCA Project (Food &amp; Nutrition) · Nutrition values are estimates per
        serving.
      </footer>

      <ProjectInfoFooter />

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className="fp-slide-up fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
