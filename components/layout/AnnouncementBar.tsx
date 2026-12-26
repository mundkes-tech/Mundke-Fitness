"use client";

import { ArrowRight } from "lucide-react";
import { gym } from "@/lib/gym";
import { inPageLink } from "@/lib/hash";
import { offerHref } from "@/lib/offers";
import { useActiveOffers } from "@/lib/use-offers";

/**
 * Thin green strip (surface-dark-alt, saffron marks) above the top bar, one line at a fixed 44px height.
 * Shows `gym.announcement` when set, otherwise the first active offer,
 * otherwise nothing. `data-announcement` lets CSS add its height to
 * --header-h (see globals.css), so page content always clears the header.
 *
 * The bar is absolutely positioned and the nav row below it moves down by
 * --bar-h with a transform, not with layout: when a dated offer turns the bar
 * on after mount, nothing changes its layout position (CLS stays 0).
 */
export function AnnouncementBar() {
  const offers = useActiveOffers();
  const offer = gym.announcement ? undefined : offers[0];
  if (!gym.announcement && !offer) return null;

  return (
    <div data-announcement className="absolute inset-x-0 top-0 border-b border-line-dark bg-surface-dark-alt text-on-dark">
      {offer ? (
        <a
          {...inPageLink(offerHref(offer))}
          className="group container-site flex h-11 items-center gap-3 text-sm font-medium"
        >
          <span aria-hidden="true" className="inline-block size-2 shrink-0 bg-accent" />
          <span className="min-w-0 truncate">
            {offer.isSample ? <span className="mr-2 font-semibold text-accent uppercase">Sample offer</span> : null}
            <span className="font-semibold">{offer.title}.</span>
            <span className="hidden md:inline"> {offer.description}</span>
          </span>
          <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 font-semibold">
            <span className="hidden text-accent underline underline-offset-4 sm:inline">{offer.ctaLabel}</span>
            <ArrowRight aria-hidden="true" className="size-4 text-accent transition-transform duration-200 ease-snap group-hover:translate-x-0.5" />
          </span>
        </a>
      ) : (
        <p className="container-site flex h-11 items-center gap-3 text-sm font-medium">
          <span aria-hidden="true" className="inline-block size-2 shrink-0 bg-accent" />
          <span className="min-w-0 truncate">{gym.announcement}</span>
        </p>
      )}
    </div>
  );
}
