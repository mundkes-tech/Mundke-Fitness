import { z } from "zod";
import { DIET_TYPES } from "@/lib/schemas";

/*
 * Enquiry form rules, shared by the browser (validation on blur and submit)
 * and the server actions (the check that counts). One source of truth for
 * field limits, option lists and error messages.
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

type Option = { value: string; label: string };
const values = <T extends readonly Option[]>(options: T) =>
  options.map((option) => option.value) as unknown as [T[number]["value"], ...T[number]["value"][]];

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

const name = z
  .string()
  .trim()
  .min(1, "Enter your name.")
  .max(LIMITS.name, `Use ${LIMITS.name} characters or fewer for your name.`);

const phone = z
  .string()
  .trim()
  .min(1, "Enter your phone number so we can call you.")
  .transform(normalisePhone)
  .refine((digits) => /^[6-9]\d{9}$/.test(digits), "Enter a 10-digit mobile number, for example 98765 43210.");

const email = z
  .string()
  .trim()
  .max(LIMITS.email, `Use ${LIMITS.email} characters or fewer for your email.`)
  .refine((value) => value === "" || z.email().safeParse(value).success, "Enter an email like name@example.com, or leave it empty.");

const optionalSlug = z
  .string()
  .trim()
  .max(80)
  .refine((value) => value === "" || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value), "Choose an option from the list.");

/**
 * Trial form. `today` is the date in Asia/Kolkata ("YYYY-MM-DD"); null in the
 * browser before mount, when only the format of the date is checked.
 */
export function trialSchema(today: string | null) {
  return z.object({
    name,
    phone,
    email,
    ageConfirmed: z.literal(true, {
      error: "Please confirm you are 18 or older, or that a parent or guardian is filling this in.",
    }),
    goal: z.enum(values(GOALS), { error: "Choose what you want to work on." }),
    experience: z.enum(values(EXPERIENCE), { error: "Choose your training experience." }),
    programme: optionalSlug,
    plan: optionalSlug,
    preferredTime: z.enum(values(PREFERRED_TIMES), { error: "Choose a preferred time of day." }),
    preferredDate: z
      .string()
      .trim()
      .refine((value) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value), "Choose a date from the calendar.")
      .refine((value) => value === "" || today === null || value >= today, "Choose today or a later date.")
      .refine(
        (value) => value === "" || today === null || value <= addDays(today, LIMITS.dateWindowDays),
        `Choose a date within the next ${LIMITS.dateWindowDays} days.`,
      ),
    referredBy: z
      .string()
      .trim()
      .max(LIMITS.referredBy, `Use ${LIMITS.referredBy} characters or fewer.`),
    /** Interest in the diet guidance service; shown only while gym.diet.consultation is enabled. */
    dietInterest: z.boolean().default(false),
    /** Food preference, optional. A preference, not health data. */
    dietType: z.union([z.literal(""), z.enum(DIET_TYPES)], { error: "Choose an option from the list." }).default(""),
    message: z
      .string()
      .trim()
      .max(LIMITS.trialMessage, `Use ${LIMITS.trialMessage} characters or fewer. Tell us the rest when we call.`),
  });
}

export type TrialInput = z.infer<ReturnType<typeof trialSchema>>;

/** Raw form values as the browser holds them (strings and one checkbox). */
export type TrialValues = { [K in keyof TrialInput]: K extends "ageConfirmed" | "dietInterest" ? boolean : string };

export type FieldErrors = Partial<Record<string, string>>;

/** First message per field, in the schema's field order. */
export function toFieldErrors(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= issue.message;
  }
  return errors;
}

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
