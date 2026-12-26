import { buildHash } from "@/lib/hash";

/**
 * Links to the free-trial form section. Every "Book a free trial" link is
 * built here so the hints stay in one shape for the form to read:
 *
 *   #trial?plan=<plan slug>&programme=<programme slug>
 *
 * Both are optional slugs from the database (e.g. plan=quarterly,
 * programme=strength-training). The form treats them as hints only: it checks
 * them against the database and ignores unknown values. The diet guidance
 * links (lib/diet.ts, dietTrialUrl) add diet=1 and optionally type=<diet type>.
 *
 * These are full hashes: render them with inPageLink() (lib/hash.ts), which
 * gives a plain href="#trial" that works without JavaScript plus the hints.
 */

export const TRIAL_ID = "trial";

export type TrialParams = { plan?: string | null; programme?: string | null };

export function trialUrl({ plan, programme }: TrialParams = {}): string {
  return buildHash(TRIAL_ID, { plan, programme });
}
