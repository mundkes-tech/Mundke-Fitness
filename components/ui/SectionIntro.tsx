import type { ReactNode } from "react";
import { MaskHeadline } from "@/components/motion/MaskHeadline";

type SectionIntroProps = {
  /** Small label above the headline. */
  label: string;
  /** Headline, one entry per line. */
  lines: string[];
  id: string;
  /** No longer needed: colours follow the surface. Kept so older call sites still compile. */
  tone?: "dark" | "light";
  /** Optional tag next to the label, e.g. "Sample plans". */
  tag?: string;
  className?: string;
  /** h2 for a section, h3 for a block inside one (one h2 per section). */
  as?: "h2" | "h3";
  children?: ReactNode;
};

/** Label, mask-revealed h2 (or h3) and optional supporting copy. */
export function SectionIntro({ label, lines, id, tag, className, as = "h2", children }: SectionIntroProps) {
  // Colours follow the surface (white, green or saffron) through the adaptive roles.
  return (
    <div className={className}>
      <p className="text-meta flex flex-wrap items-center gap-x-3 gap-y-2 font-semibold uppercase">
        <span aria-hidden="true" className="inline-block size-2.5 bg-mark" />
        <span className="text-fg-muted">{label}</span>
        {tag ? <span className="bg-tag px-2 py-0.5 text-on-dark">{tag}</span> : null}
      </p>
      <MaskHeadline as={as} id={id} lines={lines} className="display text-title mt-5" />
      {children ? <div className="mt-6 max-w-[46ch] text-fg-muted">{children}</div> : null}
    </div>
  );
}
