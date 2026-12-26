/*
 * Diet section content and rules (#diet on the one page). Everything here is SAMPLE meal ideas
 * and general information, not medical advice. Rules (CLAUDE.md, "Diet content"):
 *  - no calorie targets, gram quantities, macro numbers or per-food nutrition values;
 *  - no promised outcomes;
 *  - never claim that a dietitian or nutritionist works at the gym;
 *  - household measures only as generic examples, labelled as varying per person.
 *
 * Hash hints (never trusted, checked against the lists below):
 *   #diet?type=<diet type>&goal=<diet goal>   selects a sample day
 *   #trial?diet=1&type=<diet type>            ticks diet guidance on the trial form
 */

import { gym, whatsappHref } from "@/lib/gym";
import { DIET_GOAL_LABELS, DIET_GOALS, DIET_TYPE_LABELS, DIET_TYPES, type DietGoal, type DietType } from "@/lib/schemas";
import { buildHash } from "@/lib/hash";
import { TRIAL_ID } from "@/lib/trial";

/** Anchor id of the diet section on the one page. */
export const DIET_ID = "diet";

/** Shown with every diet surface. */
export const DIET_LABEL = "Sample meal ideas";
export const DIET_DISCLAIMER = "Sample meal ideas and general information, not medical advice.";
export const DIET_SAFETY =
  "If you have a medical condition, allergy, or are pregnant, speak to a doctor or registered dietitian first.";
export const PORTION_NOTE = "Household measures such as a bowl of dal or two rotis are examples. Portions vary per person.";

type PlanKey = { dietType: DietType; goal: DietGoal; slug: string };

/** The first goal a diet type has a sample day for, else the first plan overall. */
export function resolveSelection<T extends PlanKey>(
  plans: T[],
  rawType: unknown,
  rawGoal: unknown,
): { plan: T | null; dietType: DietType | null; goal: DietGoal | null } {
  const clean = (value: unknown) => (typeof value === "string" ? value.trim().toLowerCase() : "");
  const type = DIET_TYPES.find((value) => value === clean(rawType)) ?? null;
  const goal = DIET_GOALS.find((value) => value === clean(rawGoal)) ?? null;
  const exact = plans.find((plan) => plan.dietType === type && plan.goal === goal);
  const byType = plans.find((plan) => plan.dietType === type);
  const plan = exact ?? byType ?? plans[0] ?? null;
  return { plan, dietType: plan?.dietType ?? null, goal: plan?.goal ?? null };
}

/** Goals that have a sample day for a diet type, in the standard order. */
export function goalsFor<T extends PlanKey>(plans: T[], dietType: DietType): DietGoal[] {
  return DIET_GOALS.filter((goal) => plans.some((plan) => plan.dietType === dietType && plan.goal === goal));
}

/** Diet types that have at least one sample day. */
export function typesWithPlans<T extends PlanKey>(plans: T[]): DietType[] {
  return DIET_TYPES.filter((type) => plans.some((plan) => plan.dietType === type));
}

/** Full hash of the diet section with an optional sample day: "#diet?type=jain&goal=general". */
export function dietUrl({ type, goal }: { type?: DietType | null; goal?: DietGoal | null } = {}): string {
  return buildHash(DIET_ID, { type, goal });
}

/** Trial link that ticks "Interested in diet guidance" (and the food preference when known). */
export function dietTrialUrl(type?: DietType | null): string {
  return buildHash(TRIAL_ID, { diet: "1", type });
}

/** Pre-filled WhatsApp message about one sample day, or null when no number is set. */
export function dietWhatsappHref(planName: string, dietType: DietType, goal: DietGoal): string | null {
  if (!gym.contact.whatsapp) return null;
  return whatsappHref(
    gym.contact.whatsapp,
    `Hi, I saw the sample meal ideas on the ${gym.name} website (${planName}: ${DIET_TYPE_LABELS[dietType]}, ${DIET_GOAL_LABELS[goal]}). Can we talk about it?`,
  );
}

export type FoodMark = "veg" | "egg" | "non-veg";

const MEAT_OR_FISH = /\b(chicken|mutton|fish|prawn|meat|keema)\b/i;
const EGG = /\begg/i;

/** Indian-style food mark for one item: green veg mark, brown mark for egg and non-veg. */
export function foodMark(item: string): FoodMark {
  if (MEAT_OR_FISH.test(item)) return "non-veg";
  if (EGG.test(item)) return "egg";
  return "veg";
}

export const FOOD_MARK_LABELS: Record<FoodMark, string> = {
  veg: "vegetarian",
  egg: "contains egg",
  "non-veg": "non-vegetarian",
};

/* ---------- Build your plate ---------- */

export type PlatePart = "vegetables" | "protein" | "grains";

export const PLATE_PARTS: { id: PlatePart; label: string; share: string }[] = [
  { id: "vegetables", label: "Vegetables", share: "About half the plate" },
  { id: "protein", label: "Protein", share: "About a quarter" },
  { id: "grains", label: "Whole grains", share: "About a quarter" },
];

/** Example foods for each part of the plate, by diet type. Examples only. */
export const PLATE_EXAMPLES: Record<DietType, Record<PlatePart, string[]>> = {
  vegetarian: {
    vegetables: ["Seasonal sabzi", "Palak or methi", "Cucumber and tomato salad", "Bhindi or tindora"],
    protein: ["Dal", "Paneer", "Rajma or chole", "Curd or buttermilk"],
    grains: ["Whole wheat roti", "Jowar or bajra roti", "Brown or regular rice", "Dalia"],
  },
  eggetarian: {
    vegetables: ["Seasonal sabzi", "Spinach and tomato", "Kachumber salad", "Lauki or tori"],
    protein: ["Eggs", "Dal", "Paneer", "Curd"],
    grains: ["Whole wheat roti", "Whole wheat toast", "Rice", "Poha or upma"],
  },
  "non-vegetarian": {
    vegetables: ["Seasonal sabzi", "Sautéed beans", "Salad", "Cabbage or bhindi"],
    protein: ["Chicken", "Fish", "Eggs", "Dal"],
    grains: ["Rice", "Whole wheat roti", "Jowar roti", "Pulao with vegetables"],
  },
  jain: {
    vegetables: ["Lauki, tori or tindora", "Cabbage", "Bhindi", "Beans and capsicum"],
    protein: ["Moong or tuvar dal", "Paneer", "Curd", "Chana"],
    grains: ["Whole wheat roti", "Methi thepla", "Rice", "Jowar or bajra roti"],
  },
};

/* ---------- Protein-rich Indian foods (no nutrition values) ---------- */

export const PROTEIN_FOODS: Record<DietType, string[]> = {
  vegetarian: ["Moong, masoor, tuvar and chana dal", "Rajma and chole", "Paneer", "Curd and buttermilk", "Milk", "Soya chunks", "Sprouts", "Besan", "Peanuts"],
  eggetarian: ["Eggs", "Dal of every kind", "Paneer", "Curd and milk", "Sprouts", "Soya chunks"],
  "non-vegetarian": ["Chicken", "Fish", "Eggs", "Mutton, now and then", "Dal and rajma", "Curd"],
  jain: ["Moong, tuvar and chana dal", "Paneer", "Curd and buttermilk", "Milk", "Soya chunks", "Peanuts"],
};

/* ---------- Habits ---------- */

export const HABITS: { title: string; text: string }[] = [
  { title: "Eat at regular times", text: "Breakfast, lunch and dinner at roughly the same times, with a snack around training if you are hungry." },
  { title: "Half the plate, vegetables", text: "Sabzi, salad or greens fill about half the plate at lunch and dinner." },
  { title: "Protein at every meal", text: "Dal, paneer, curd, eggs, chicken or fish: pick what fits how you eat." },
  { title: "Water through the day", text: "Keep a bottle with you, and drink more on training days and in the Surat summer." },
];

export { DIET_GOAL_LABELS, DIET_TYPE_LABELS };
