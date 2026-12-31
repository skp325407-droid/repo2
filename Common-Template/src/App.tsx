import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  FOOD_BY_ID,
  FOOD_GROUPS,
  FOODS,
  GROUP_BY_ID,
  PlateItem,
  PRESETS,
  TIPS,
  Food,
  FoodGroupId,
} from './data/foods';
import {
  DIETS,
  DietId,
  MEAL_TYPES,
  MEAL_TYPES as MEAL_LIST,
  MealRecommendation,
  MealTypeId,
  computeBalanceScore,
  computeTargets,
} from './data/plans';
import { PlateCanvas } from './components/PlateCanvas';
import { FoodPantry } from './components/FoodPantry';
import { Header, NavTabId } from './components/Header';
import { CustomizationPanel } from './components/CustomizationPanel';
import { PortionControls } from './components/PortionControls';
import { SavedPlates, SavedPlate } from './components/SavedPlates';
import { ProjectInfoFooter } from './components/ProjectInfoFooter';
import { BalanceScoreRing } from './components/BalanceScoreRing';
import { TargetActualBars } from './components/TargetActualBars';
import { BenefitsFeedback } from './components/BenefitsFeedback';
import { MealSummaryCard } from './components/MealSummaryCard';
import { NutritionCharts } from './components/NutritionCharts';
import { RecommendationsModal } from './components/RecommendationsModal';
import { WelcomeTour, TOUR_KEY } from './components/WelcomeTour';
import { ConfettiBurst } from './components/ConfettiBurst';
import { useAnimatedPercentages } from './hooks/useAnimatedPercentages';
import {
  DEFAULT_PERCENTAGES,
  GroupPercentages,
  LockedGroups,
  nudgePercentage,
  percentagesFromCounts,
  rebalancePercentages,
} from './utils/portions';
import {
  estimateFromProportions,
  PORTION_SIZES,
  PortionSizeId,
  totalsFromItems,
} from './utils/nutrition';

const STORAGE_KEY = 'freshplate-items-v1';
const SETTINGS_KEY = 'freshplate-settings-v1';
const DARK_KEY = 'freshplate-dark-v1';
// Public HTTPS download works on Android from any network (no LAN/Wi-Fi needed).
const APK_URL =
  'https://raw.githubusercontent.com/skp325407-droid/repo2/main/Common-Template/public/PlateBuilder.apk';
const APK_LOCAL_URL = './PlateBuilder.apk';

interface Settings {
  percentages: GroupPercentages;
  mealType: MealTypeId;
  diet: DietId;
  portionSize: PortionSizeId;
  locks: LockedGroups;
}

const DEFAULT_SETTINGS: Settings = {
  percentages: DEFAULT_PERCENTAGES,
  mealType: 'lunch',
  diet: 'balanced',
  portionSize: 'medium',
  locks: { vegetables: false, grains: false, protein: false, fruits: false, dairy: false },
};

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

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        percentages: { ...DEFAULT_PERCENTAGES, ...(parsed.percentages ?? {}) },
        mealType: MEAL_TYPES.some((m) => m.id === parsed.mealType) ? parsed.mealType : 'lunch',
        diet: DIETS.some((d) => d.id === parsed.diet) ? parsed.diet : 'balanced',
        portionSize: PORTION_SIZES.some((p) => p.id === parsed.portionSize)
          ? parsed.portionSize
          : 'medium',
        locks: { ...DEFAULT_SETTINGS.locks, ...(parsed.locks ?? {}) },
      };
    }
  } catch {
    // ignore
  }
  return DEFAULT_SETTINGS;
}

const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

function foodsForDiet(diet: DietId): Food[] {
  return FOODS.filter((f) => {
    if (diet === 'vegan') return f.tags?.includes('vegan');
    if (diet === 'vegetarian') return f.tags?.includes('vegetarian');
    if (diet === 'keto') return f.group !== 'grains' && f.carbs <= 14;
    if (diet === 'high-protein') return f.protein >= 6;
    return true;
  });
}

function buildIdealItems(target: GroupPercentages, diet: DietId, mealType: MealTypeId): PlateItem[] {
  const pool = foodsForDiet(diet);
  const countFor = (group: FoodGroupId) =>
    Math.max(1, Math.min(4, Math.round((target[group] / 100) * 10)));
  const result: PlateItem[] = [];
  for (const g of FOOD_GROUPS) {
    const options = pool.filter((f) => f.group === g.id);
    if (!options.length) continue;
    const shuffled = [...options].sort(() => Math.random() - 0.5);
    const count = mealType === 'snack' ? Math.max(1, countFor(g.id) - 1) : countFor(g.id);
    for (let i = 0; i < count; i++) {
      result.push({ uid: uid(), foodId: shuffled[i % shuffled.length].id });
    }
  }
  return result;
}

export default function App() {
  const initialSettings = useRef<Settings>(loadSettings());
  const [items, setItems] = useState<PlateItem[]>(loadItems);
  const [settings, setSettings] = useState<Settings>(initialSettings.current);
  const [selectedGroup, setSelectedGroup] = useState<FoodGroupId | 'all'>('all');
  const [bounceGroup, setBounceGroup] = useState<FoodGroupId | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<string | null>(PRESETS[0].id);
  const [activeTab, setActiveTab] = useState<NavTabId>('builder');
  const [dark, setDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(DARK_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [recsOpen, setRecsOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [androidBanner, setAndroidBanner] = useState(
    () => typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent)
  );
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [sliding, setSliding] = useState(false);
  const slidingTimer = useRef<number | null>(null);
  const prevScore = useRef<number | null>(null);

  const { percentages, mealType, diet, portionSize, locks } = settings;
  const target = useMemo(() => computeTargets(mealType, diet), [mealType, diet]);
  const displayPercentages = useAnimatedPercentages(percentages, sliding ? 0 : 420);
  const score = useMemo(() => computeBalanceScore(percentages, target), [percentages, target]);
  const portionScale =
    PORTION_SIZES.find((p) => p.id === portionSize)?.scale ?? 1;
  const estimated = useMemo(
    () => estimateFromProportions(percentages, portionScale),
    [percentages, portionScale]
  );
  const plateItemsTotals = useMemo(
    () => totalsFromItems(items, portionScale),
    [items, portionScale]
  );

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

  const groupsCovered = FOOD_GROUPS.filter((g) => counts[g.id] > 0).length;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem(DARK_KEY, String(dark));
    } catch {
      // ignore
    }
  }, [dark]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (prevScore.current !== null && prevScore.current < 95 && score >= 95) {
      setConfettiTrigger((n) => n + 1);
      setToast('95%+ Plate Balance Score — beautifully done! 🎉');
    }
    prevScore.current = score;
  }, [score]);

  useEffect(() => {
    try {
      if (!localStorage.getItem(TOUR_KEY)) {
        const t = setTimeout(() => setTourOpen(true), 700);
        return () => clearTimeout(t);
      }
    } catch {
      // ignore
    }
  }, []);

  const updatePercentages = (next: GroupPercentages, immediate = false) => {
    if (immediate) {
      setSliding(true);
      if (slidingTimer.current) window.clearTimeout(slidingTimer.current);
      slidingTimer.current = window.setTimeout(() => setSliding(false), 160);
    }
    setSettings((prev) => ({ ...prev, percentages: next }));
  };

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
    updatePercentages(nudgePercentage(percentages, food.group, 5, locks));
    triggerBounce(food.group);
    setToast(`Added ${food.name} to ${GROUP_BY_ID[food.group].shortName.toLowerCase()} 🍽️`);
  };

  const removeItem = (itemUid: string) => {
    const item = items.find((i) => i.uid === itemUid);
    setItems((prev) => prev.filter((i) => i.uid !== itemUid));
    setActivePreset(null);
    if (item) {
      const food = FOOD_BY_ID[item.foodId];
      if (food) updatePercentages(nudgePercentage(percentages, food.group, -5, locks));
      setToast(`Removed ${food?.name ?? 'item'}`);
    }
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

  const handleSliderChange = (group: FoodGroupId, value: number) => {
    updatePercentages(rebalancePercentages(percentages, group, value, locks), true);
    setActivePreset(null);
  };

  const handleToggleLock = (group: FoodGroupId) => {
    setSettings((prev) => ({ ...prev, locks: { ...prev.locks, [group]: !prev.locks[group] } }));
  };

  const handleAutoSplit = () => {
    updatePercentages(percentagesFromCounts(counts));
    setToast('Wedges now match your food servings 🔄');
  };

  const handleResetIdeal = () => {
    updatePercentages(target);
    setItems(buildIdealItems(target, diet, mealType));
    setActivePreset(null);
    setSelectedGroup('all');
    setToast(`Ideal ${mealType} plate restored ✨`);
  };

  const handleMealTypeChange = (nextMeal: MealTypeId) => {
    const nextTarget = computeTargets(nextMeal, diet);
    setSettings((prev) => ({ ...prev, mealType: nextMeal, percentages: nextTarget }));
    setToast(`${MEAL_LIST.find((m) => m.id === nextMeal)?.label} targets applied 🌅`);
  };

  const handleDietChange = (nextDiet: DietId) => {
    const nextTarget = computeTargets(mealType, nextDiet);
    setSettings((prev) => ({ ...prev, diet: nextDiet, percentages: nextTarget }));
    setToast(`${DIETS.find((d) => d.id === nextDiet)?.label} ratio applied 🥗`);
  };

  const incrementGroup = (group: FoodGroupId) => {
    const options = foodsForDiet(diet).filter((f) => f.group === group);
    const fallback = FOODS.filter((f) => f.group === group);
    const pool = options.length ? options : fallback;
    if (!pool.length) return;
    const used = new Set(items.map((i) => i.foodId));
    const next = pool.find((f) => !used.has(f.id)) ?? pool[0];
    addFood(next.id);
  };

  const decrementGroup = (group: FoodGroupId) => {
    const last = [...items].reverse().find((i) => FOOD_BY_ID[i.foodId]?.group === group);
    if (last) removeItem(last.uid);
  };

  const applyPreset = (presetId: string) => {
    const preset = PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const presetItems = preset.foodIds.map((foodId) => ({ uid: uid(), foodId }));
    const nextItems = presetItems.filter((i) => FOOD_BY_ID[i.foodId]);
    setItems(nextItems);
    updatePercentages(percentagesFromCounts(countsOf(nextItems)));
    setSelectedGroup('all');
    setActivePreset(presetId);
    setToast(`Loaded ${preset.name} ${preset.emoji}`);
  };

  const surpriseMe = () => {
    const pool = foodsForDiet(diet);
    const pick = (groupId: FoodGroupId, n: number) =>
      [...(pool.filter((f) => f.group === groupId).length
        ? pool.filter((f) => f.group === groupId)
        : FOODS.filter((f) => f.group === groupId))]
        .sort(() => Math.random() - 0.5)
        .slice(0, n)
        .map((f) => ({ uid: uid(), foodId: f.id }));
    const next = [
      ...pick('vegetables', 3),
      ...pick('grains', 2),
      ...pick('protein', 2),
      ...pick('fruits', 1),
      ...pick('dairy', 2),
    ];
    setItems(next);
    updatePercentages(percentagesFromCounts(countsOf(next)));
    setSelectedGroup('all');
    setActivePreset(null);
    setToast('Fresh plate created just for you! ✨');
  };

  const loadRecommendation = (rec: MealRecommendation) => {
    const next = rec.foodIds
      .filter((id) => !!FOOD_BY_ID[id])
      .map((foodId) => ({ uid: uid(), foodId }));
    setItems(next);
    updatePercentages(rec.target);
    setRecsOpen(false);
    setSelectedGroup('all');
    setActivePreset(null);
    setActiveTab('builder');
    setToast(`Loaded ${rec.name} ${rec.emoji}`);
  };

  const handleLoadSaved = (plate: SavedPlate) => {
    setItems(plate.items.map((i) => ({ ...i })));
    setSettings((prev) => ({
      ...prev,
      percentages: { ...DEFAULT_PERCENTAGES, ...plate.percentages },
      mealType: plate.mealType ?? prev.mealType,
      diet: plate.diet ?? prev.diet,
      portionSize: plate.portionSize ?? prev.portionSize,
    }));
    setSelectedGroup('all');
    setActivePreset(null);
    setActiveTab('builder');
    setToast(`Loaded "${plate.name}" 🍽️`);
  };

  const copySummary = async () => {
    const mealLabel = MEAL_LIST.find((m) => m.id === mealType)?.label;
    const dietLabel = DIETS.find((d) => d.id === diet)?.label;
    const lines = [
      'My PlateBuilder Plate 🍽️',
      `${mealLabel} · ${dietLabel} · ${portionSize} portion`,
      '',
    ];
    for (const group of FOOD_GROUPS) {
      const groupFoods = items
        .map((i) => FOOD_BY_ID[i.foodId])
        .filter((f) => f && f.group === group.id);
      lines.push(
        `${group.emoji} ${group.name}: ${percentages[group.id]}% (target ${target[group.id]}%)${
          groupFoods.length ? ` — ${groupFoods.map((f) => f.name).join(', ')}` : ''
        }`
      );
    }
    lines.push(
      '',
      `Balance score: ${score}% · ${Math.round(estimated.calories)} kcal · ${Math.round(
        estimated.protein
      )}g protein · ${Math.round(estimated.fiber)}g fiber · ${Math.round(estimated.carbs)}g carbs`
    );
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setToast('Plate summary copied to clipboard!');
    } catch {
      setToast('Clipboard unavailable in this browser.');
    }
  };

  const handleTabChange = (tab: NavTabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const mealLabel = MEAL_LIST.find((m) => m.id === mealType)?.label ?? 'Lunch';
  const dietLabel = DIETS.find((d) => d.id === diet)?.label ?? 'Balanced';

  // Shared right-column analytics content
  const analytics = (
    <>
      <section className="fp-card p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-100 text-base dark:bg-sky-900/50">
            ⚖️
          </span>
          <h2 className="font-display text-xl font-bold text-slate-800 dark:text-slate-100">
            Meal Balance
          </h2>
        </div>
        <BalanceScoreRing score={score} mealLabel={mealLabel} dietLabel={dietLabel} />
        <TargetActualBars percentages={displayPercentages} target={target} />
        <BenefitsFeedback percentages={percentages} score={score} diet={diet} />
      </section>

      <MealSummaryCard
        calories={estimated.calories}
        protein={estimated.protein}
        carbs={estimated.carbs}
        fiber={estimated.fiber}
        portionSize={portionSize}
        onPortionSizeChange={(size) => setSettings((prev) => ({ ...prev, portionSize: size }))}
      />

      <section className="fp-card p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-slate-800 dark:text-slate-100">
            On your plate
          </h3>
          <span className="fp-chip bg-sand-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {items.length} items
          </span>
        </div>
        {items.length === 0 ? (
          <p className="mt-3 rounded-xl border border-dashed border-sand-300 py-5 text-center text-xs text-slate-400 dark:border-slate-700">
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
                  className={`fp-slide-up flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition hover:opacity-75 focus-visible:ring-2 focus-visible:ring-leaf-400 ${group.badge} dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200`}
                >
                  <span>{food.emoji}</span>
                  {food.name}
                  <span className="ml-0.5 opacity-60">×</span>
                </button>
              );
            })}
          </div>
        )}
        <p className="mt-3 text-[11px] text-slate-400 dark:text-slate-500">
          Selected foods: {Math.round(plateItemsTotals.calories)} kcal ·{' '}
          {Math.round(plateItemsTotals.protein)}g protein · {Math.round(plateItemsTotals.fiber)}g
          fiber
        </p>
      </section>
    </>
  );

  return (
    <div className="min-h-screen">
      <Header
        activeTab={activeTab}
        onTabChange={handleTabChange}
        dark={dark}
        onToggleDark={() => setDark((d) => !d)}
        onSurpriseMe={surpriseMe}
        apkUrl={APK_URL}
      />

      {/* Print report header */}
      <div className="print-only mb-4 border-b-2 border-leaf-600 pb-3">
        <h1 className="font-display text-2xl font-bold text-leaf-800">
          PlateBuilder — Food Group Plate Builder
        </h1>
        <p className="text-xs text-slate-600">
          Department: BCA • Year: II • Project: Food Group Plate Builder · {mealLabel} ·{' '}
          {dietLabel} · {portionSize}
        </p>
      </div>

      <main id="top" className="mx-auto max-w-[1440px] px-4 pb-28 pt-8 sm:px-6 lg:px-8">
        {androidBanner && (
          <div className="no-print fp-slide-up mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-leaf-200 bg-leaf-50/90 p-4 dark:border-leaf-800 dark:bg-leaf-900/40">
            <div className="flex items-center gap-3">
              <span className="text-2xl">📲</span>
              <div>
                <p className="text-sm font-bold text-leaf-900 dark:text-leaf-100">
                  Install PlateBuilder on Android
                </p>
                <p className="text-xs text-leaf-800/80 dark:text-leaf-200/80">
                  Download the 0.8 MB APK and tap it to install (allow “Install unknown apps” if prompted).
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={APK_URL}
                download="PlateBuilder.apk"
                className="fp-btn bg-leaf-600 text-xs text-white shadow-sm hover:bg-leaf-700 focus-visible:ring-leaf-200"
              >
                <span>⬇️</span> Install APK
              </a>
              <a
                href={APK_LOCAL_URL}
                download="PlateBuilder.apk"
                title="Download from this server (same Wi-Fi / offline)"
                className="rounded-lg px-2 py-1.5 text-xs font-bold text-leaf-800 underline decoration-leaf-300 hover:bg-leaf-100 dark:text-leaf-200 dark:hover:bg-leaf-800"
              >
                local copy
              </a>
              <button
                type="button"
                onClick={() => setAndroidBanner(false)}
                aria-label="Dismiss Android install banner"
                className="rounded-lg px-2 py-1 text-sm font-bold text-leaf-700 hover:bg-leaf-100 dark:text-leaf-200 dark:hover:bg-leaf-800"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {activeTab === 'builder' && (
          <>
            {/* Hero */}
            <section className="no-print flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <span className="fp-chip border border-leaf-200 bg-white/90 text-leaf-800 dark:border-leaf-800 dark:bg-slate-900 dark:text-leaf-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-leaf-500" />
                  MyPlate-inspired · 5 food groups
                </span>
                <h1 className="mt-4 font-display text-4xl font-bold leading-[1.08] tracking-tight text-slate-900 dark:text-slate-100 sm:text-5xl lg:text-[3.4rem]">
                  Build a plate that{' '}
                  <span className="text-leaf-600 dark:text-leaf-300">feels good.</span>
                </h1>
                <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
                  Mix colorful veggies, fruits, whole grains, lean protein, and a dairy side.
                  Tune your portions and watch your balance score come together in real time.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <a
                  href={APK_URL}
                  download="PlateBuilder.apk"
                  title="Download the Android APK (0.8 MB)"
                  className="fp-btn bg-leaf-600 text-xs text-white shadow-card shadow-leaf-200 hover:bg-leaf-700 focus-visible:ring-leaf-200"
                >
                  <span>📲</span> Download Android APK
                </a>
                <div className="flex items-center gap-2 rounded-2xl border border-white bg-white/90 px-3.5 py-2.5 shadow-card dark:border-slate-700 dark:bg-slate-900/90">
                  <span className="text-xl">🥦</span>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    Half plate veggies &amp; fruit
                  </span>
                </div>
                <div className="flex items-center gap-2 rounded-2xl border border-white bg-white/90 px-3.5 py-2.5 shadow-card dark:border-slate-700 dark:bg-slate-900/90">
                  <span className="text-xl">🌈</span>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    Every color counts
                  </span>
                </div>
              </div>
            </section>

            {/* Presets */}
            <section className="no-print mt-8" aria-label="Meal presets">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  Start with an idea
                </h2>
                <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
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
                        ? 'border-leaf-300 bg-leaf-50/80 ring-2 ring-leaf-200 dark:border-leaf-600 dark:bg-leaf-900/40 dark:ring-leaf-800'
                        : 'border-white bg-white/85 hover:border-leaf-200 dark:border-slate-700 dark:bg-slate-900/80'
                    }`}
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sand-100 text-2xl transition group-hover:scale-110 dark:bg-slate-800">
                      {preset.emoji}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold text-slate-800 dark:text-slate-100">
                        {preset.name}
                      </span>
                      <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {preset.description}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* Three-column desktop dashboard */}
            <section className="print-grid mt-8 grid items-start gap-6 lg:grid-cols-12">
              {/* LEFT: Interactive Visual Plate */}
              <div
                data-tour="plate"
                className="fp-card flex flex-col p-5 sm:p-6 lg:col-span-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-leaf-100 text-base dark:bg-leaf-900/50">
                        🍽️
                      </span>
                      <h2 className="font-display text-xl font-bold text-slate-800 dark:text-slate-100">
                        Your Plate
                      </h2>
                    </div>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      {score >= 95
                        ? 'Beautifully balanced!'
                        : score >= 80
                        ? 'Almost ideal — keep tuning!'
                        : 'Drag, tap and watch it balance'}
                    </p>
                  </div>
                  <span
                    className={`fp-chip ${
                      score >= 95
                        ? 'bg-leaf-100 text-leaf-900 dark:bg-leaf-900/60 dark:text-leaf-200'
                        : score >= 60
                        ? 'bg-citrus-100 text-citrus-900 dark:bg-citrus-900/60 dark:text-citrus-200'
                        : 'bg-sand-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {score}% score
                  </span>
                </div>

                <div className="flex flex-1 items-center justify-center py-6 sm:py-8">
                  <PlateCanvas
                    items={items}
                    percentages={displayPercentages}
                    score={score}
                    dark={dark}
                    selectedGroup={selectedGroup}
                    bounceGroup={bounceGroup}
                    onSelectGroup={setSelectedGroup}
                    onRemove={removeItem}
                    onQuickAdd={addFood}
                    onDropFood={dropFood}
                  />
                </div>

                <div className="no-print flex flex-wrap items-center justify-center gap-2 border-t border-sand-200 pt-4 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => setRecsOpen(true)}
                    className="fp-btn bg-leaf-600 text-white shadow-sm shadow-leaf-200 hover:bg-leaf-700 focus-visible:ring-leaf-200"
                  >
                    <span>💡</span> Get Meal Recommendations
                  </button>
                  <button
                    type="button"
                    onClick={copySummary}
                    disabled={items.length === 0}
                    className="fp-btn border border-sand-200 bg-white text-slate-700 hover:border-leaf-300 hover:text-leaf-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <span>📋</span> Copy plate
                  </button>
                  <button
                    type="button"
                    onClick={surpriseMe}
                    className="fp-btn border border-sand-200 bg-white text-slate-700 hover:border-citrus-300 hover:text-citrus-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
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
                    className="fp-btn border border-sand-200 bg-white text-slate-700 hover:border-coral-300 hover:text-coral-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <span>🧹</span> Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="fp-btn border border-sand-200 bg-white text-slate-700 hover:border-sky-300 hover:text-sky-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <span>🖨️</span> Download / Print Plate
                  </button>
                </div>
              </div>

              {/* CENTER: Portion controls, customization & filters */}
              <div data-tour="customize" className="flex flex-col gap-6 lg:col-span-4">
                <CustomizationPanel
                  percentages={displayPercentages}
                  target={target}
                  mealType={mealType}
                  diet={diet}
                  locks={locks}
                  onMealTypeChange={handleMealTypeChange}
                  onDietChange={handleDietChange}
                  onSliderChange={handleSliderChange}
                  onToggleLock={handleToggleLock}
                  onResetIdeal={handleResetIdeal}
                  onAutoSplit={handleAutoSplit}
                />
                <PortionControls
                  counts={counts}
                  portionSize={portionSize}
                  onPortionSizeChange={(size) =>
                    setSettings((prev) => ({ ...prev, portionSize: size }))
                  }
                  onIncrement={incrementGroup}
                  onDecrement={decrementGroup}
                />
                <div id="pantry" className="scroll-mt-36">
                  <FoodPantry
                    selectedGroup={selectedGroup}
                    onSelectGroup={setSelectedGroup}
                    items={items}
                    onAddFood={addFood}
                    diet={diet}
                  />
                </div>
              </div>

              {/* RIGHT: Live nutrition breakdown & score */}
              <div data-tour="breakdown" className="flex flex-col gap-6 lg:col-span-4">
                {analytics}
              </div>
            </section>

            {/* Print-only ratio table */}
            <div className="print-only mt-4">
              <h2 className="text-sm font-bold">Plate Composition</h2>
              <ul className="text-xs">
                {FOOD_GROUPS.map((g) => (
                  <li key={g.id}>
                    {g.name}: {percentages[g.id]}% (recommended {target[g.id]}%) —{' '}
                    {items
                      .filter((i) => FOOD_BY_ID[i.foodId]?.group === g.id)
                      .map((i) => FOOD_BY_ID[i.foodId]?.name)
                      .join(', ') || 'none selected'}
                  </li>
                ))}
              </ul>
            </div>

            <div className="no-print">
              <SavedPlates
                items={items}
                percentages={percentages}
                mealType={mealType}
                diet={diet}
                portionSize={portionSize}
                score={score}
                calories={Math.round(estimated.calories)}
                onNotify={setToast}
                onLoad={handleLoadSaved}
              />

              {/* Tips */}
              <section id="tips" className="mt-12 scroll-mt-36">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-leaf-600 dark:text-leaf-300">
                      Good to know
                    </span>
                    <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-slate-100 sm:text-3xl">
                      Simple habits for balanced meals
                    </h2>
                  </div>
                  <span className="hidden text-3xl sm:inline">🌿</span>
                </div>
                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {TIPS.map((tip) => (
                    <div
                      key={tip.title}
                      className={`rounded-2xl border p-4 dark:border-slate-700 ${tip.color} dark:bg-slate-800/70`}
                    >
                      <span className="text-2xl">{tip.emoji}</span>
                      <h3 className="mt-2.5 text-sm font-bold text-slate-800 dark:text-slate-100">
                        {tip.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {tip.text}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </>
        )}

        {activeTab === 'pantry' && (
          <>
            <ViewHeading
              emoji="🧺"
              eyebrow="Searchable & filterable"
              title="Food Database"
              description="Browse common foods by group with serving sizes, calories and one-click add to your plate."
            />
            <FoodPantry
              selectedGroup={selectedGroup}
              onSelectGroup={setSelectedGroup}
              items={items}
              onAddFood={addFood}
              diet={diet}
              expanded
            />
          </>
        )}

        {activeTab === 'balance' && (
          <>
            <ViewHeading
              emoji="⚖️"
              eyebrow="Target vs. actual"
              title="Meal Balance"
              description={`Your plate compared against ${mealLabel} + ${dietLabel} recommendations.`}
            />
            <div className="grid items-start gap-6 lg:grid-cols-12">
              <div className="fp-card p-5 sm:p-6 lg:col-span-5">
                <h2 className="font-display text-xl font-bold text-slate-800 dark:text-slate-100">
                  Your Plate Preview
                </h2>
                <PlateCanvas
                  items={items}
                  percentages={displayPercentages}
                  score={score}
                  dark={dark}
                  selectedGroup={selectedGroup}
                  bounceGroup={bounceGroup}
                  onSelectGroup={setSelectedGroup}
                  onRemove={removeItem}
                  onQuickAdd={addFood}
                  onDropFood={dropFood}
                />
                <button
                  type="button"
                  onClick={handleResetIdeal}
                  className="fp-btn mt-4 w-full border border-leaf-200 bg-leaf-50 text-xs text-leaf-800 hover:bg-leaf-100 dark:border-leaf-700 dark:bg-leaf-900/40 dark:text-leaf-200"
                >
                  <span>✨</span> Reset to Ideal Plate
                </button>
              </div>
              <div className="flex flex-col gap-6 lg:col-span-7">{analytics}</div>
            </div>
          </>
        )}

        {activeTab === 'insights' && (
          <>
            <ViewHeading
              emoji="📊"
              eyebrow="Chart.js analytics"
              title="Nutrition Insights"
              description="Macronutrient distribution and your plate compared against standard dietary guidelines."
            />
            <NutritionCharts
              percentages={displayPercentages}
              totals={estimated}
              dark={dark}
            />
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <MealSummaryCard
                calories={estimated.calories}
                protein={estimated.protein}
                carbs={estimated.carbs}
                fiber={estimated.fiber}
                portionSize={portionSize}
                onPortionSizeChange={(size) =>
                  setSettings((prev) => ({ ...prev, portionSize: size }))
                }
              />
              <div className="fp-card p-5 sm:p-6">
                <h3 className="font-display text-lg font-bold text-slate-800 dark:text-slate-100">
                  How this is estimated
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Calories and macros are modeled from your plate’s five wedge percentages and the
                  selected portion size (Small 0.8×, Medium 1×, Large 1.3×). The doughnut shows
                  shares of calories from carbs (4 kcal/g), protein (4 kcal/g), and fats (9 kcal/g);
                  the bar chart compares your food-group split with a standard MyPlate-style guide.
                  These are educational estimates, not medical advice.
                </p>
                <button
                  type="button"
                  onClick={() => setRecsOpen(true)}
                  className="fp-btn mt-4 bg-citrus-500 text-xs text-white shadow-sm hover:bg-citrus-600 dark:text-slate-950"
                >
                  <span>💡</span> Get Meal Recommendations
                </button>
              </div>
            </div>
          </>
        )}

        {activeTab === 'saved' && (
          <>
            <ViewHeading
              emoji="💾"
              eyebrow="Stored in localStorage"
              title="Saved Plates"
              description="Save your full plate setup — foods, proportions, meal type, diet and portion size — then reload or delete it anytime."
            />
            <SavedPlates
              items={items}
              percentages={percentages}
              mealType={mealType}
              diet={diet}
              portionSize={portionSize}
              score={score}
              calories={Math.round(estimated.calories)}
              onNotify={setToast}
              onLoad={handleLoadSaved}
              expanded
            />
          </>
        )}
      </main>

      <footer className="no-print border-t border-white bg-white/60 pb-20 pt-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
        PlateBuilder · BCA Project (Food &amp; Nutrition) · Nutrition values are estimates per
        serving.
      </footer>

      <ProjectInfoFooter />
      <ConfettiBurst trigger={confettiTrigger} />

      <RecommendationsModal
        open={recsOpen}
        percentages={percentages}
        diet={diet}
        onClose={() => setRecsOpen(false)}
        onPick={loadRecommendation}
      />

      {tourOpen && (
        <WelcomeTour
          onFinish={() => {
            try {
              localStorage.setItem(TOUR_KEY, '1');
            } catch {
              // ignore
            }
            setTourOpen(false);
          }}
        />
      )}

      {/* Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fp-slide-up fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-xl dark:bg-slate-100 dark:text-slate-900"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

function countsOf(items: PlateItem[]): Record<FoodGroupId, number> {
  const counts = Object.fromEntries(FOOD_GROUPS.map((g) => [g.id, 0])) as Record<
    FoodGroupId,
    number
  >;
  for (const item of items) {
    const food = FOOD_BY_ID[item.foodId];
    if (food) counts[food.group] += 1;
  }
  return counts;
}

const ViewHeading: React.FC<{
  emoji: string;
  eyebrow: string;
  title: string;
  description: string;
}> = ({ emoji, eyebrow, title, description }) => (
  <div className="mb-6 flex items-start gap-4">
    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-3xl shadow-card dark:bg-slate-900">
      {emoji}
    </span>
    <div>
      <span className="text-xs font-bold uppercase tracking-widest text-leaf-600 dark:text-leaf-300">
        {eyebrow}
      </span>
      <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
        {title}
      </h1>
      <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
        {description}
      </p>
    </div>
  </div>
);
