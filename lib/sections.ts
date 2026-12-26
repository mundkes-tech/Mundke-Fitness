/**
 * The one-page site: every section of "/" in page order, with its anchor id and
 * the short label used by the dot rail (desktop) and, for four of them, the
 * bottom dock (phones). Pure data: safe to import from client components.
 *
 * A section that is not on the page (offers or refer a friend with no active
 * offer, facilities or trainers with no real records) or that is marked `data-section-empty` (its data is missing) gets no
 * dot and no dock item: the rail and dock read the live page, see
 * lib/use-active-section.ts.
 */

export const SECTIONS = [
  { id: "hero", label: "Top" },
  { id: "offers", label: "Offers" },
  { id: "programmes", label: "Programmes" },
  { id: "find-my-plan", label: "Find my plan" },
  { id: "plans", label: "Plans" },
  { id: "refer", label: "Refer a friend" },
  { id: "calculator", label: "Calculator" },
  { id: "diet", label: "Diet" },
  { id: "about", label: "About" },
  { id: "facilities", label: "Inside the gym" },
  { id: "trainers", label: "Trainers" },
  { id: "how-trial-works", label: "How the trial works" },
  { id: "trial", label: "Free trial" },
  { id: "faq", label: "Questions" },
  { id: "contact", label: "Contact" },
  { id: "closing", label: "Book" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

/** Phone dock: four sections, in this order. */
export const DOCK_ITEMS: { id: SectionId; label: string }[] = [
  { id: "programmes", label: "Programmes" },
  { id: "plans", label: "Plans" },
  { id: "diet", label: "Diet" },
  { id: "trial", label: "Trial" },
];

/** Panels opened by hash: #privacy and #programme-<slug>. */
export const PRIVACY_ID = "privacy";
export const programmePanelId = (slug: string) => `programme-${slug}`;
