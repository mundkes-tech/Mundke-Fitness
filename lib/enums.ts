/*
 * Shared enums and labels, free of zod so browser code can import them without
 * pulling the validation library into the page. lib/schemas.ts re-exports them.
 */

export const LEVELS = ["all", "beginner", "intermediate", "advanced"] as const;
export type Level = (typeof LEVELS)[number];

export const BILLING_PERIODS = ["month", "quarter", "year"] as const;
export type BillingPeriod = (typeof BILLING_PERIODS)[number];

export const ENQUIRY_TYPES = ["trial", "contact"] as const;
export const ENQUIRY_STATUSES = ["new", "contacted"] as const;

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
