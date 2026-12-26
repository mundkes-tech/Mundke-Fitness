"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { inPageLink } from "@/lib/hash";
import { programmePanelId } from "@/lib/sections";
import { billingLabels, formatPrice } from "@/lib/format";
import { dietHref, QUESTIONS, suggest, trialHref, type Answers, type Question } from "@/lib/plan-finder";
import type { BillingPeriod } from "@/lib/schemas";
import { PlanOfferBadge } from "./PlanOfferBadge";

export type FinderProgramme = { slug: string; name: string };
export type FinderPlan = {
  slug: string;
  name: string;
  price: number;
  billingPeriod: BillingPeriod;
  isPopular: boolean;
  isSample: boolean;
};

const LETTERS = "ABCDE";
const TOTAL = QUESTIONS.length;

/**
 * Plan finder: three questions and an optional fourth (food preference, with
 * a "skip" option). Options are buttons (Tab and Enter, 44px+);
 * after each step focus moves to the new heading, and one short status line
 * announces progress and the result. Nothing leaves the browser except the
 * suggestion carried to the trial page as URL parameters.
 */
export function PlanFinder({ programmes, plans }: { programmes: FinderProgramme[]; plans: FinderPlan[] }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [interacted, setInteracted] = useState(false);

  const suggestion = step >= TOTAL ? suggest(answers, programmes, plans) : null;
  const question: Question | undefined = QUESTIONS[step];

  /* Focus the heading of each new step, but never on first load. */
  const focusOnMount = useCallback(
    (element: HTMLHeadingElement | null) => {
      if (element && interacted) element.focus();
    },
    [interacted],
  );

  function choose(value: string) {
    if (!question) return;
    setInteracted(true);
    setAnswers((current) => ({ ...current, [question.id]: value }));
    setStep((current) => current + 1);
  }

  function back() {
    setInteracted(true);
    setStep((current) => Math.max(0, current - 1));
  }

  function restart() {
    setInteracted(true);
    setAnswers({});
    setStep(0);
  }

  const status = suggestion
    ? `Suggestion: ${suggestion.programme ? `${suggestion.programme.name} with the ` : "the "}${suggestion.plan.name} plan.`
    : `Question ${Math.min(step + 1, TOTAL)} of ${TOTAL}`;

  return (
    <div data-surface="dark" className="glass overflow-hidden rounded-3xl text-on-dark">
      <div aria-hidden="true" className="wash-saffron h-1.5" />
      {/* Progress */}
      <div className="flex items-center justify-between gap-4 border-b border-rule px-5 py-4 md:px-8">
        <p className="text-meta tnum font-semibold uppercase" aria-hidden="true">
          {suggestion ? `All ${TOTAL} answered` : `Question ${step + 1} of ${TOTAL}`}
        </p>
        <div className="flex gap-1.5" aria-hidden="true">
          {QUESTIONS.map((q, index) => (
            <span key={q.id} className="relative block h-1.5 w-10 overflow-hidden bg-panel md:w-14">
              <span
                className={cn(
                  "absolute inset-0 origin-left bg-accent transition-transform duration-300 ease-snap",
                  index < step ? "scale-x-100" : index === step ? "scale-x-[0.35]" : "scale-x-0",
                )}
              />
            </span>
          ))}
        </div>
      </div>
      <p role="status" aria-atomic="true" className="sr-only">
        {interacted ? status : ""}
      </p>

      <div className="px-5 py-8 md:min-h-[37rem] md:px-8 md:py-10">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={suggestion ? "result" : `q-${step}`}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {question ? (
              <div role="group" aria-labelledby={`finder-${question.id}`}>
                <h3
                  id={`finder-${question.id}`}
                  ref={focusOnMount}
                  tabIndex={-1}
                  className="display text-[clamp(2rem,4vw,3.25rem)] leading-[0.95] outline-offset-8"
                >
                  {question.title}
                </h3>
                <ul className="mt-8 grid gap-3">
                  {question.options.map((option, index) => {
                    const chosen = answers[question.id] === option.value;
                    return (
                      <li key={option.value}>
                        <button
                          type="button"
                          aria-pressed={chosen}
                          onClick={() => choose(option.value)}
                          className={cn(
                            "group relative isolate flex min-h-16 w-full items-center gap-5 overflow-hidden border px-4 py-3 text-left md:px-5",
                            "before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:bg-accent",
                            "before:transition-transform before:duration-200 before:ease-snap",
                            "can-hover:hover:text-ink can-hover:hover:before:scale-x-100",
                            chosen ? "border-accent" : "border-rule",
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              "display grid size-10 shrink-0 place-items-center text-xl",
                              chosen ? "bg-accent text-on-accent" : "border border-rule can-hover:group-hover:border-ink",
                            )}
                          >
                            {LETTERS[index]}
                          </span>
                          <span className="min-w-0">
                            <span className="display block text-2xl leading-none md:text-[1.75rem]">{option.label}</span>
                            <span className="mt-1 block text-fg-muted can-hover:group-hover:text-ink">{option.hint}</span>
                          </span>
                          {chosen ? <span className="sr-only">(your earlier answer)</span> : null}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : suggestion ? (
              <div>
                <h3 ref={focusOnMount} tabIndex={-1} className="display text-[clamp(2rem,4vw,3.25rem)] leading-[0.95] outline-offset-8">
                  Your suggestion
                </h3>
                <dl className="mt-8 grid border-t border-rule md:grid-cols-2">
                  {suggestion.programme ? (
                    <div className="border-b border-rule py-6 md:border-r md:pr-6">
                      <dt className="text-meta font-semibold text-fg-muted uppercase">Programme</dt>
                      <dd className="mt-3">
                        <span className="display block text-4xl leading-none">{suggestion.programme.name}</span>
                        <span className="mt-3 block text-fg-muted">{suggestion.programmeReason}</span>
                        <a
                          href={`#${programmePanelId(suggestion.programme.slug)}`}
                          className="mt-2 inline-flex min-h-11 items-center font-medium underline underline-offset-4"
                        >
                          About this programme
                        </a>
                      </dd>
                    </div>
                  ) : null}
                  <div className={cn("border-b border-rule py-6", suggestion.programme && "md:pl-6")}>
                    <dt className="text-meta flex flex-wrap items-center gap-2 font-semibold text-fg-muted uppercase">
                      Plan
                      {suggestion.plan.isSample ? <span className="bg-panel px-2 py-0.5 text-fg">Sample plan</span> : null}
                    </dt>
                    <dd className="mt-3">
                      <span className="display block text-4xl leading-none">{suggestion.plan.name}</span>
                      <span className="mt-3 block">
                        <span className="display tnum text-3xl">{formatPrice(suggestion.plan.price)}</span>{" "}
                        <span className="text-fg-muted">
                          {billingLabels[suggestion.plan.billingPeriod]}
                          {suggestion.plan.isSample ? ", sample price" : ""}
                        </span>
                      </span>
                      <PlanOfferBadge planSlug={suggestion.plan.slug} className="mt-3" />
                      <span className="mt-3 block text-fg-muted">{suggestion.planReason}</span>
                    </dd>
                  </div>
                </dl>
                {dietHref(answers) ? (
                  <p className="mt-6">
                    <a
                      {...inPageLink(dietHref(answers)!)}
                      className="inline-flex min-h-11 items-center font-medium underline underline-offset-4"
                    >
                      See sample meal ideas for how you eat
                    </a>
                  </p>
                ) : null}
                <p className="mt-6 max-w-[52ch] text-fg-muted">
                  A starting point, not a rule. We talk it through when we call about your trial.
                </p>
                <Button {...inPageLink(trialHref(suggestion))} className="mt-8 rounded-full">
                  Book a free trial
                </Button>
              </div>
            ) : (
              <p className="text-fg-muted">There are no plans to suggest right now.</p>
            )}
          </motion.div>
        </AnimatePresence>

        {step > 0 ? (
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-rule pt-4">
            <button
              type="button"
              onClick={back}
              className="inline-flex min-h-11 items-center gap-2 font-semibold tracking-wide uppercase underline-offset-4 hover:underline"
            >
              <ArrowLeft aria-hidden="true" className="size-5" />
              Back
            </button>
            <button
              type="button"
              onClick={restart}
              className="inline-flex min-h-11 items-center gap-2 font-semibold tracking-wide uppercase underline-offset-4 hover:underline"
            >
              <RotateCcw aria-hidden="true" className="size-5" />
              Start again
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
