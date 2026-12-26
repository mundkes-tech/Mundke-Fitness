"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { DIET_TYPE_LABELS, PLATE_EXAMPLES, PLATE_PARTS, type PlatePart } from "@/lib/diet";
import { DIET_TYPES, type DietType } from "@/lib/schemas";

/*
 * The plate: a 320 unit circle. Vegetables fill the left half, protein the
 * upper right quarter, whole grains the lower right quarter. Shares are words
 * ("about half"), never numbers.
 */
const R = 140;
const C = 160;
const SEGMENTS: Record<PlatePart, { d: string; label: { x: number; y: number }; fill: string; text: string }> = {
  vegetables: {
    d: `M ${C} ${C - R} A ${R} ${R} 0 0 0 ${C} ${C + R} Z`,
    label: { x: C - R / 2, y: C + 6 },
    fill: "fill-accent-green",
    text: "fill-panel-light",
  },
  protein: {
    d: `M ${C} ${C} L ${C} ${C - R} A ${R} ${R} 0 0 1 ${C + R} ${C} Z`,
    label: { x: C + R / 2.2, y: C - R / 2.6 },
    fill: "fill-accent",
    text: "fill-on-accent",
  },
  grains: {
    d: `M ${C} ${C} L ${C + R} ${C} A ${R} ${R} 0 0 1 ${C} ${C + R} Z`,
    label: { x: C + R / 2.2, y: C + R / 2.2 },
    fill: "fill-surface-light",
    text: "fill-ink",
  },
};

const SHORT_LABEL: Record<PlatePart, string> = { vegetables: "Vegetables", protein: "Protein", grains: "Grains" };

/**
 * Build your plate: pick a food preference and a part of the plate to see
 * example foods. The drawing is described in text (role="img"); the buttons
 * below it are the controls, so it works with a keyboard and a screen reader.
 */
export function BuildYourPlate() {
  const [type, setType] = useState<DietType>("vegetarian");
  const [part, setPart] = useState<PlatePart>("vegetables");
  const info = PLATE_PARTS.find((item) => item.id === part)!;
  const examples = PLATE_EXAMPLES[type][part];

  return (
    <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-(--gutter)">
      <div className="mx-auto w-full max-w-[26rem]">
        <svg
          viewBox="0 0 320 320"
          role="img"
          aria-label="A plate: vegetables fill about half, protein about a quarter, whole grains about a quarter."
          className="w-full"
        >
          <circle cx={C} cy={C} r={R + 14} className="fill-panel-light" />
          {(Object.keys(SEGMENTS) as PlatePart[]).map((id) => {
            const segment = SEGMENTS[id];
            const active = id === part;
            return (
              <g key={id} onClick={() => setPart(id)} className="cursor-pointer">
                <path d={segment.d} className={cn(segment.fill, "stroke-panel-light")} strokeWidth={4} />
                {active ? <path d={segment.d} className="fill-none stroke-ink" strokeWidth={6} strokeLinejoin="round" /> : null}
                <text
                  x={segment.label.x}
                  y={segment.label.y}
                  textAnchor="middle"
                  className={cn("font-display text-[19px] uppercase", segment.text)}
                >
                  {SHORT_LABEL[id]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div>
        <fieldset>
          <legend className="text-meta mb-3 font-semibold text-fg-muted uppercase">Food preference</legend>
          <div className="flex flex-wrap gap-2">
            {DIET_TYPES.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={type === value}
                onClick={() => setType(value)}
                className={cn(
                  "inline-flex min-h-11 items-center border-2 px-4 font-medium",
                  type === value ? "border-accent bg-accent text-on-accent" : "border-field text-fg can-hover:hover:border-fg",
                )}
              >
                {DIET_TYPE_LABELS[value]}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-8">
          <legend className="text-meta mb-3 font-semibold text-fg-muted uppercase">Part of the plate</legend>
          <div className="flex flex-wrap gap-2">
            {PLATE_PARTS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={part === item.id}
                onClick={() => setPart(item.id)}
                className={cn(
                  "inline-flex min-h-11 items-center border-2 px-4 font-medium",
                  part === item.id ? "border-on-dark bg-on-dark text-ink" : "border-field text-fg can-hover:hover:border-fg",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div aria-live="polite" className="mt-10 border-t border-rule pt-6">
          <h4 className="display text-4xl leading-none">
            {info.label} <span className="text-fg-muted">· {info.share.toLowerCase()}</span>
          </h4>
          <p className="mt-2 text-fg-muted">Example foods, {DIET_TYPE_LABELS[type].toLowerCase()}:</p>
          <ul className="mt-5 grid gap-x-8 gap-y-3 text-lg sm:grid-cols-2">
            {examples.map((example) => (
              <li key={example} className="flex gap-3">
                <span aria-hidden="true" className="mt-2.5 inline-block size-2 shrink-0 bg-accent" />
                {example}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
