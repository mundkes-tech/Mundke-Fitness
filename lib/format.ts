import type { BillingPeriod, Level } from "@/lib/schemas";

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const whole = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** 5499 -> "₹5,499" */
export function formatPrice(amount: number): string {
  return rupees.format(amount);
}

/** 2345.6 -> "2,350" (rounded to the nearest 10). */
export function formatCalories(kcal: number): string {
  return whole.format(Math.round(kcal / 10) * 10);
}

export const billingLabels: Record<BillingPeriod, string> = {
  month: "per month",
  quarter: "per 3 months",
  year: "per year",
};

export const levelLabels: Record<Level, string> = {
  all: "All levels",
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export function levelLabel(level: string): string {
  return levelLabels[level as Level] ?? level;
}

const monthsIn: Record<BillingPeriod, number> = { month: 1, quarter: 3, year: 12 };

/** Price spread over its months, rounded to whole rupees: 5499 a quarter -> 1833. Null for monthly plans. */
export function perMonth(price: number, period: BillingPeriod): number | null {
  const months = monthsIn[period];
  return months > 1 ? Math.round(price / months) : null;
}
