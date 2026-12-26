import type { Plan } from "@/lib/data";
import { billingLabels } from "@/lib/format";
import { getSocialLinks, gym } from "@/lib/gym";
import { siteUrl } from "@/lib/site";

/** schema.org day codes for the openingHours text format, e.g. "Mo 05:30-22:00". */
const schemaDays: Record<string, string> = {
  Mon: "Mo",
  Tue: "Tu",
  Wed: "We",
  Thu: "Th",
  Fri: "Fr",
  Sat: "Sa",
  Sun: "Su",
};

/**
 * HealthClub structured data from config only: no street address, no ratings.
 * Contact fields and sameAs appear only when set in lib/gym.ts.
 */
export function healthClubJsonLd() {
  const socials = getSocialLinks().map((social) => social.href);
  return {
    "@context": "https://schema.org",
    "@type": "HealthClub",
    name: gym.name,
    description: gym.description,
    url: new URL("/", siteUrl).toString(),
    address: {
      "@type": "PostalAddress",
      addressLocality: "Surat",
      addressRegion: "Gujarat",
      addressCountry: "IN",
    },
    openingHours: gym.hours.flatMap((entry) =>
      "closed" in entry ? [] : [`${schemaDays[entry.day]} ${entry.open}-${entry.close}`],
    ),
    ...(gym.contact.phone ? { telephone: gym.contact.phone } : {}),
    ...(gym.contact.email ? { email: gym.contact.email } : {}),
    ...(socials.length > 0 ? { sameAs: socials } : {}),
  };
}

/** Title and description of the one page (also used by the share card). 120 to 160 characters. */
export const SITE_TITLE = `${gym.name} | Strength and conditioning gym in ${gym.location.text}`;
export const SITE_DESCRIPTION =
  "Strength and conditioning gym in Surat, Gujarat: programmes, sample plans, a plan finder, sample Indian meal ideas and a free trial you can book in a minute.";

/** WebSite structured data: name and URL only, no search action (the site has no search). */
export function webSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: gym.name,
    url: new URL("/", siteUrl).toString(),
    inLanguage: "en-IN",
  };
}

/**
 * Plans as an ItemList of Offers, or null. Sample prices must never be
 * published as real offers, so this returns null while the demo notice is set
 * or any plan is still marked as a sample.
 */
export function plansJsonLd(plans: Plan[]) {
  if (gym.demoNotice || plans.length === 0 || plans.some((plan) => plan.isSample)) return null;
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${gym.name} membership plans`,
    itemListElement: plans.map((plan, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Offer",
        name: `${plan.name} membership`,
        price: plan.price,
        priceCurrency: "INR",
        description: `${plan.name} plan, billed ${billingLabels[plan.billingPeriod]}.`,
        url: new URL(`/#plans`, siteUrl).toString(),
        seller: { "@type": "HealthClub", name: gym.name },
      },
    })),
  };
}

/** Serialises JSON-LD safely for an inline <script>. */
export function jsonLdScript(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
