export type FoodGroupId = 'vegetables' | 'fruits' | 'grains' | 'protein' | 'dairy';

export interface FoodGroup {
  id: FoodGroupId;
  name: string;
  shortName: string;
  emoji: string;
  tagline: string;
  targetMin: number;
  targetMax: number;
  share: number; // portion of the plate (dairy sits as a side)
  badge: string;
  soft: string;
  solid: string;
  text: string;
  ring: string;
  hex: string;
  hexDeep: string;
}

export interface Food {
  id: string;
  name: string;
  group: FoodGroupId;
  emoji: string;
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fiber: number;
  tags?: Array<'vegan' | 'vegetarian' | 'gluten-free' | 'dairy-free'>;
}

export interface PlateItem {
  uid: string;
  foodId: string;
}

export const FOOD_GROUPS: FoodGroup[] = [
  {
    id: 'vegetables',
    name: 'Vegetables',
    shortName: 'Veggies',
    emoji: '🥦',
    tagline: 'Fill half your plate with color',
    targetMin: 2,
    targetMax: 4,
    share: 0.4,
    badge: 'bg-leaf-100 text-leaf-900',
    soft: 'bg-leaf-100',
    solid: 'bg-leaf-500',
    text: 'text-leaf-900',
    ring: 'ring-leaf-200',
    hex: '#9fd6ae',
    hexDeep: '#6eb687',
  },
  {
    id: 'grains',
    name: 'Whole Grains',
    shortName: 'Grains',
    emoji: '🌾',
    tagline: 'Choose whole grains often',
    targetMin: 1,
    targetMax: 3,
    share: 0.2,
    badge: 'bg-citrus-100 text-citrus-900',
    soft: 'bg-citrus-100',
    solid: 'bg-citrus-500',
    text: 'text-citrus-900',
    ring: 'ring-citrus-200',
    hex: '#f9d07b',
    hexDeep: '#f0ae41',
  },
  {
    id: 'protein',
    name: 'Proteins',
    shortName: 'Proteins',
    emoji: '🍗',
    tagline: 'Lean, varied & satisfying',
    targetMin: 1,
    targetMax: 2,
    share: 0.2,
    badge: 'bg-coral-100 text-coral-900',
    soft: 'bg-coral-100',
    solid: 'bg-coral-500',
    text: 'text-coral-900',
    ring: 'ring-coral-200',
    hex: '#ffaca0',
    hexDeep: '#f67a6b',
  },
  {
    id: 'fruits',
    name: 'Fruits',
    shortName: 'Fruits',
    emoji: '🍓',
    tagline: 'Bright, sweet & fiber-rich',
    targetMin: 1,
    targetMax: 2,
    share: 0.2,
    badge: 'bg-orange-100 text-orange-900',
    soft: 'bg-orange-100',
    solid: 'bg-orange-500',
    text: 'text-orange-900',
    ring: 'ring-orange-200',
    hex: '#ffc184',
    hexDeep: '#ff9b45',
  },
  {
    id: 'dairy',
    name: 'Dairy & Healthy Fats',
    shortName: 'Dairy & Fats',
    emoji: '🥑',
    tagline: 'Calcium, healthy fats & balance',
    targetMin: 1,
    targetMax: 2,
    share: 0,
    badge: 'bg-sky-100 text-sky-900',
    soft: 'bg-sky-100',
    solid: 'bg-sky-500',
    text: 'text-sky-900',
    ring: 'ring-sky-200',
    hex: '#a7d6ee',
    hexDeep: '#72b8de',
  },
];

export const GROUP_BY_ID = Object.fromEntries(
  FOOD_GROUPS.map((g) => [g.id, g])
) as Record<FoodGroupId, FoodGroup>;

export const FOODS: Food[] = [
  // Vegetables
  { id: 'broccoli', name: 'Broccoli', group: 'vegetables', emoji: '🥦', serving: '1 cup', calories: 55, protein: 3.7, carbs: 11, fiber: 5, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },
  { id: 'spinach', name: 'Spinach', group: 'vegetables', emoji: '🥬', serving: '1 cup', calories: 7, protein: 0.9, carbs: 1, fiber: 0.6, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },
  { id: 'carrots', name: 'Carrots', group: 'vegetables', emoji: '🥕', serving: '1 cup', calories: 41, protein: 0.9, carbs: 10, fiber: 3, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },
  { id: 'tomatoes', name: 'Tomatoes', group: 'vegetables', emoji: '🍅', serving: '1 cup', calories: 22, protein: 1, carbs: 5, fiber: 1.5, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },
  { id: 'bell-pepper', name: 'Bell Pepper', group: 'vegetables', emoji: '🫑', serving: '1 cup', calories: 31, protein: 1, carbs: 7, fiber: 2.5, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },
  { id: 'cucumber', name: 'Cucumber', group: 'vegetables', emoji: '🥒', serving: '1 cup', calories: 16, protein: 0.7, carbs: 4, fiber: 0.5, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },
  { id: 'sweet-potato', name: 'Sweet Potato', group: 'vegetables', emoji: '🍠', serving: '1 medium', calories: 112, protein: 2, carbs: 26, fiber: 4, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },
  { id: 'avocado', name: 'Avocado', group: 'dairy', emoji: '🥑', serving: '½ medium', calories: 120, protein: 1.5, carbs: 6, fiber: 5, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },
  { id: 'peas', name: 'Green Peas', group: 'vegetables', emoji: '🫛', serving: '1 cup', calories: 81, protein: 5.4, carbs: 15, fiber: 5.5, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },
  { id: 'corn', name: 'Sweet Corn', group: 'vegetables', emoji: '🌽', serving: '1 cup', calories: 96, protein: 3.4, carbs: 21, fiber: 2.4, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },

  // Fruits
  { id: 'apple', name: 'Apple', group: 'fruits', emoji: '🍎', serving: '1 medium', calories: 95, protein: 0.5, carbs: 25, fiber: 4.4, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },
  { id: 'banana', name: 'Banana', group: 'fruits', emoji: '🍌', serving: '1 medium', calories: 105, protein: 1.3, carbs: 27, fiber: 3.1, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },
  { id: 'strawberries', name: 'Strawberries', group: 'fruits', emoji: '🍓', serving: '1 cup', calories: 49, protein: 1, carbs: 12, fiber: 3, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },
  { id: 'blueberries', name: 'Blueberries', group: 'fruits', emoji: '🫐', serving: '1 cup', calories: 84, protein: 1.1, carbs: 21, fiber: 3.6, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },
  { id: 'orange', name: 'Orange', group: 'fruits', emoji: '🍊', serving: '1 medium', calories: 62, protein: 1.2, carbs: 15, fiber: 3.1, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },
  { id: 'grapes', name: 'Grapes', group: 'fruits', emoji: '🍇', serving: '1 cup', calories: 104, protein: 1.1, carbs: 27, fiber: 1.4, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },
  { id: 'mango', name: 'Mango', group: 'fruits', emoji: '🥭', serving: '1 cup', calories: 99, protein: 1.4, carbs: 25, fiber: 2.6, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },
  { id: 'watermelon', name: 'Watermelon', group: 'fruits', emoji: '🍉', serving: '1 cup', calories: 46, protein: 0.9, carbs: 12, fiber: 0.6, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },
  { id: 'peach', name: 'Peach', group: 'fruits', emoji: '🍑', serving: '1 medium', calories: 59, protein: 1.4, carbs: 14, fiber: 2.2, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },
  { id: 'kiwi', name: 'Kiwi', group: 'fruits', emoji: '🥝', serving: '2 medium', calories: 84, protein: 1.6, carbs: 20, fiber: 4.2, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },

  // Grains
  { id: 'oats', name: 'Oatmeal', group: 'grains', emoji: '🥣', serving: '1 cup cooked', calories: 154, protein: 5.3, carbs: 27, fiber: 4, tags: ['vegan', 'vegetarian', 'dairy-free'] },
  { id: 'brown-rice', name: 'Brown Rice', group: 'grains', emoji: '🍚', serving: '1 cup cooked', calories: 216, protein: 5, carbs: 45, fiber: 3.5, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },
  { id: 'quinoa', name: 'Quinoa', group: 'grains', emoji: '🌾', serving: '1 cup cooked', calories: 222, protein: 8, carbs: 39, fiber: 5.2, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },
  { id: 'whole-wheat-bread', name: 'Whole Wheat Bread', group: 'grains', emoji: '🍞', serving: '2 slices', calories: 140, protein: 7, carbs: 24, fiber: 4, tags: ['vegan', 'vegetarian', 'dairy-free'] },
  { id: 'whole-wheat-pasta', name: 'Whole Wheat Pasta', group: 'grains', emoji: '🍝', serving: '1 cup cooked', calories: 174, protein: 7, carbs: 37, fiber: 6, tags: ['vegan', 'vegetarian', 'dairy-free'] },
  { id: 'tortilla', name: 'Whole Grain Tortilla', group: 'grains', emoji: '🫓', serving: '1 medium', calories: 110, protein: 3.5, carbs: 20, fiber: 3, tags: ['vegan', 'vegetarian', 'dairy-free'] },
  { id: 'barley', name: 'Barley', group: 'grains', emoji: '🥖', serving: '1 cup cooked', calories: 193, protein: 6, carbs: 42, fiber: 6, tags: ['vegan', 'vegetarian', 'dairy-free'] },
  { id: 'granola', name: 'Granola', group: 'grains', emoji: '🥨', serving: '½ cup', calories: 220, protein: 5, carbs: 34, fiber: 4, tags: ['vegan', 'vegetarian', 'dairy-free'] },

  // Protein
  { id: 'salmon', name: 'Salmon', group: 'protein', emoji: '🐟', serving: '3 oz', calories: 177, protein: 22, carbs: 0, fiber: 0, tags: ['gluten-free', 'dairy-free'] },
  { id: 'chicken', name: 'Grilled Chicken', group: 'protein', emoji: '🍗', serving: '3 oz', calories: 140, protein: 26, carbs: 0, fiber: 0, tags: ['gluten-free', 'dairy-free'] },
  { id: 'eggs', name: 'Eggs', group: 'protein', emoji: '🥚', serving: '2 large', calories: 143, protein: 12.6, carbs: 0.7, fiber: 0, tags: ['vegetarian', 'gluten-free', 'dairy-free'] },
  { id: 'tofu', name: 'Tofu', group: 'protein', emoji: '🧈', serving: '½ cup', calories: 94, protein: 10, carbs: 2, fiber: 1, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },
  { id: 'lentils', name: 'Lentils', group: 'protein', emoji: '🫘', serving: '1 cup cooked', calories: 230, protein: 18, carbs: 40, fiber: 15.5, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },
  { id: 'chickpeas', name: 'Chickpeas', group: 'protein', emoji: '🫘', serving: '1 cup', calories: 164, protein: 8.9, carbs: 27, fiber: 7.6, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },
  { id: 'shrimp', name: 'Shrimp', group: 'protein', emoji: '🦐', serving: '3 oz', calories: 84, protein: 20, carbs: 0, fiber: 0, tags: ['gluten-free', 'dairy-free'] },
  { id: 'turkey', name: 'Turkey', group: 'protein', emoji: '🍖', serving: '3 oz', calories: 125, protein: 24, carbs: 0, fiber: 0, tags: ['gluten-free', 'dairy-free'] },
  { id: 'beans', name: 'Black Beans', group: 'protein', emoji: '🫘', serving: '1 cup', calories: 227, protein: 15, carbs: 41, fiber: 15, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },
  { id: 'nuts', name: 'Almonds', group: 'protein', emoji: '🥜', serving: '1 oz', calories: 164, protein: 6, carbs: 6, fiber: 3.5, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },

  // Dairy & Alternatives
  { id: 'milk', name: 'Milk', group: 'dairy', emoji: '🥛', serving: '1 cup', calories: 122, protein: 8, carbs: 12, fiber: 0, tags: ['vegetarian', 'gluten-free'] },
  { id: 'yogurt', name: 'Greek Yogurt', group: 'dairy', emoji: '🥣', serving: '¾ cup', calories: 130, protein: 17, carbs: 7, fiber: 0, tags: ['vegetarian', 'gluten-free'] },
  { id: 'cheese', name: 'Cheese', group: 'dairy', emoji: '🧀', serving: '1½ oz', calories: 160, protein: 11, carbs: 1, fiber: 0, tags: ['vegetarian', 'gluten-free'] },
  { id: 'oat-milk', name: 'Oat Milk', group: 'dairy', emoji: '🥛', serving: '1 cup', calories: 90, protein: 3, carbs: 16, fiber: 2, tags: ['vegan', 'vegetarian', 'dairy-free'] },
  { id: 'soy-yogurt', name: 'Soy Yogurt', group: 'dairy', emoji: '🥣', serving: '¾ cup', calories: 110, protein: 8, carbs: 9, fiber: 1, tags: ['vegan', 'vegetarian', 'dairy-free'] },
  { id: 'kefir', name: 'Kefir', group: 'dairy', emoji: '🧋', serving: '1 cup', calories: 110, protein: 9, carbs: 11, fiber: 0, tags: ['vegetarian', 'gluten-free'] },
  { id: 'olive-oil', name: 'Olive Oil', group: 'dairy', emoji: '🫒', serving: '1 tbsp', calories: 119, protein: 0, carbs: 0, fiber: 0, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },
  { id: 'walnuts', name: 'Walnuts', group: 'dairy', emoji: '🌰', serving: '1 oz', calories: 185, protein: 4.3, carbs: 4, fiber: 1.9, tags: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'] },
];

export const FOOD_BY_ID = Object.fromEntries(FOODS.map((f) => [f.id, f])) as Record<string, Food>;

export interface MealPreset {
  id: string;
  name: string;
  description: string;
  emoji: string;
  foodIds: string[];
}

export const PRESETS: MealPreset[] = [
  {
    id: 'mediterranean',
    name: 'Mediterranean Lunch',
    description: 'Colorful, crisp & heart-healthy',
    emoji: '🫒',
    foodIds: ['spinach', 'tomatoes', 'cucumber', 'strawberries', 'quinoa', 'salmon', 'yogurt'],
  },
  {
    id: 'breakfast',
    name: 'Morning Boost',
    description: 'Warm, energizing & fiber-packed',
    emoji: '☀️',
    foodIds: ['banana', 'blueberries', 'oats', 'eggs', 'milk'],
  },
  {
    id: 'plant-power',
    name: 'Plant Power Bowl',
    description: '100% plant-based & satisfying',
    emoji: '🌱',
    foodIds: ['broccoli', 'sweet-potato', 'avocado', 'mango', 'brown-rice', 'lentils', 'soy-yogurt'],
  },
  {
    id: 'taco',
    name: 'Fresh Taco Plate',
    description: 'Zesty, bright & balanced',
    emoji: '🌮',
    foodIds: ['bell-pepper', 'corn', 'carrots', 'orange', 'tortilla', 'beans', 'cheese'],
  },
];

export const TIPS = [
  {
    emoji: '🌈',
    title: 'Eat the rainbow',
    text: 'Different colors mean different nutrients. Aim for at least three veggie colors per meal.',
    color: 'bg-leaf-50 border-leaf-100',
  },
  {
    emoji: '🌾',
    title: 'Make grains whole',
    text: 'Swap refined grains for oats, quinoa, or brown rice to keep fiber and energy steady.',
    color: 'bg-citrus-50 border-citrus-100',
  },
  {
    emoji: '🐟',
    title: 'Mix up your protein',
    text: 'Include beans, fish, eggs, or tofu across the week for a wider range of amino acids.',
    color: 'bg-sky-50 border-sky-100',
  },
  {
    emoji: '🥛',
    title: 'Keep it balanced',
    text: 'A serving of dairy or a fortified alternative adds calcium without crowding the plate.',
    color: 'bg-coral-50 border-coral-100',
  },
];
