"use client";

import { motion, type Variants } from "framer-motion";
import { Fragment, type CSSProperties } from "react";
import { easeSnap } from "./ease";

type MaskHeadlineProps = {
  /** One entry per visual line. */
  lines: string[];
  as?: "h1" | "h2" | "h3" | "p";
  id?: string;
  className?: string;
  delay?: number;
  /** Classes for the last line only, e.g. "text-accent". */
  lastLineClassName?: string;
  /** Animate with CSS from first paint (the hero), not after hydration. */
  onFirstPaint?: boolean;
};

const line: Variants = {
  hidden: { y: "105%", opacity: 0 },
  shown: (delay: number) => ({
    y: "0%",
    opacity: 1,
    transition: { duration: 0.7, ease: easeSnap, delay },
  }),
};

/**
 * Headline whose lines rise out of a clipping mask, one after another.
 * The in-view check sits on the mask itself: the moving line starts outside
 * its clip box, where an IntersectionObserver would never see it.
 */
export function MaskHeadline({ lines, as: Tag = "h2", id, className, delay = 0, lastLineClassName, onFirstPaint = false }: MaskHeadlineProps) {
  const lineClass = (index: number) =>
    index === lines.length - 1 && lastLineClassName ? `block ${lastLineClassName}` : "block";
  if (onFirstPaint) {
    // CSS-driven (globals.css, .mask-rise): runs before hydration, see HeroRise.
    return (
      <Tag id={id} className={className}>
        {lines.map((text, index) => (
          <Fragment key={`${index}-${text}`}>
            <span className="mask-line">
              <span
                className={`${lineClass(index)} mask-rise`}
                style={{ "--d": `${delay + index * 0.08}s` } as CSSProperties}
              >
                {text}
              </span>
            </span>
            {index < lines.length - 1 ? " " : null}
          </Fragment>
        ))}
      </Tag>
    );
  }
  return (
    <Tag id={id} className={className}>
      {lines.map((text, index) => (
        <Fragment key={`${index}-${text}`}>
          <motion.span
            className="mask-line"
            initial="hidden"
            whileInView="shown"
            viewport={{ once: true, amount: 0.3 }}
          >
            <motion.span
              className={lineClass(index)}
              variants={line}
              custom={delay + index * 0.08}
            >
              {text}
            </motion.span>
          </motion.span>
          {index < lines.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
