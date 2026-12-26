"use client";

import { gym } from "@/lib/gym";
import { formatOfferDate } from "@/lib/offers";
import { useActiveOffers } from "@/lib/use-offers";

/**
 * Active offers from lib/gym.ts, as a compact saffron panel beside the trial
 * form. Hidden when no offer is active. No countdowns: an end date appears
 * only when the owner set one.
 */
export function TrialOffers() {
  const offers = useActiveOffers();
  if (offers.length === 0) return null;
  const anySample = offers.some((offer) => offer.isSample);

  return (
    <section aria-labelledby="trial-offers-heading" data-surface="accent" className="wash-saffron rounded-2xl p-6 text-on-accent md:p-8">
      <p className="text-meta flex flex-wrap items-center gap-3 font-semibold uppercase">
        <span aria-hidden="true" className="inline-block size-2.5 bg-surface-dark" />
        Offers
        {anySample ? <span className="bg-surface-dark px-2 py-0.5 text-on-dark">Sample offers</span> : null}
      </p>
      <h3 id="trial-offers-heading" className="display mt-4 text-4xl leading-[0.95]">
        Running now
      </h3>
      <ul className="mt-5 border-t-2 border-ink">
        {offers.map((offer) => (
          <li key={offer.id} className="border-b border-on-accent/30 py-4">
            <h4 className="display text-2xl leading-none">{offer.title}</h4>
            <p className="mt-2">{offer.description}</p>
            {offer.endDate ? (
              <p className="text-meta mt-2 font-semibold uppercase">Ends {formatOfferDate(offer.endDate)}</p>
            ) : null}
          </li>
        ))}
      </ul>
      <p className="mt-4 font-medium">Ask about any offer when we call.</p>
      {anySample && gym.demoNotice ? <p className="mt-1 text-sm">{gym.demoNotice}</p> : null}
    </section>
  );
}
