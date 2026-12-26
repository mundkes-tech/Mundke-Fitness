import { z } from "zod";

/** Shared enums and input schemas (models, seed and, later, forms). */

export const LEVELS = ["all", "beginner", "intermediate", "advanced"] as const;
export type Level = (typeof LEVELS)[number];

export const BILLING_PERIODS = ["month", "quarter", "year"] as const;
export type BillingPeriod = (typeof BILLING_PERIODS)[number];

export const ENQUIRY_TYPES = ["trial", "contact"] as const;
export const ENQUIRY_STATUSES = ["new", "contacted"] as const;

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase words joined by hyphens");

export const programmeInput = z.object({
  slug,
  name: z.string().min(1),
  summary: z.string().min(1),
  description: z.string().min(1),
  level: z.enum(LEVELS),
  goodFor: z.array(z.string().min(1)).optional(),
  whatToExpect: z.string().optional(),
  order: z.number().int(),
});

export const planInput = z.object({
  slug,
  name: z.string().min(1),
  price: z.number().int().nonnegative(),
  billingPeriod: z.enum(BILLING_PERIODS),
  features: z.array(z.string().min(1)).min(1),
  isPopular: z.boolean(),
  order: z.number().int(),
  isSample: z.literal(true),
});

/* Diet: sample meal ideas only. No numbers of any kind (see CLAUDE.md, "Diet content"). */
export const DIET_TYPES = ["vegetarian", "eggetarian", "non-vegetarian", "jain"] as const;
export type DietType = (typeof DIET_TYPES)[number];

export const DIET_GOALS = ["general", "muscle", "weight-management"] as const;
export type DietGoal = (typeof DIET_GOALS)[number];

/** The five meal slots of a sample day, in order. */
export const MEAL_TIMES = ["early-morning", "breakfast", "lunch", "evening-snack", "dinner"] as const;
export type MealTime = (typeof MEAL_TIMES)[number];

export const DIET_TYPE_LABELS: Record<DietType, string> = {
  vegetarian: "Vegetarian",
  eggetarian: "Eggetarian",
  "non-vegetarian": "Non-vegetarian",
  jain: "Jain",
};

export const DIET_GOAL_LABELS: Record<DietGoal, string> = {
  general: "General health",
  muscle: "Building muscle",
  "weight-management": "Weight management",
};

export const MEAL_TIME_LABELS: Record<MealTime, string> = {
  "early-morning": "Early morning",
  breakfast: "Breakfast",
  lunch: "Lunch",
  "evening-snack": "Evening snack",
  dinner: "Dinner",
};

const mealInput = z.object({
  timeOfDay: z.enum(MEAL_TIMES),
  title: z.string().min(1),
  items: z.array(z.string().min(1)).min(1),
  note: z.string().optional(),
});

export const dietPlanInput = z
  .object({
    slug,
    name: z.string().min(1),
    dietType: z.enum(DIET_TYPES),
    goal: z.enum(DIET_GOALS),
    summary: z.string().min(1),
    meals: z.array(mealInput).length(MEAL_TIMES.length),
    tips: z.array(z.string().min(1)),
    isSample: z.literal(true),
    order: z.number().int(),
  })
  .refine((plan) => plan.meals.every((meal, index) => meal.timeOfDay === MEAL_TIMES[index]), {
    message: "Meals must be the five slots in order: early morning, breakfast, lunch, evening snack, dinner",
  });

export type DietPlanInput = z.infer<typeof dietPlanInput>;

export type ProgrammeInput = z.infer<typeof programmeInput>;
export type PlanInput = z.infer<typeof planInput>;

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use "YYYY-MM-DD"')
  .refine((value) => {
    const parsed = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }, "Not a real date");

/** Offers in lib/gym.ts. Checked at build time so an owner's typo fails loudly. */
export const offerInput = z
  .object({
    id: slug,
    title: z.string().min(1),
    description: z.string().min(1),
    badgeText: z.string().min(1),
    appliesToPlan: slug.optional(),
    ctaLabel: z.string().min(1),
    ctaHref: z
      .string()
      .regex(/^#[a-z][a-z0-9-]*(\?[a-z0-9=&-]*)?$/, "Use a section on this page, e.g. #trial or #contact")
      .optional(),
    startDate: isoDate.optional(),
    endDate: isoDate.optional(),
    enabled: z.boolean(),
    isSample: z.boolean().optional(),
  })
  .refine((offer) => !offer.startDate || !offer.endDate || offer.startDate <= offer.endDate, {
    message: "endDate is before startDate",
  });

/** Throws a readable error naming the offer and field when the config is invalid. */
export function assertValidOffers(offers: unknown[]): void {
  const ids = new Set<string>();
  offers.forEach((offer, index) => {
    const result = offerInput.safeParse(offer);
    const name = (offer as { id?: string }).id ?? `#${index + 1}`;
    if (!result.success) {
      const issues = result.error.issues.map((issue) => `${issue.path.join(".") || "offer"}: ${issue.message}`);
      throw new Error(`Invalid offer "${name}" in lib/gym.ts: ${issues.join("; ")}`);
    }
    if (ids.has(result.data.id)) throw new Error(`Duplicate offer id "${result.data.id}" in lib/gym.ts`);
    ids.add(result.data.id);
  });
}
