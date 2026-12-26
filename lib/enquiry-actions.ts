"use server";

import { getPlans, getProgrammes } from "@/lib/data";
import { connectToDatabase } from "@/lib/db";
import {
  firstName,
  HONEYPOT_FIELD,
  toFieldErrors,
  trialSchema,
  type EnquiryResult,
  type TrialFormState,
  type TrialValues,
} from "@/lib/enquiry-schemas";
import { allowSubmission, ipFingerprint, logEnquiryFailure, sendOwnerNotification } from "@/lib/enquiry-server";
import { gym } from "@/lib/gym";
import { getActiveOffers, gymDate, REFERRAL_OFFER_ID } from "@/lib/offers";
import { EnquiryModel } from "@/models/Enquiry";

/*
 * Server actions for the trial and contact forms. The browser validates for
 * quick feedback; these checks are the ones that count. Order:
 *   1. validate with zod (field errors go back to the form, nothing is counted);
 *   2. rate limit by salted IP hash;
 *   3. honeypot filled: report success, save nothing;
 *   4. save, then notify the owner (summary without personal data).
 * A missing or unreachable database returns "unavailable"; the form then asks
 * the visitor to call or message instead. Nothing here throws to the page.
 */

function asRecord(input: unknown): Record<string, unknown> {
  return input && typeof input === "object" ? (input as Record<string, unknown>) : {};
}

function isBot(raw: Record<string, unknown>): boolean {
  const trap = raw[HONEYPOT_FIELD];
  return typeof trap === "string" && trap.trim() !== "";
}

export async function submitTrialEnquiry(input: unknown): Promise<EnquiryResult> {
  const raw = asRecord(input);
  const now = new Date();
  const parsed = trialSchema(gymDate(now)).safeParse(raw);
  if (!parsed.success) return { ok: false, reason: "invalid", errors: toFieldErrors(parsed.error) };
  const data = parsed.data;

  const ip = await ipFingerprint();
  if (!allowSubmission("trial", ip.key)) return { ok: false, reason: "rate-limited" };
  if (isBot(raw)) {
    console.info("[enquiry] trial submission ignored");
    return { ok: true, firstName: firstName(data.name) };
  }

  try {
    // URL hints and select values are only kept when they match a real record.
    const [programmes, plans] = await Promise.all([
      data.programme ? getProgrammes() : Promise.resolve([]),
      data.plan ? getPlans() : Promise.resolve([]),
    ]);
    const programme = programmes.some((item) => item.slug === data.programme) ? data.programme : "";
    const plan = plans.some((item) => item.slug === data.plan) ? data.plan : "";
    const referralActive = getActiveOffers(now).some((offer) => offer.id === REFERRAL_OFFER_ID);
    // Diet answers count only while the owner offers diet guidance.
    const dietOn = gym.diet.consultation.enabled;
    const dietInterest = dietOn && data.dietInterest;

    await connectToDatabase();
    const doc = await EnquiryModel.create({
      type: "trial",
      name: data.name,
      phone: `+91${data.phone}`,
      email: data.email,
      goal: data.goal,
      experience: data.experience,
      programme,
      plan,
      preferredTime: data.preferredTime,
      preferredDate: data.preferredDate,
      referredBy: referralActive ? data.referredBy : "",
      ageConfirmed: true,
      dietInterest,
      dietType: dietOn ? data.dietType : "",
      message: data.message,
      status: "new",
      ipHash: ip.stored,
    });
    await sendOwnerNotification({
      type: "trial",
      id: doc._id.toString(),
      programme,
      plan,
      preferredTime: data.preferredTime,
      dietInterest,
    });
    return { ok: true, firstName: firstName(data.name) };
  } catch (error) {
    logEnquiryFailure("trial", error);
    return { ok: false, reason: "unavailable" };
  }
}

const TRIAL_TEXT_FIELDS = [
  "name",
  "phone",
  "email",
  "goal",
  "experience",
  "programme",
  "plan",
  "preferredTime",
  "preferredDate",
  "referredBy",
  "dietType",
  "message",
] as const;

/**
 * The same trial action for the no-JavaScript path: the browser posts the form
 * itself (progressive enhancement through useActionState). Reads only the
 * known fields; the honeypot travels too. Returns the result plus the values
 * sent, so the page shows errors next to what was typed.
 */
export async function submitTrialForm(_previous: TrialFormState, formData: FormData): Promise<TrialFormState> {
  const text = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value : "";
  };
  const values = Object.fromEntries(TRIAL_TEXT_FIELDS.map((key) => [key, text(key)])) as Omit<TrialValues, "ageConfirmed" | "dietInterest">;
  const sent: TrialValues = {
    ...values,
    ageConfirmed: formData.get("ageConfirmed") !== null,
    dietInterest: formData.get("dietInterest") !== null,
  };
  const result = await submitTrialEnquiry({ ...sent, [HONEYPOT_FIELD]: text(HONEYPOT_FIELD) });
  return { result, values: sent };
}
