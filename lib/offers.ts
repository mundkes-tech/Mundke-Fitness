import { gym, type Offer } from "@/lib/gym";
import { GYM_TIME_ZONE } from "@/lib/time";
import { trialUrl } from "@/lib/trial";

/*
 * Offer rules. Pure functions, safe on the server and the client.
 *
 * The build cannot know today's date, so pages render with `now = null`:
 * only enabled offers WITHOUT dates. After mount the client calls again with
 * the real time (see useActiveOffers) and dated offers appear or drop out.
 * Dates are calendar days in Asia/Kolkata and both ends are inclusive.
 */

export const TRIAL_HREF = trialUrl();

/** "YYYY-MM-DD" for a moment, in the gym's time zone. */
export function gymDate(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: GYM_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function isDated(offer: Offer): boolean {
  return Boolean(offer.startDate || offer.endDate);
}

/** Enabled, and today (Asia/Kolkata) falls inside its optional date range. */
export function isOfferActive(offer: Offer, today: string | null): boolean {
  if (!offer.enabled) return false;
  if (today === null) return !isDated(offer);
  if (offer.startDate && today < offer.startDate) return false;
  if (offer.endDate && today > offer.endDate) return false;
  return true;
}

/**
 * Active offers in config order. `now = null` (server and first client render)
 * returns only undated offers, so the server HTML never guesses the date.
 */
export function getActiveOffers(now: Date | null, offers: Offer[] = gym.offers): Offer[] {
  const today = now ? gymDate(now) : null;
  return offers.filter((offer) => isOfferActive(offer, today));
}

export function offerHref(offer: Offer): string {
  return offer.ctaHref || TRIAL_HREF;
}

/** First active offer for a plan slug, if any. */
export function offerForPlan(offers: Offer[], planSlug: string): Offer | undefined {
  return offers.find((offer) => offer.appliesToPlan === planSlug);
}

export const REFERRAL_OFFER_ID = "refer-a-friend";

/** "2026-12-31" -> "31 Dec 2026" (used only when an end date is really set). */
export function formatOfferDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(year, month - 1, day)),
  );
}
