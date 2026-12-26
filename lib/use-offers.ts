import { useMemo } from "react";
import type { Offer } from "@/lib/gym";
import { getActiveOffers } from "@/lib/offers";
import { useCurrentMinute } from "@/lib/use-gym-time";

/**
 * Active offers for client components. Server HTML and the hydration pass use
 * `now = null` (undated offers only); right after mount the list is filtered
 * again with the real date, so dated offers appear or expire without a
 * hydration mismatch.
 */
export function useActiveOffers(): Offer[] {
  const minute = useCurrentMinute();
  return useMemo(() => getActiveOffers(minute === null ? null : new Date(minute * 60_000)), [minute]);
}
