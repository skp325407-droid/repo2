import { FOOD_BY_ID, Food, FoodGroupId, PlateItem } from '../data/foods';
import { GroupPercentages } from './portions';

export interface NutritionTotals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

export const PORTION_SIZES = [
  { id: 'small', label: 'Small', sub: '0.8×', scale: 0.8 },
  { id: 'medium', label: 'Medium', sub: '1×', scale: 1 },
  { id: 'large', label: 'Large', sub: '1.3×', scale: 1.3 },
] as const;

export type PortionSizeId = (typeof PORTION_SIZES)[number]['id'];

/** Estimates fat from calories when the food record only stores macros. */
export function foodFat(food: Food): number {
  return Math.max(0, (food.calories - food.protein * 4 - food.carbs * 4) / 9);
}

export function totalsFromItems(items: PlateItem[], scale = 1): NutritionTotals {
  const totals: NutritionTotals = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
  for (const item of items) {
    const food = FOOD_BY_ID[item.foodId];
    if (!food) continue;
    totals.calories += food.calories;
    totals.protein += food.protein;
    totals.carbs += food.carbs;
    totals.fat += foodFat(food);
    totals.fiber += food.fiber;
  }
  return {
    calories: totals.calories * scale,
    protein: totals.protein * scale,
    carbs: totals.carbs * scale,
    fat: totals.fat * scale,
    fiber: totals.fiber * scale,
  };
}

/** Per-1%-of-plate nutrition density (calories & grams) for a balanced reference meal. */
const DENSITY: Record<FoodGroupId, NutritionTotals> = {
  vegetables: { calories: 4.0, protein: 0.22, carbs: 0.72, fat: 0.05, fiber: 0.32 },
  grains: { calories: 6.3, protein: 0.22, carbs: 1.3, fat: 0.09, fiber: 0.18 },
  protein: { calories: 6.8, protein: 0.72, carbs: 0.09, fat: 0.41, fiber: 0.04 },
  fruits: { calories: 3.8, protein: 0.05, carbs: 0.94, fat: 0.02, fiber: 0.16 },
  dairy: { calories: 5.4, protein: 0.32, carbs: 0.36, fat: 0.36, fiber: 0.04 },
};

/** Estimates a full meal's nutrition directly from the plate's wedge proportions. */
export function estimateFromProportions(
  percentages: GroupPercentages,
  scale = 1
): NutritionTotals {
  const result: NutritionTotals = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
  for (const group of Object.keys(DENSITY) as FoodGroupId[]) {
    const share = percentages[group] / 100;
    const d = DENSITY[group];
    result.calories += share * d.calories * 100 * scale;
    result.protein += share * d.protein * 100 * scale;
    result.carbs += share * d.carbs * 100 * scale;
    result.fat += share * d.fat * 100 * scale;
    result.fiber += share * d.fiber * 100 * scale;
  }
  return result;
}

/** Macro calorie shares normalized to 100% for charts. */
export function macroShares(totals: NutritionTotals): {
  carbs: number;
  protein: number;
  fat: number;
} {
  const c = totals.carbs * 4;
  const p = totals.protein * 4;
  const f = totals.fat * 9;
  const sum = c + p + f;
  if (sum <= 0) return { carbs: 45, protein: 25, fat: 30 };
  return {
    carbs: Math.round((c / sum) * 100),
    protein: Math.round((p / sum) * 100),
    fat: Math.round((f / sum) * 100),
  };
}
