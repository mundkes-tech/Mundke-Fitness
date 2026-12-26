import { z } from "zod";
import { DIET_TYPES } from "@/lib/enums";
import { EXPERIENCE, GOALS, LIMITS, PREFERRED_TIMES, addDays, normalisePhone, type FieldErrors, type Option, type TrialValues } from "@/lib/enquiry-fields";

export * from "@/lib/enquiry-fields";

/*
 * Enquiry form rules (zod), shared by the browser (validation on blur and
 * submit, loaded when the page is idle) and the server actions (the check that
 * counts). Field lists, limits and types live in lib/enquiry-fields.ts.
 */

const values = <T extends readonly Option[]>(options: T) =>
  options.map((option) => option.value) as unknown as [T[number]["value"], ...T[number]["value"][]];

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

/** TrialValues (lib/enquiry-fields.ts) must name exactly the schema's fields. */
type SameKeys<A, B> = [keyof A] extends [keyof B] ? ([keyof B] extends [keyof A] ? true : never) : never;
export const TRIAL_VALUES_MATCH_SCHEMA: SameKeys<TrialInput, TrialValues> = true;

/** First message per field, in the schema's field order. */
export function toFieldErrors(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= issue.message;
  }
  return errors;
}
