"use client";

import { cn } from "@/lib/cn";
import { gym } from "@/lib/gym";
import { isDated, offerForPlan } from "@/lib/offers";
import { useActiveOffers } from "@/lib/use-offers";

const badgeClasses = "text-meta inline-flex items-center gap-2 border px-2 py-1 font-semibold uppercase";

/**
 * Badge for the first active offer that applies to a plan; nothing otherwise.
 * Colours follow the surface (white, green or saffron).
 *
 * Dated offers are only known after mount (see lib/offers.ts). When one could
 * apply to this plan, an invisible placeholder of the same height holds the
 * space, so the badge appearing (or not) never shifts the layout.
 */
export function PlanOfferBadge({
  planSlug,
  className,
}: {
  planSlug: string;
  className?: string;
}) {
  const offer = offerForPlan(useActiveOffers(), planSlug);

  if (!offer) {
    const mightAppear = gym.offers.some((o) => o.enabled && o.appliesToPlan === planSlug && isDated(o));
    return mightAppear ? (
      <p aria-hidden="true" className={cn(badgeClasses, "invisible border-transparent", className)}>
        &nbsp;
      </p>
    ) : null;
  }

  return (
    <p className={cn(badgeClasses, "border-fg", className)}>
      <span aria-hidden="true" className="inline-block size-1.5 bg-mark" />
      <span>
        <span className="sr-only">Offer: </span>
        {offer.badgeText}
        {offer.isSample ? <span className="text-fg-muted"> (sample)</span> : null}
      </span>
    </p>
  );
}
