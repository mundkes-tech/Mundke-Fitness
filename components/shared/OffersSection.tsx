"use client";

import Image from "next/image";
import { Reveal } from "@/components/motion/Reveal";
import { Parallax } from "@/components/onepage/Parallax";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { gym } from "@/lib/gym";
import { formatOfferDate, offerHref } from "@/lib/offers";
import { photos } from "@/lib/photos";
import { useActiveOffers } from "@/lib/use-offers";

type OffersSectionProps = {
  lines?: string[];
  note?: string;
  /** Plan names by slug, to say which plan an offer applies to. */
  planNames?: Record<string, string>;
};

/**
 * #offers: a split screen on the alternate green, a full-height photo with
 * parallax on one half (a strip on phones), the active offers from lib/gym.ts
 * as ruled rows on the other. Not on the page at all when no offer is active
 * (so it has no dot or dock item). An end date shows only when the owner set
 * one: no countdowns.
 */
export function OffersSection({
  lines = ["On offer", "right now"],
  note = "Ask about any offer when we call.",
  planNames,
}: OffersSectionProps) {
  const offers = useActiveOffers();
  if (offers.length === 0) return null;
  const anySample = offers.some((offer) => offer.isSample);
  const photo = photos.rack;

  return (
    <Section variant="surface" id="offers" labelledBy="offers-heading" className="py-0">
      <div className="grid flex-1 grid-cols-[minmax(0,1fr)] lg:min-h-svh lg:grid-cols-2">
        <div className="relative aspect-[16/9] overflow-hidden lg:aspect-auto lg:min-h-full">
          <Parallax>
          <Image
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            placeholder="blur"
            blurDataURL={photo.blurDataURL}
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="absolute inset-0 size-full object-cover"
            style={{ objectPosition: photo.position }}
          />
          </Parallax>
          <span aria-hidden="true" className="wash-saffron absolute right-0 bottom-0 h-3 w-1/3 lg:h-1/4 lg:w-1/4" />
        </div>

        <div className="px-(--side) py-[calc(var(--rhythm)*0.8)] lg:self-center lg:pt-[max(calc(var(--rhythm)*0.8),calc(var(--nav-h)+32px))] lg:pr-[max(var(--side),calc((100vw-1480px)/2))] lg:pl-[clamp(40px,5vw,96px)]">
          <SectionIntro id="offers-heading" label="Offers" lines={lines} tag={anySample ? "Sample offers" : undefined}>
            {anySample ? <p className="font-medium text-fg">{gym.demoNotice}</p> : null}
            <p className={anySample ? "mt-2" : undefined}>{note}</p>
          </SectionIntro>

          <ol className="mt-12 border-t-2 border-fg">
            {offers.map((offer, index) => {
              const planName = offer.appliesToPlan ? planNames?.[offer.appliesToPlan] : undefined;
              return (
                <li key={offer.id} className="border-b border-rule">
                  <Reveal delay={index * 0.06} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-4 py-7">
                    <span aria-hidden="true" className="tnum display numeral-gradient text-3xl leading-none">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="display text-[clamp(2rem,3.2vw,3rem)] leading-[0.92]">{offer.title}</h3>
                      <p className="text-meta mt-3 flex flex-wrap gap-2 font-semibold uppercase">
                        <span className="bg-accent px-2 py-1 text-on-accent">{offer.badgeText}</span>
                        {offer.isSample ? <span className="border border-fg px-2 py-1">Sample offer</span> : null}
                      </p>
                      <p className="mt-3 max-w-[48ch] text-fg-muted">{offer.description}</p>
                      {planName ? <p className="mt-2 font-semibold">Applies to the {planName} plan.</p> : null}
                      {offer.endDate ? (
                        <p className="text-meta mt-2 font-semibold uppercase">Ends {formatOfferDate(offer.endDate)}</p>
                      ) : null}
                      {/* A long label may wrap on small phones instead of widening the row. */}
                      <Button href={offerHref(offer)} className="mt-5 max-w-full rounded-full max-sm:whitespace-normal">
                        {offer.ctaLabel}
                      </Button>
                    </div>
                  </Reveal>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </Section>
  );
}
