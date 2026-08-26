export type Category =
  | 'Dairy & Eggs'
  | 'Produce'
  | 'Snacks'
  | 'Bakery'
  | 'Meat & Seafood'
  | 'Pantry'
  | 'Beverages'
  | 'Household'
  | 'Frozen'
  | 'Other';

export interface Product {
  id: string;
  name: string;
  category: Category;
  price: number;
  emoji: string;
  season?: string[];
  tags: string[];
  brand?: string;
  substitutes?: string[];
  aliases: string[];
  complementary?: string[];
}

export const productsDB: Product[] = [
  // ── Dairy & Eggs ──
  {
    id: 'milk_regular',
    name: 'Whole Milk',
    category: 'Dairy & Eggs',
    price: 3.49,
    emoji: '🥛',
    tags: ['dairy', 'milk'],
    aliases: ['milk', 'regular milk', 'whole milk'],
    substitutes: ['milk_almond', 'milk_oat'],
    complementary: ['cereal_granola', 'bread_white'],
  },
  {
    id: 'milk_almond',
    name: 'Almond Milk',
    category: 'Dairy & Eggs',
    price: 4.29,
    emoji: '🌰',
    tags: ['dairy-free', 'vegan', 'plant-based', 'milk'],
    aliases: ['almond milk', 'vegan milk'],
  },
  {
    id: 'milk_oat',
    name: 'Oat Milk',
    category: 'Dairy & Eggs',
    price: 4.79,
    emoji: '🥣',
    tags: ['dairy-free', 'vegan', 'plant-based', 'milk'],
    aliases: ['oat milk'],
  },
  {
    id: 'eggs_dozen',
    name: 'Large Eggs (12ct)',
    category: 'Dairy & Eggs',
    price: 3.99,
    emoji: '🥚',
    tags: ['eggs', 'protein'],
    aliases: ['egg', 'eggs', 'dozen eggs', 'large eggs'],
    complementary: ['bread_white', 'butter'],
  },
  {
    id: 'butter',
    name: 'Unsalted Butter',
    category: 'Dairy & Eggs',
    price: 4.49,
    emoji: '🧈',
    tags: ['dairy', 'butter', 'baking'],
    aliases: ['butter', 'unsalted butter'],
    complementary: ['bread_white', 'eggs_dozen'],
  },
  {
    id: 'cheese_cheddar',
    name: 'Sharp Cheddar',
    category: 'Dairy & Eggs',
    price: 4.99,
    emoji: '🧀',
    tags: ['cheese', 'dairy'],
    aliases: ['cheese', 'cheddar', 'cheddar cheese', 'sharp cheddar'],
    substitutes: ['cheese_mozzarella'],
  },
  {
    id: 'cheese_mozzarella',
    name: 'Mozzarella',
    category: 'Dairy & Eggs',
    price: 3.99,
    emoji: '🧀',
    tags: ['cheese', 'dairy', 'italian'],
    aliases: ['mozzarella', 'mozzarella cheese'],
  },
  {
    id: 'yogurt_greek',
    name: 'Greek Yogurt',
    category: 'Dairy & Eggs',
    price: 5.49,
    emoji: '🥄',
    tags: ['dairy', 'yogurt', 'protein', 'healthy'],
    aliases: ['yogurt', 'greek yogurt'],
  },

  // ── Produce ──
  {
    id: 'apple_organic',
    name: 'Organic Apples',
    category: 'Produce',
    price: 5.99,
    emoji: '🍎',
    season: ['Fall', 'Winter'],
    tags: ['organic', 'fruit', 'apple'],
    brand: 'Nature Farms',
    aliases: ['apple', 'apples', 'organic apple', 'organic apples'],
  },
  {
    id: 'banana',
    name: 'Bananas',
    category: 'Produce',
    price: 1.29,
    emoji: '🍌',
    tags: ['fruit', 'banana'],
    aliases: ['banana', 'bananas'],
  },
  {
    id: 'avocado',
    name: 'Avocados (3ct)',
    category: 'Produce',
    price: 4.49,
    emoji: '🥑',
    tags: ['fruit', 'healthy'],
    aliases: ['avocado', 'avocados'],
    complementary: ['tomato', 'onion'],
  },
  {
    id: 'tomato',
    name: 'Roma Tomatoes',
    category: 'Produce',
    price: 2.99,
    emoji: '🍅',
    tags: ['vegetable', 'tomato'],
    aliases: ['tomato', 'tomatoes', 'roma tomatoes'],
  },
  {
    id: 'onion',
    name: 'Yellow Onions (3lb)',
    category: 'Produce',
    price: 2.49,
    emoji: '🧅',
    tags: ['vegetable', 'onion'],
    aliases: ['onion', 'onions', 'yellow onion'],
  },
  {
    id: 'lettuce',
    name: 'Romaine Lettuce',
    category: 'Produce',
    price: 2.79,
    emoji: '🥬',
    tags: ['vegetable', 'salad', 'green'],
    aliases: ['lettuce', 'romaine', 'romaine lettuce', 'salad'],
  },
  {
    id: 'watermelon',
    name: 'Watermelon',
    category: 'Produce',
    price: 6.99,
    emoji: '🍉',
    season: ['Summer'],
    tags: ['fruit', 'melon'],
    aliases: ['watermelon', 'melon'],
  },
  {
    id: 'strawberry',
    name: 'Strawberries',
    category: 'Produce',
    price: 4.49,
    emoji: '🍓',
    season: ['Spring', 'Summer'],
    tags: ['fruit', 'berry'],
    aliases: ['strawberry', 'strawberries'],
  },
  {
    id: 'orange',
    name: 'Navel Oranges',
    category: 'Produce',
    price: 3.99,
    emoji: '🍊',
    season: ['Winter', 'Spring'],
    tags: ['fruit', 'citrus'],
    aliases: ['orange', 'oranges', 'navel oranges'],
  },

  // ── Bakery ──
  {
    id: 'bread_white',
    name: 'White Bread',
    category: 'Bakery',
    price: 2.49,
    emoji: '🍞',
    tags: ['bread', 'bakery'],
    aliases: ['bread', 'white bread', 'loaf'],
    substitutes: ['bread_wheat'],
    complementary: ['butter', 'eggs_dozen'],
  },
  {
    id: 'bread_wheat',
    name: 'Whole Wheat Bread',
    category: 'Bakery',
    price: 3.49,
    emoji: '🍞',
    tags: ['bread', 'bakery', 'healthy', 'whole grain'],
    aliases: ['wheat bread', 'whole wheat bread', 'brown bread'],
  },

  // ── Snacks ──
  {
    id: 'chips_potato',
    name: 'Classic Potato Chips',
    category: 'Snacks',
    price: 3.99,
    emoji: '🥔',
    brand: "Lay's",
    tags: ['salty', 'snack', 'chips'],
    aliases: ['chips', 'potato chips', 'lays'],
  },
  {
    id: 'cookies_chocolate',
    name: 'Chocolate Chip Cookies',
    category: 'Snacks',
    price: 4.49,
    emoji: '🍪',
    tags: ['sweet', 'snack', 'cookies'],
    aliases: ['cookies', 'chocolate chip cookies'],
  },

  // ── Pantry ──
  {
    id: 'rice_white',
    name: 'White Rice (5lb)',
    category: 'Pantry',
    price: 4.99,
    emoji: '🍚',
    tags: ['grain', 'rice', 'staple'],
    aliases: ['rice', 'white rice'],
    substitutes: ['rice_brown'],
  },
  {
    id: 'rice_brown',
    name: 'Brown Rice (5lb)',
    category: 'Pantry',
    price: 5.49,
    emoji: '🍚',
    tags: ['grain', 'rice', 'staple', 'healthy', 'whole grain'],
    aliases: ['brown rice'],
  },
  {
    id: 'pasta',
    name: 'Spaghetti',
    category: 'Pantry',
    price: 1.99,
    emoji: '🍝',
    tags: ['pasta', 'italian', 'staple'],
    aliases: ['pasta', 'spaghetti', 'noodles'],
    complementary: ['pasta_sauce'],
  },
  {
    id: 'pasta_sauce',
    name: 'Marinara Sauce',
    category: 'Pantry',
    price: 3.49,
    emoji: '🫙',
    tags: ['sauce', 'italian', 'tomato'],
    aliases: ['pasta sauce', 'marinara', 'tomato sauce', 'sauce'],
  },
  {
    id: 'cereal_granola',
    name: 'Honey Granola',
    category: 'Pantry',
    price: 4.99,
    emoji: '🥣',
    tags: ['cereal', 'breakfast', 'granola'],
    aliases: ['cereal', 'granola', 'honey granola'],
    complementary: ['milk_regular', 'yogurt_greek'],
  },
  {
    id: 'olive_oil',
    name: 'Extra Virgin Olive Oil',
    category: 'Pantry',
    price: 7.99,
    emoji: '🫒',
    tags: ['oil', 'cooking', 'healthy'],
    aliases: ['olive oil', 'oil', 'cooking oil'],
  },

  // ── Beverages ──
  {
    id: 'water_bottles',
    name: 'Spring Water (24pk)',
    category: 'Beverages',
    price: 4.99,
    emoji: '💧',
    brand: 'Aquafina',
    tags: ['water', 'drink', 'hydration'],
    aliases: ['water', 'bottled water', 'water bottles', 'spring water'],
  },
  {
    id: 'orange_juice',
    name: 'Orange Juice',
    category: 'Beverages',
    price: 4.49,
    emoji: '🧃',
    tags: ['juice', 'fruit', 'breakfast'],
    aliases: ['oj', 'orange juice', 'juice'],
  },
  {
    id: 'coffee',
    name: 'Ground Coffee',
    category: 'Beverages',
    price: 8.99,
    emoji: '☕',
    tags: ['coffee', 'caffeine', 'breakfast'],
    aliases: ['coffee', 'ground coffee'],
    complementary: ['milk_regular', 'sugar'],
  },

  // ── Meat & Seafood ──
  {
    id: 'chicken_breast',
    name: 'Chicken Breast (2lb)',
    category: 'Meat & Seafood',
    price: 8.99,
    emoji: '🍗',
    tags: ['meat', 'protein', 'chicken'],
    aliases: ['chicken', 'chicken breast'],
    complementary: ['rice_white', 'lettuce'],
  },
  {
    id: 'salmon',
    name: 'Atlantic Salmon',
    category: 'Meat & Seafood',
    price: 11.99,
    emoji: '🐟',
    tags: ['seafood', 'fish', 'protein', 'healthy', 'omega-3'],
    aliases: ['salmon', 'fish', 'atlantic salmon'],
  },

  // ── Household ──
  {
    id: 'toothpaste',
    name: 'Mint Toothpaste',
    category: 'Household',
    price: 3.49,
    emoji: '🪥',
    brand: 'Colgate',
    tags: ['hygiene', 'dental', 'toothpaste'],
    aliases: ['toothpaste', 'mint toothpaste'],
  },
  {
    id: 'paper_towels',
    name: 'Paper Towels (6pk)',
    category: 'Household',
    price: 6.99,
    emoji: '🧻',
    tags: ['household', 'cleaning'],
    aliases: ['paper towels', 'towels', 'kitchen towels'],
  },
  {
    id: 'dish_soap',
    name: 'Dish Soap',
    category: 'Household',
    price: 3.29,
    emoji: '🧴',
    tags: ['household', 'cleaning', 'dish'],
    aliases: ['dish soap', 'soap', 'dishwashing liquid'],
  },

  // ── Frozen ──
  {
    id: 'ice_cream',
    name: 'Vanilla Ice Cream',
    category: 'Frozen',
    price: 5.49,
    emoji: '🍨',
    tags: ['frozen', 'dessert', 'sweet'],
    aliases: ['ice cream', 'vanilla ice cream'],
  },
  {
    id: 'frozen_pizza',
    name: 'Pepperoni Pizza',
    category: 'Frozen',
    price: 6.99,
    emoji: '🍕',
    tags: ['frozen', 'pizza', 'meal'],
    aliases: ['frozen pizza', 'pizza', 'pepperoni pizza'],
  },
];

// ── Category colors & icons ──
export const categoryMeta: Record<Category, { color: string; bg: string; border: string }> = {
  'Dairy & Eggs': { color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
  'Produce': { color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/20' },
  'Snacks': { color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
  'Bakery': { color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
  'Meat & Seafood': { color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' },
  'Pantry': { color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20' },
  'Beverages': { color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20' },
  'Household': { color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20' },
  'Frozen': { color: 'text-sky-400', bg: 'bg-sky-500/10', border: 'border-sky-500/20' },
  'Other': { color: 'text-gray-400', bg: 'bg-gray-500/10', border: 'border-gray-500/20' },
};

// ── Helpers ──
export function findProductByAlias(query: string): Product | undefined {
  const q = query.toLowerCase().trim();
  if (!q) return undefined;

  // Exact alias match
  let match = productsDB.find(
    (p) => p.aliases.some((a) => a === q) || p.name.toLowerCase() === q
  );
  if (match) return match;

  // Partial match — query contains an alias or alias contains query
  match = productsDB.find((p) =>
    p.aliases.some((a) => q.includes(a) || a.includes(q))
  );
  return match;
}

export function searchProducts(query: string, maxPrice?: number): Product[] {
  const q = query.toLowerCase().trim();
  let results = productsDB;

  if (q) {
    results = results.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.aliases.some((a) => a.includes(q) || q.includes(a)) ||
        p.tags.some((t) => t.includes(q)) ||
        p.category.toLowerCase().includes(q) ||
        (p.brand && p.brand.toLowerCase().includes(q))
    );
  }

  if (maxPrice !== undefined) {
    results = results.filter((p) => p.price <= maxPrice);
  }

  return results;
}

export function getSubstitutes(product: Product): Product[] {
  if (!product.substitutes) return [];
  return product.substitutes
    .map((id) => productsDB.find((p) => p.id === id))
    .filter(Boolean) as Product[];
}

export function getComplementary(product: Product): Product[] {
  if (!product.complementary) return [];
  return product.complementary
    .map((id) => productsDB.find((p) => p.id === id))
    .filter(Boolean) as Product[];
}

export function getSeasonalProducts(): Product[] {
  const month = new Date().getMonth();
  let currentSeason: string;
  if (month >= 2 && month <= 4) currentSeason = 'Spring';
  else if (month >= 5 && month <= 7) currentSeason = 'Summer';
  else if (month >= 8 && month <= 10) currentSeason = 'Fall';
  else currentSeason = 'Winter';

  return productsDB.filter(
    (p) => p.season && p.season.includes(currentSeason)
  );
}

export const TEMPLATES: Record<string, { name: string; emoji: string; items: string[] }> = {
  bbq: {
    name: 'BBQ Party',
    emoji: '🍔',
    items: ['burgers', 'hot dogs', 'buns', 'cheese slices', 'chips', 'soda', 'watermelon', 'corn on the cob'],
  },
  breakfast: {
    name: 'Weekly Breakfast',
    emoji: '🍳',
    items: ['eggs', 'bacon', 'bread', 'butter', 'orange juice', 'coffee', 'bananas', 'yogurt'],
  },
  healthy: {
    name: 'Healthy Meal Prep',
    emoji: '🥗',
    items: ['chicken breast', 'brown rice', 'broccoli', 'avocado', 'eggs', 'greek yogurt', 'spinach', 'salmon'],
  },
  pantry: {
    name: 'Pantry Restock',
    emoji: '🍚',
    items: ['rice', 'pasta', 'marinara sauce', 'olive oil', 'canned beans', 'tuna', 'flour', 'sugar'],
  },
  snacks: {
    name: 'Movie Night Snacks',
    emoji: '🍿',
    items: ['popcorn', 'chips', 'soda', 'chocolate', 'ice cream', 'cookies', 'nuts'],
  },
  baking: {
    name: 'Baking Essentials',
    emoji: '🍰',
    items: ['flour', 'sugar', 'butter', 'eggs', 'baking powder', 'vanilla extract', 'chocolate chips', 'cocoa powder'],
  },
};
