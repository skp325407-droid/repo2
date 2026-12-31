import { FoodGroupId } from './foods';
import { GroupPercentages } from '../utils/portions';

export type MealTypeId = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type DietId = 'balanced' | 'vegetarian' | 'vegan' | 'high-protein' | 'keto';

export interface MealType {
  id: MealTypeId;
  label: string;
  emoji: string;
  description: string;
  target: GroupPercentages;
}

export interface DietPreset {
  id: DietId;
  label: string;
  emoji: string;
  description: string;
  target: GroupPercentages;
  excludedGroups?: FoodGroupId[];
}

export const MEAL_TYPES: MealType[] = [
  {
    id: 'breakfast',
    label: 'Breakfast',
    emoji: '🌅',
    description: 'Energizing start with fruit, whole grains & protein',
    target: { vegetables: 15, grains: 25, protein: 25, fruits: 20, dairy: 15 },
  },
  {
    id: 'lunch',
    label: 'Lunch',
    emoji: '☀️',
    description: 'Balanced midday fuel with plenty of produce',
    target: { vegetables: 35, grains: 20, protein: 25, fruits: 10, dairy: 10 },
  },
  {
    id: 'dinner',
    label: 'Dinner',
    emoji: '🌙',
    description: 'Veggie-forward, protein-rich evening plate',
    target: { vegetables: 40, grains: 15, protein: 30, fruits: 5, dairy: 10 },
  },
  {
    id: 'snack',
    label: 'Snack',
    emoji: '🍎',
    description: 'Light bite with fruit, protein & healthy fats',
    target: { vegetables: 10, grains: 15, protein: 20, fruits: 35, dairy: 20 },
  },
];

export const DIETS: DietPreset[] = [
  {
    id: 'balanced',
    label: 'Balanced',
    emoji: '⚖️',
    description: 'Classic MyPlate proportions for everyday meals',
    target: { vegetables: 35, grains: 20, protein: 20, fruits: 15, dairy: 10 },
  },
  {
    id: 'vegetarian',
    label: 'Vegetarian',
    emoji: '🥬',
    description: 'Plant-forward with eggs, legumes & dairy',
    target: { vegetables: 35, grains: 20, protein: 20, fruits: 15, dairy: 10 },
  },
  {
    id: 'vegan',
    label: 'Vegan',
    emoji: '🌱',
    description: '100% plants, with legumes, nuts & seeds',
    target: { vegetables: 40, grains: 20, protein: 20, fruits: 10, dairy: 10 },
  },
  {
    id: 'high-protein',
    label: 'High-Protein',
    emoji: '💪',
    description: 'Extra lean protein for muscle & satiety',
    target: { vegetables: 30, grains: 15, protein: 35, fruits: 5, dairy: 15 },
  },
  {
    id: 'keto',
    label: 'Keto / Low-Carb',
    emoji: '🥑',
    description: 'Low grains & fruit, rich in veggies and fats',
    target: { vegetables: 45, grains: 5, protein: 30, fruits: 5, dairy: 15 },
  },
];

export const GROUP_WHY: Record<FoodGroupId, string> = {
  vegetables: 'Rich in fiber, potassium and vitamins A, C & K — aim to fill half your plate.',
  grains: 'Whole grains deliver steady energy, B vitamins and heart-healthy fiber.',
  protein: 'Supports muscle repair, immune health and lasting satiety.',
  fruits: 'Natural sweetness with antioxidants, vitamin C and fiber.',
  dairy: 'Calcium, vitamin D and healthy fats for strong bones and balance.',
};

export const STANDARD_GUIDELINES: GroupPercentages = {
  vegetables: 35,
  grains: 20,
  protein: 20,
  fruits: 15,
  dairy: 10,
};

export const MACRO_GUIDELINES = [
  { key: 'carbs', label: 'Carbs', min: 45, max: 65, color: '#f0ae41' },
  { key: 'protein', label: 'Protein', min: 10, max: 35, color: '#4498c8' },
  { key: 'fat', label: 'Fats', min: 20, max: 35, color: '#f76457' },
] as const;

/** Blends the selected meal type and diet into a single 100% target split. */
export function computeTargets(mealType: MealTypeId, diet: DietId): GroupPercentages {
  const meal = MEAL_TYPES.find((m) => m.id === mealType) ?? MEAL_TYPES[1];
  const plan = DIETS.find((d) => d.id === diet) ?? DIETS[0];
  const ids = Object.keys(STANDARD_GUIDELINES) as FoodGroupId[];
  const exact = ids.map((id) => ({
    id,
    base: (meal.target[id] + plan.target[id]) / 2,
  }));
  const result = {} as GroupPercentages;
  for (const item of exact) result[item.id] = Math.floor(item.base);
  let left = 100 - ids.reduce((sum, id) => sum + result[id], 0);
  const byFraction = [...exact].sort(
    (a, b) => b.base - Math.floor(b.base) - (a.base - Math.floor(a.base))
  );
  let i = 0;
  while (left > 0) {
    result[byFraction[i % byFraction.length].id] += 1;
    left -= 1;
    i += 1;
  }
  return result;
}

/** 100 minus half the total absolute deviation from the target (0–100). */
export function computeBalanceScore(actual: GroupPercentages, target: GroupPercentages): number {
  const deviation = (Object.keys(target) as FoodGroupId[]).reduce(
    (sum, id) => sum + Math.abs(actual[id] - target[id]),
    0
  );
  return Math.max(0, Math.min(100, Math.round(100 - deviation / 2)));
}

export interface MealRecommendation {
  id: string;
  name: string;
  emoji: string;
  description: string;
  target: GroupPercentages;
  foodIds: string[];
  diets: DietId[];
}

export const RECOMMENDATIONS: MealRecommendation[] = [
  {
    id: 'salmon-bowl',
    name: 'Grilled Salmon Quinoa Bowl',
    emoji: '🐟',
    description: 'Flaky salmon, fluffy quinoa, roasted broccoli & a yogurt herb drizzle.',
    target: { vegetables: 35, grains: 20, protein: 25, fruits: 10, dairy: 10 },
    foodIds: ['broccoli', 'spinach', 'quinoa', 'salmon', 'apple', 'yogurt'],
    diets: ['balanced', 'high-protein'],
  },
  {
    id: 'mediterranean',
    name: 'Mediterranean Chickpea Plate',
    emoji: '🥙',
    description: 'Crisp cucumber-tomato salad, chickpeas, brown rice & olive oil.',
    target: { vegetables: 40, grains: 20, protein: 20, fruits: 10, dairy: 10 },
    foodIds: ['cucumber', 'tomatoes', 'bell-pepper', 'brown-rice', 'chickpeas', 'orange', 'feta'],
    diets: ['balanced', 'vegetarian', 'vegan'],
  },
  {
    id: 'berry-oats',
    name: 'Berry & Yogurt Oat Bowl',
    emoji: '🫐',
    description: 'Warm oats topped with berries, banana, Greek yogurt & walnuts.',
    target: { vegetables: 10, grains: 25, protein: 20, fruits: 30, dairy: 15 },
    foodIds: ['spinach', 'oats', 'eggs', 'blueberries', 'banana', 'yogurt', 'walnuts'],
    diets: ['balanced', 'vegetarian'],
  },
  {
    id: 'post-workout',
    name: 'Post-Workout Chicken & Rice',
    emoji: '🍗',
    description: 'Grilled chicken, sweet potato, brown rice & steamed greens.',
    target: { vegetables: 30, grains: 20, protein: 35, fruits: 5, dairy: 10 },
    foodIds: ['broccoli', 'sweet-potato', 'brown-rice', 'chicken', 'milk'],
    diets: ['balanced', 'high-protein'],
  },
  {
    id: 'green-tofu',
    name: 'Ginger Tofu Veggie Stir-Fry',
    emoji: '🥦',
    description: 'Crisp broccoli, peas and peppers with tofu and a side of mango.',
    target: { vegetables: 40, grains: 20, protein: 20, fruits: 10, dairy: 10 },
    foodIds: ['broccoli', 'bell-pepper', 'peas', 'brown-rice', 'tofu', 'mango', 'olive-oil'],
    diets: ['vegan', 'vegetarian', 'balanced'],
  },
  {
    id: 'keto-plate',
    name: 'Keto Avocado & Egg Plate',
    emoji: '🥑',
    description: 'Leafy greens, avocado, eggs and salmon with olive oil.',
    target: { vegetables: 45, grains: 5, protein: 30, fruits: 5, dairy: 15 },
    foodIds: ['spinach', 'cucumber', 'broccoli', 'eggs', 'salmon', 'avocado', 'olive-oil'],
    diets: ['keto', 'high-protein'],
  },
  {
    id: 'fruit-snack',
    name: 'Fresh Fruit & Nut Snack Box',
    emoji: '🍎',
    description: 'Apple, berries, carrots, cheese and a handful of walnuts.',
    target: { vegetables: 10, grains: 5, protein: 20, fruits: 40, dairy: 25 },
    foodIds: ['carrots', 'apple', 'blueberries', 'cheese', 'walnuts'],
    diets: ['balanced', 'vegetarian', 'keto'],
  },
];
