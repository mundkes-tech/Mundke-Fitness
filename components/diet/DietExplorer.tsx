"use client";

import { MessageCircle, Printer } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import type { DietPlan } from "@/lib/data";
import {
  DIET_DISCLAIMER,
  DIET_GOAL_LABELS,
  DIET_SAFETY,
  DIET_TYPE_LABELS,
  dietUrl,
  resolveSelection,
  dietWhatsappHref,
  goalsFor,
  PORTION_NOTE,
  typesWithPlans,
} from "@/lib/diet";
import { gym } from "@/lib/gym";
import { singleParam } from "@/lib/hash";
import { useHashTarget } from "@/lib/use-hash-target";
import { MEAL_TIME_LABELS, type DietGoal, type DietType } from "@/lib/schemas";
import { FoodItem, FoodMarkLegend } from "./FoodMark";

type DietExplorerProps = {
  plans: DietPlan[];
  /** The first sample day; a #diet?type=&goal= hint picks another after mount. */
  initialType: DietType;
  initialGoal: DietGoal;
};

type Choice<T extends string> = { value: T; label: string };

/** Segmented control: native radios (arrow keys move between options), 44px targets. */
function Segmented<T extends string>({
  name,
  legend,
  options,
  value,
  onChange,
}: {
  name: string;
  legend: string;
  options: Choice<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="text-meta mb-3 font-semibold text-muted-on-light uppercase">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const id = `${name}-${option.value}`;
          return (
            <span key={option.value}>
              <input
                id={id}
                type="radio"
                name={name}
                value={option.value}
                checked={value === option.value}
                onChange={() => onChange(option.value)}
                className="peer sr-only"
              />
              <label
                htmlFor={id}
                className={cn(
                  "inline-flex min-h-11 cursor-pointer items-center rounded-full border-2 px-4 font-medium",
                  "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-ink",
                  value === option.value
                    ? "border-surface-dark bg-surface-dark text-on-dark"
                    : "border-field-light text-ink can-hover:hover:border-ink",
                )}
              >
                {option.label}
              </label>
            </span>
          );
        })}
      </div>
    </fieldset>
  );
}

/**
 * Sample day explorer. Every plan is in the server HTML (unselected ones are
 * `hidden`), so it works without JavaScript for the first day. A hash hint
 * (#diet?type=jain&goal=general, from the quiz, the strip of food preferences
 * or a shared link) picks a day: values are trimmed, lowercased and checked
 * against the lists; unknown, repeated or tampered values fall back to the
 * first day for that type, then the first day overall. Choosing a type or goal
 * writes the hash in place and announces the new day politely. Goals without
 * a sample day for the chosen type are not offered. The chosen day sits in a
 * glass panel on a green slab; "Print this day" prints only that day.
 */
export function DietExplorer({ plans, initialType, initialGoal }: DietExplorerProps) {
  const [type, setType] = useState<DietType>(initialType);
  const [goal, setGoal] = useState<DietGoal>(initialGoal);
  const [announcement, setAnnouncement] = useState("");

  const types = typesWithPlans(plans);
  const goals = goalsFor(plans, type);
  const selected = plans.find((plan) => plan.dietType === type && plan.goal === goal) ?? plans[0];

  function select(nextType: DietType, nextGoal: DietGoal, { announce = true, writeHash = true } = {}) {
    const available = goalsFor(plans, nextType);
    const goalToUse = available.includes(nextGoal) ? nextGoal : available[0];
    const plan = plans.find((item) => item.dietType === nextType && item.goal === goalToUse);
    if (!plan) return;
    setType(nextType);
    setGoal(goalToUse);
    if (writeHash) {
      const base = `${window.location.pathname}${window.location.search}`;
      window.history.replaceState(window.history.state, "", `${base}${dietUrl({ type: nextType, goal: goalToUse })}`);
    }
    if (announce) setAnnouncement(`Showing ${plan.name}: ${DIET_TYPE_LABELS[nextType]}, ${DIET_GOAL_LABELS[goalToUse].toLowerCase()}.`);
  }

  // Hash hints: #diet?type=&goal= (each used only when it appears exactly once).
  useHashTarget("diet", (params) => {
    if (!params.has("type") && !params.has("goal")) return;
    const picked = resolveSelection(plans, singleParam(params, "type"), singleParam(params, "goal"));
    if (picked.dietType && picked.goal) select(picked.dietType, picked.goal, { announce: true, writeHash: false });
  });

  // Print only the chosen day: html.print-day scopes the print rules (globals.css).
  useEffect(() => {
    const done = () => document.documentElement.classList.remove("print-day");
    window.addEventListener("afterprint", done);
    return () => window.removeEventListener("afterprint", done);
  }, []);

  function printDay() {
    document.documentElement.classList.add("print-day");
    window.print();
  }

  const whatsapp = selected ? dietWhatsappHref(selected.name, selected.dietType, selected.goal) : null;

  return (
    <div className="grid-12 gap-y-12">
      {/* Controls: sticky on desktop, left column. Not printed. */}
      <div data-print="hide" className="col-span-12 lg:col-span-4">
        <div className="space-y-8 lg:sticky lg:top-[calc(var(--nav-h)+40px)]">
          <Segmented
            name="diet-type"
            legend="Food preference"
            options={types.map((value) => ({ value, label: DIET_TYPE_LABELS[value] }))}
            value={type}
            onChange={(value) => select(value, goal)}
          />
          <Segmented
            name="diet-goal"
            legend="Training goal"
            options={goals.map((value) => ({ value, label: DIET_GOAL_LABELS[value] }))}
            value={goal}
            onChange={(value) => select(type, value)}
          />
          <FoodMarkLegend showNonVeg={type === "eggetarian" || type === "non-vegetarian"} />
          <div className="flex flex-wrap gap-3 border-t border-line-light pt-6">
            <button
              type="button"
              onClick={printDay}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink px-4 font-semibold tracking-wide uppercase can-hover:hover:bg-ink can-hover:hover:text-on-dark"
            >
              <Printer aria-hidden="true" className="size-5" />
              Print this day
            </button>
            {whatsapp ? (
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent-green px-4 font-semibold tracking-wide text-panel-light uppercase"
              >
                <MessageCircle aria-hidden="true" className="size-5" />
                Request this plan on WhatsApp
                <span className="sr-only"> (opens WhatsApp)</span>
              </a>
            ) : null}
          </div>
        </div>
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>

      {/* The sample days on a green slab, in a glass panel. Only the chosen one is shown (and printed). */}
      <div className="wash-green relative isolate col-span-12 overflow-hidden rounded-3xl p-2 sm:p-4 lg:col-span-7 lg:col-start-6">
        <span aria-hidden="true" className="blob blob-saffron -top-1/4 -right-1/4 size-[36rem]" />
        <div id="sample-day" data-surface="dark" className="glass rounded-[20px] p-5 text-on-dark sm:p-8">
        {plans.map((plan) => (
          <article key={plan.id} hidden={plan.id !== selected?.id} aria-labelledby={`${plan.slug}-title`}>
            <p className="text-meta flex flex-wrap items-center gap-2 font-semibold uppercase">
              <span className="bg-tag px-2 py-0.5 text-on-dark">Sample meal ideas</span>
              <span className="text-fg-muted">
                {DIET_TYPE_LABELS[plan.dietType]} · {DIET_GOAL_LABELS[plan.goal]}
              </span>
            </p>
            <h3 id={`${plan.slug}-title`} className="display mt-4 text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.9]">
              {plan.name}
            </h3>
            <p className="mt-4 max-w-[60ch] text-lg text-fg-muted">{plan.summary}</p>
            <p className="print-only mt-2 text-sm">{gym.name}, {gym.location.text}</p>

            <ol className="mt-10 border-l-2 border-rule">
              {plan.meals.map((meal, index) => (
                <li key={meal.timeOfDay} className="relative pb-10 pl-8 last:pb-0 md:pl-12">
                  <span aria-hidden="true" className="absolute top-1 -left-[9px] size-4 rounded-full bg-accent" />
                  <p className="text-meta font-semibold text-fg-muted uppercase">
                    <span className="tnum">{String(index + 1).padStart(2, "0")}</span> · {MEAL_TIME_LABELS[meal.timeOfDay]}
                  </p>
                  <h4 className="display mt-2 text-3xl leading-none md:text-4xl">{meal.title}</h4>
                  <ul className="mt-4 grid gap-2 text-lg sm:grid-cols-2 sm:gap-x-8">
                    {meal.items.map((item) => (
                      <li key={item}>
                        <FoodItem item={item} />
                      </li>
                    ))}
                  </ul>
                  {meal.note ? <p className="mt-3 text-fg-muted">{meal.note}</p> : null}
                </li>
              ))}
            </ol>

            {plan.tips.length > 0 ? (
              <div className="mt-12 border-t-2 border-rule pt-6">
                <h4 className="text-meta font-semibold text-fg-muted uppercase">Tips for this day</h4>
                <ul className="mt-4 space-y-2">
                  {plan.tips.map((tip) => (
                    <li key={tip} className="flex gap-3">
                      <span aria-hidden="true" className="mt-2.5 inline-block size-1.5 shrink-0 bg-accent-green-on-dark" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="mt-10 space-y-2 border-l-4 border-accent-green-on-dark pl-4 text-sm">
              <p className="font-semibold">{DIET_DISCLAIMER}</p>
              <p>{DIET_SAFETY}</p>
              <p className="text-fg-muted">{PORTION_NOTE}</p>
            </div>
          </article>
        ))}
        </div>
      </div>
    </div>
  );
}
