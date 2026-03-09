export const CATEGORIES = [
  { id: 'produce', name: 'Produce', icon: '🥬', order: 1 },
  { id: 'dairy', name: 'Dairy & Eggs', icon: '🥛', order: 2 },
  { id: 'meat', name: 'Meat & Seafood', icon: '🥩', order: 3 },
  { id: 'bakery', name: 'Bakery', icon: '🍞', order: 4 },
  { id: 'frozen', name: 'Frozen', icon: '🧊', order: 5 },
  { id: 'pantry', name: 'Pantry & Canned', icon: '🥫', order: 6 },
  { id: 'snacks', name: 'Snacks', icon: '🍿', order: 7 },
  { id: 'beverages', name: 'Beverages', icon: '🥤', order: 8 },
  { id: 'household', name: 'Household', icon: '🧹', order: 9 },
  { id: 'personal', name: 'Personal Care', icon: '🧴', order: 10 },
  { id: 'other', name: 'Other', icon: '📦', order: 11 },
];

export const CATEGORY_MAP = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
);

// Common grocery items mapped to their typical category
export const COMMON_ITEMS = {
  // Produce
  apples: 'produce', bananas: 'produce', oranges: 'produce', lemons: 'produce', limes: 'produce',
  grapes: 'produce', strawberries: 'produce', blueberries: 'produce', raspberries: 'produce',
  avocado: 'produce', avocados: 'produce', tomatoes: 'produce', tomato: 'produce',
  potatoes: 'produce', potato: 'produce', onions: 'produce', onion: 'produce',
  garlic: 'produce', ginger: 'produce', carrots: 'produce', celery: 'produce',
  broccoli: 'produce', cauliflower: 'produce', spinach: 'produce', kale: 'produce',
  lettuce: 'produce', cucumber: 'produce', cucumbers: 'produce', peppers: 'produce',
  'bell peppers': 'produce', mushrooms: 'produce', corn: 'produce', zucchini: 'produce',
  'sweet potatoes': 'produce', cilantro: 'produce', parsley: 'produce', basil: 'produce',
  mint: 'produce', jalapenos: 'produce', 'green onions': 'produce', cabbage: 'produce',

  // Dairy & Eggs
  milk: 'dairy', eggs: 'dairy', butter: 'dairy', cheese: 'dairy', 'cream cheese': 'dairy',
  yogurt: 'dairy', 'sour cream': 'dairy', 'heavy cream': 'dairy', 'half and half': 'dairy',
  'whipped cream': 'dairy', 'cottage cheese': 'dairy', 'shredded cheese': 'dairy',
  parmesan: 'dairy', mozzarella: 'dairy', cheddar: 'dairy', 'almond milk': 'dairy',
  'oat milk': 'dairy', creamer: 'dairy',

  // Meat & Seafood
  chicken: 'meat', 'chicken breast': 'meat', 'chicken thighs': 'meat',
  'ground beef': 'meat', steak: 'meat', 'beef roast': 'meat',
  pork: 'meat', 'pork chops': 'meat', bacon: 'meat', sausage: 'meat',
  'ground turkey': 'meat', turkey: 'meat', ham: 'meat',
  salmon: 'meat', shrimp: 'meat', tuna: 'meat', tilapia: 'meat', cod: 'meat',
  'deli meat': 'meat', 'lunch meat': 'meat', 'hot dogs': 'meat',

  // Bakery
  bread: 'bakery', bagels: 'bakery', tortillas: 'bakery', rolls: 'bakery',
  buns: 'bakery', 'hamburger buns': 'bakery', 'hot dog buns': 'bakery',
  croissants: 'bakery', muffins: 'bakery', donuts: 'bakery', cake: 'bakery',
  'pita bread': 'bakery', 'english muffins': 'bakery', naan: 'bakery',

  // Frozen
  'ice cream': 'frozen', 'frozen pizza': 'frozen', 'frozen vegetables': 'frozen',
  'frozen fruit': 'frozen', 'frozen waffles': 'frozen', 'frozen fries': 'frozen',
  'frozen meals': 'frozen', 'frozen chicken': 'frozen', 'pizza rolls': 'frozen',
  popsicles: 'frozen',

  // Pantry
  rice: 'pantry', pasta: 'pantry', 'spaghetti': 'pantry', noodles: 'pantry',
  flour: 'pantry', sugar: 'pantry', 'brown sugar': 'pantry',
  'olive oil': 'pantry', 'vegetable oil': 'pantry', 'cooking spray': 'pantry',
  salt: 'pantry', pepper: 'pantry', 'baking soda': 'pantry', 'baking powder': 'pantry',
  'vanilla extract': 'pantry', vinegar: 'pantry', 'soy sauce': 'pantry',
  ketchup: 'pantry', mustard: 'pantry', mayonnaise: 'pantry', 'hot sauce': 'pantry',
  'salsa': 'pantry', 'tomato sauce': 'pantry', 'tomato paste': 'pantry',
  'chicken broth': 'pantry', 'beef broth': 'pantry', 'vegetable broth': 'pantry',
  'canned tomatoes': 'pantry', 'canned beans': 'pantry', 'black beans': 'pantry',
  'kidney beans': 'pantry', 'peanut butter': 'pantry', jelly: 'pantry', jam: 'pantry',
  honey: 'pantry', 'maple syrup': 'pantry', oatmeal: 'pantry', oats: 'pantry',
  cereal: 'pantry', 'pancake mix': 'pantry', 'mac and cheese': 'pantry',
  'canned tuna': 'pantry', 'canned soup': 'pantry', breadcrumbs: 'pantry',
  'coconut milk': 'pantry',

  // Snacks
  chips: 'snacks', crackers: 'snacks', pretzels: 'snacks', popcorn: 'snacks',
  nuts: 'snacks', almonds: 'snacks', peanuts: 'snacks', cashews: 'snacks',
  'trail mix': 'snacks', granola: 'snacks', 'granola bars': 'snacks',
  cookies: 'snacks', 'fruit snacks': 'snacks', 'dried fruit': 'snacks',
  chocolate: 'snacks', candy: 'snacks', hummus: 'snacks',

  // Beverages
  water: 'beverages', 'sparkling water': 'beverages', soda: 'beverages',
  juice: 'beverages', 'orange juice': 'beverages', 'apple juice': 'beverages',
  coffee: 'beverages', tea: 'beverages', 'iced tea': 'beverages',
  beer: 'beverages', wine: 'beverages', 'energy drinks': 'beverages',
  lemonade: 'beverages', kombucha: 'beverages', 'coconut water': 'beverages',

  // Household
  'paper towels': 'household', 'toilet paper': 'household', napkins: 'household',
  'trash bags': 'household', 'dish soap': 'household', 'laundry detergent': 'household',
  'dryer sheets': 'household', sponges: 'household', 'aluminum foil': 'household',
  'plastic wrap': 'household', 'zip bags': 'household', 'ziploc bags': 'household',
  'cleaning spray': 'household', bleach: 'household', windex: 'household',
  'paper plates': 'household', batteries: 'household', 'light bulbs': 'household',

  // Personal Care
  shampoo: 'personal', conditioner: 'personal', 'body wash': 'personal',
  soap: 'personal', toothpaste: 'personal', 'dental floss': 'personal',
  deodorant: 'personal', lotion: 'personal', sunscreen: 'personal',
  razors: 'personal', tissues: 'personal', 'hand sanitizer': 'personal',
  'band aids': 'personal', medicine: 'personal', vitamins: 'personal',
};

export function guessCategory(itemName) {
  const lower = itemName.toLowerCase().trim();
  if (COMMON_ITEMS[lower]) return COMMON_ITEMS[lower];

  // Try partial matching
  for (const [key, category] of Object.entries(COMMON_ITEMS)) {
    if (lower.includes(key) || key.includes(lower)) {
      return category;
    }
  }

  return 'other';
}

export function getCommonItemNames() {
  return Object.keys(COMMON_ITEMS).sort();
}
