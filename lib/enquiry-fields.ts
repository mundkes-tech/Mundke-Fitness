
/*
 * Enquiry form fields: option lists, limits, value types and results. No zod
 * here, so the page can render the form without loading the validation rules;
 * lib/enquiry-schemas.ts holds the rules (loaded by the form when the browser
 * is idle, and always run by the server action) and re-exports all of this.
 *
 * No health data: the forms never ask about injuries, conditions, weight or
 * anything medical. The trial page says "Tell us about injuries or health
 * conditions when we call." instead.
 */

export const GOALS = [
  { value: "general-fitness", label: "General fitness" },
  { value: "strength", label: "Strength" },
  { value: "cardio-stamina", label: "Cardio and stamina" },
  { value: "flexibility-mobility", label: "Flexibility and mobility" },
  { value: "beginner", label: "I'm a beginner" },
  { value: "not-sure", label: "Not sure" },
] as const;

export const EXPERIENCE = [
  { value: "beginner", label: "Beginner" },
  { value: "some", label: "Some experience" },
  { value: "regular", label: "Regular" },
] as const;

export const PREFERRED_TIMES = [
  { value: "morning", label: "Morning" },
  { value: "afternoon", label: "Afternoon" },
  { value: "evening", label: "Evening" },
] as const;

export type Option = { value: string; label: string };

/** Label for a stored option value, or "" when unknown. */
export function optionLabel(options: readonly Option[], value: string): string {
  return options.find((option) => option.value === value)?.label ?? "";
}

export const LIMITS = {
  name: 80,
  email: 120,
  referredBy: 80,
  trialMessage: 300,
  /** Preferred trial date: today up to this many days ahead (Asia/Kolkata). */
  dateWindowDays: 30,
} as const;

/** Name of the hidden honeypot field. People never see or fill it; simple bots do. */
export const HONEYPOT_FIELD = "website";

/** "98765 43210", "+91 98765-43210", "098765 43210" -> "9876543210"; anything else is returned as digits. */
export function normalisePhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

/** "YYYY-MM-DD" plus whole days, in calendar terms (no time zone drift). */
export function addDays(date: string, days: number): string {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

/** Raw form values as the browser holds them (strings and two checkboxes). */
export type TrialValues = {
  name: string;
  phone: string;
  email: string;
  ageConfirmed: boolean;
  goal: string;
  experience: string;
  programme: string;
  plan: string;
  preferredTime: string;
  preferredDate: string;
  referredBy: string;
  dietInterest: boolean;
  dietType: string;
  message: string;
};

export type FieldErrors = Partial<Record<string, string>>;

/** What a server action returns to the form. Never echoes stored data back. */
export type EnquiryResult =
  | { ok: true; firstName: string }
  | { ok: false; reason: "invalid"; errors: FieldErrors }
  | { ok: false; reason: "rate-limited" }
  | { ok: false; reason: "unavailable" };

/**
 * State of the trial form's no-JavaScript path (useActionState): the result
 * and the values sent, so the page that comes back can show the errors next
 * to what was typed. Only ever returned to the person who sent it.
 */
export type TrialFormState = { result: EnquiryResult; values: TrialValues } | null;

export function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? "";
}
