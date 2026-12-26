import type { DietPlanInput } from "@/lib/schemas";

/*
 * SAMPLE meal ideas for the /diet page. General information, not medical
 * advice. Rules (CLAUDE.md, "Diet content"):
 *  - no calorie targets, gram quantities, macro numbers or nutrition values;
 *  - no promised outcomes;
 *  - household measures only as generic examples, labelled as varying per person;
 *  - Jain plans: no onion, garlic or root vegetables;
 *  - fish and meat only in non-vegetarian plans, eggs only in eggetarian and
 *    non-vegetarian plans.
 */

const PORTIONS = "Household measures are examples. Portions vary per person.";

export const dietPlans: DietPlanInput[] = [
  {
    slug: "vegetarian-general",
    name: "Vegetarian everyday day",
    dietType: "vegetarian",
    goal: "general",
    summary: "Home-style Gujarati and North Indian food, with dal, curd and vegetables at most meals.",
    meals: [
      { timeOfDay: "early-morning", title: "Water and nuts", items: ["Warm water", "A few soaked almonds and walnuts"] },
      { timeOfDay: "breakfast", title: "Vegetable poha", items: ["Poha with peas and peanuts", "A glass of buttermilk"] },
      {
        timeOfDay: "lunch",
        title: "Dal, rice and sabzi",
        items: ["A bowl of dal", "Rice or two rotis", "Seasonal sabzi", "Cucumber and tomato salad", "A bowl of curd"],
        note: PORTIONS,
      },
      { timeOfDay: "evening-snack", title: "Roasted chana and fruit", items: ["Roasted chana", "A seasonal fruit"] },
      { timeOfDay: "dinner", title: "Khichdi and kadhi", items: ["Moong dal khichdi", "Gujarati kadhi", "Sautéed vegetables"] },
    ],
    tips: [
      "Have dal, curd, paneer or sprouts at most meals.",
      "Fill about half the plate with vegetables.",
      "Keep fried snacks for now and then.",
    ],
    isSample: true,
    order: 1,
  },
  {
    slug: "vegetarian-muscle",
    name: "Vegetarian training day",
    dietType: "vegetarian",
    goal: "muscle",
    summary: "A vegetarian day with a protein-rich food at every meal, for people training for strength.",
    meals: [
      { timeOfDay: "early-morning", title: "Milk and nuts", items: ["A glass of milk", "A few soaked almonds"] },
      { timeOfDay: "breakfast", title: "Besan chilla and paneer", items: ["Besan chilla with vegetables", "Paneer bhurji", "Mint chutney"] },
      {
        timeOfDay: "lunch",
        title: "Rajma chawal",
        items: ["Rajma", "Rice or two rotis", "Kachumber salad", "A bowl of curd"],
        note: PORTIONS,
      },
      {
        timeOfDay: "evening-snack",
        title: "Sprouts chaat",
        items: ["Moong sprouts chaat with tomato and lemon", "A glass of buttermilk"],
        note: "A good slot for a snack on training days.",
      },
      { timeOfDay: "dinner", title: "Paneer and dal", items: ["Paneer tikka or palak paneer", "A bowl of dal", "Rotis", "Salad"] },
    ],
    tips: [
      "Add a protein food to every meal: dal, paneer, curd, soya chunks, sprouts or milk.",
      "Eat a meal or snack in the hours after training.",
      "Spread food across the day rather than one large meal.",
    ],
    isSample: true,
    order: 2,
  },
  {
    slug: "vegetarian-weight-management",
    name: "Vegetarian lighter day",
    dietType: "vegetarian",
    goal: "weight-management",
    summary: "Lighter vegetarian meals built around vegetables, dal and millet rotis.",
    meals: [
      { timeOfDay: "early-morning", title: "Water first", items: ["Warm water", "A few soaked almonds"] },
      { timeOfDay: "breakfast", title: "Moong dal chilla", items: ["Moong dal chilla with grated vegetables", "Coriander chutney"] },
      {
        timeOfDay: "lunch",
        title: "Millet roti thali",
        items: ["Jowar or bajra roti", "A bowl of dal", "Seasonal sabzi", "A large salad", "Buttermilk"],
        note: PORTIONS,
      },
      { timeOfDay: "evening-snack", title: "Fruit and chaas", items: ["A seasonal fruit", "Masala chaas"] },
      { timeOfDay: "dinner", title: "Dal soup and vegetables", items: ["Mixed dal soup", "Sautéed vegetables", "A roti if you are hungry"] },
    ],
    tips: [
      "Start lunch and dinner with salad or vegetables.",
      "Eat slowly and stop when comfortably full.",
      "Choose roasted snacks over fried ones.",
    ],
    isSample: true,
    order: 3,
  },
  {
    slug: "eggetarian-general",
    name: "Eggetarian everyday day",
    dietType: "eggetarian",
    goal: "general",
    summary: "Vegetarian home food with eggs added at breakfast and dinner.",
    meals: [
      { timeOfDay: "early-morning", title: "Water and nuts", items: ["Warm water", "A few soaked almonds"] },
      { timeOfDay: "breakfast", title: "Vegetable omelette", items: ["Omelette with onion, tomato and spinach", "Whole wheat toast"] },
      {
        timeOfDay: "lunch",
        title: "Dal, rice and sabzi",
        items: ["A bowl of dal", "Rice or two rotis", "Seasonal sabzi", "Salad", "Curd"],
        note: PORTIONS,
      },
      { timeOfDay: "evening-snack", title: "Fruit and chana", items: ["A seasonal fruit", "Roasted chana"] },
      { timeOfDay: "dinner", title: "Egg curry", items: ["Egg curry", "Rotis", "Salad"] },
    ],
    tips: [
      "Eggs, dal and curd make an easy protein food at each meal.",
      "Fill about half the plate with vegetables.",
      "Choose whole wheat or millet rotis when you can.",
    ],
    isSample: true,
    order: 4,
  },
  {
    slug: "eggetarian-muscle",
    name: "Eggetarian training day",
    dietType: "eggetarian",
    goal: "muscle",
    summary: "Eggs, dal and paneer spread through the day, for people training for strength.",
    meals: [
      { timeOfDay: "early-morning", title: "Milk and banana", items: ["A glass of milk", "A banana"] },
      { timeOfDay: "breakfast", title: "Egg bhurji", items: ["Egg bhurji", "Two rotis or whole wheat toast"], note: PORTIONS },
      { timeOfDay: "lunch", title: "Chole and rice", items: ["Chole", "Rice", "Kachumber salad", "A bowl of curd"] },
      {
        timeOfDay: "evening-snack",
        title: "Boiled eggs",
        items: ["Boiled eggs with pepper", "Roasted chana"],
        note: "A good slot for a snack on training days.",
      },
      { timeOfDay: "dinner", title: "Paneer, dal and rotis", items: ["Paneer sabzi", "A bowl of dal", "Rotis", "Salad"] },
    ],
    tips: [
      "Have a protein food at every meal: eggs, dal, paneer, curd or sprouts.",
      "Eat a meal or snack in the hours after training.",
      "Drink water through the day, more on training days.",
    ],
    isSample: true,
    order: 5,
  },
  {
    slug: "non-vegetarian-general",
    name: "Non-vegetarian everyday day",
    dietType: "non-vegetarian",
    goal: "general",
    summary: "Home-style meals with chicken or fish at some meals and dal at others.",
    meals: [
      { timeOfDay: "early-morning", title: "Water and nuts", items: ["Warm water", "A few soaked almonds"] },
      { timeOfDay: "breakfast", title: "Idli and sambar", items: ["Idli", "Sambar", "Coconut chutney"] },
      {
        timeOfDay: "lunch",
        title: "Chicken curry and rice",
        items: ["Home-style chicken curry", "Rice or two rotis", "Seasonal sabzi", "Salad"],
        note: PORTIONS,
      },
      { timeOfDay: "evening-snack", title: "Sprouts and fruit", items: ["Sprouts chaat", "A seasonal fruit"] },
      { timeOfDay: "dinner", title: "Grilled fish", items: ["Grilled or pan-cooked fish", "Sautéed vegetables", "Rotis", "A bowl of dal"] },
    ],
    tips: [
      "Grill, roast or curry meat and fish more often than frying them.",
      "Fill about half the plate with vegetables.",
      "Dal and curd still count on non-vegetarian days.",
    ],
    isSample: true,
    order: 6,
  },
  {
    slug: "non-vegetarian-muscle",
    name: "Non-vegetarian training day",
    dietType: "non-vegetarian",
    goal: "muscle",
    summary: "Eggs, chicken, fish and dal spread through the day, for people training for strength.",
    meals: [
      { timeOfDay: "early-morning", title: "Milk and banana", items: ["A glass of milk", "A banana"] },
      { timeOfDay: "breakfast", title: "Eggs and toast", items: ["Boiled eggs or an omelette", "Whole wheat toast", "A seasonal fruit"] },
      {
        timeOfDay: "lunch",
        title: "Chicken pulao",
        items: ["Chicken pulao", "Cucumber raita", "Salad"],
        note: PORTIONS,
      },
      {
        timeOfDay: "evening-snack",
        title: "Chana and chaas",
        items: ["Roasted chana or boiled eggs", "A glass of buttermilk"],
        note: "A good slot for a snack on training days.",
      },
      { timeOfDay: "dinner", title: "Fish curry and dal", items: ["Fish curry", "A bowl of dal", "Rice or rotis", "Sautéed vegetables"] },
    ],
    tips: [
      "Have a protein food at every meal: eggs, chicken, fish, dal or curd.",
      "Eat a meal or snack in the hours after training.",
      "Spread food across the day rather than one large meal.",
    ],
    isSample: true,
    order: 7,
  },
  {
    slug: "jain-general",
    name: "Jain everyday day",
    dietType: "jain",
    goal: "general",
    summary: "Jain home food with no onion, garlic or root vegetables, and dinner before sunset.",
    meals: [
      { timeOfDay: "early-morning", title: "Water and nuts", items: ["Warm water", "A few soaked almonds and walnuts"] },
      { timeOfDay: "breakfast", title: "Methi thepla", items: ["Methi thepla", "A bowl of curd", "A seasonal fruit"] },
      {
        timeOfDay: "lunch",
        title: "Dal, rice and cabbage sabzi",
        items: ["A bowl of tuvar dal", "Rice or two rotis", "Cabbage or lauki sabzi", "Cucumber salad"],
        note: PORTIONS,
      },
      { timeOfDay: "evening-snack", title: "Makhana and chaas", items: ["Roasted makhana", "A glass of buttermilk"] },
      {
        timeOfDay: "dinner",
        title: "Early khichdi",
        items: ["Moong dal khichdi", "Kadhi", "Tindora or bhindi sabzi"],
        note: "Many Jain families eat dinner before sunset.",
      },
    ],
    tips: [
      "Moong, tuvar and chana dal, paneer and curd are protein foods that fit a Jain diet.",
      "Gourds, beans, cabbage, bhindi and leafy greens keep the plate full of vegetables.",
      "Made without onion, garlic, potato, carrot or other root vegetables.",
    ],
    isSample: true,
    order: 8,
  },
];
