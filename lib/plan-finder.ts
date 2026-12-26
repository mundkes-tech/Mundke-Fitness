/*
 * "Find my plan" quiz: three questions plus an optional fourth (food
 * preference), one suggested programme and plan.
 *
 * The mapping is deliberately simple so a gym owner can read and change it:
 *
 *   Programme  (goal, experience)
 *     new to the gym + goal "strength", "fitness" or "all-round"  -> beginner-programme
 *     otherwise the goal decides:
 *       strength  -> strength-training      fitness   -> cardio
 *       mobility  -> yoga-and-mobility      all-round -> functional-training
 *       group     -> group-classes
 *
 *   Plan  (days per week)
 *     1-2 -> monthly      3-4 -> quarterly      5+ -> annual
 *
 *   Food preference  (optional fourth question; "skip" leaves it out)
 *     vegetarian | eggetarian | non-vegetarian | jain
 *       -> a "See sample meal ideas" link to #diet?type=<answer>: it scrolls to
 *          the diet section with that food preference chosen in the explorer
 *     It never changes the programme or the plan, and nothing is stored.
 *
 *   Result links
 *     "Book a free trial" -> #trial?plan=<plan>&programme=<programme>  (form hints)
 *     "About this programme" -> #programme-<slug>  (opens the programme panel)
 *
 * Slugs that are not in the database fall back: the programme is left out,
 * the plan becomes the "most chosen" plan, then the first plan.
 * No health advice and no promised results: reasons only restate the answers.
 */

import { dietUrl } from "@/lib/diet";
import { DIET_TYPE_LABELS, DIET_TYPES, type DietType } from "@/lib/schemas";
import { trialUrl } from "@/lib/trial";

export type QuestionId = "goal" | "days" | "experience" | "food";

export type Option = { value: string; label: string; hint: string };

export type Question = { id: QuestionId; title: string; options: Option[]; optional?: boolean };

/** Value of the "skip" option on optional questions. */
export const SKIP = "skip";

const FOOD_HINTS: Record<DietType, string> = {
  vegetarian: "No meat, fish or eggs",
  eggetarian: "Vegetarian, plus eggs",
  "non-vegetarian": "Chicken, fish and eggs too",
  jain: "No onion, garlic or root vegetables",
};

export const QUESTIONS: Question[] = [
  {
    id: "goal",
    title: "What is your main goal?",
    options: [
      { value: "strength", label: "Get stronger", hint: "Lifting with barbells and dumbbells" },
      { value: "fitness", label: "Build fitness", hint: "Stamina on the cardio floor" },
      { value: "mobility", label: "Move better", hint: "Range of motion and control" },
      { value: "all-round", label: "All-round fitness", hint: "A mix of strength and conditioning" },
      { value: "group", label: "Train with others", hint: "Coached group sessions" },
    ],
  },
  {
    id: "days",
    title: "How many days a week can you train?",
    options: [
      { value: "1-2", label: "1 to 2 days", hint: "Fitting it around a busy week" },
      { value: "3-4", label: "3 to 4 days", hint: "A steady routine" },
      { value: "5+", label: "5 or more days", hint: "Training most days" },
    ],
  },
  {
    id: "experience",
    title: "How much have you trained before?",
    options: [
      { value: "new", label: "New to the gym", hint: "Little or no gym training" },
      { value: "some", label: "Some experience", hint: "Trained before, on and off" },
      { value: "regular", label: "I train regularly", hint: "Comfortable with the main lifts" },
    ],
  },
  {
    id: "food",
    title: "How do you eat?",
    optional: true,
    options: [
      ...DIET_TYPES.map((type) => ({ value: type, label: DIET_TYPE_LABELS[type], hint: FOOD_HINTS[type] })),
      { value: SKIP, label: "Skip this question", hint: "Leave food out of it" },
    ],
  },
];

export type Answers = Partial<Record<QuestionId, string>>;

const GOAL_PROGRAMME: Record<string, string> = {
  strength: "strength-training",
  fitness: "cardio",
  mobility: "yoga-and-mobility",
  "all-round": "functional-training",
  group: "group-classes",
};

/** Goal as it reads after "you want to ...". */
const GOAL_PHRASE: Record<string, string> = {
  strength: "get stronger",
  fitness: "build fitness",
  mobility: "move better",
  "all-round": "build all-round fitness",
  group: "train with others",
};

const BEGINNER_GOALS = new Set(["strength", "fitness", "all-round"]);
export const BEGINNER_PROGRAMME = "beginner-programme";

const DAYS_PLAN: Record<string, { slug: string; reason: string }> = {
  "1-2": { slug: "monthly", reason: "You plan to train one or two days a week, so a month-by-month plan keeps it flexible." },
  "3-4": { slug: "quarterly", reason: "You plan to train three or four days a week, so three months gives a routine time to settle." },
  "5+": { slug: "annual", reason: "You plan to train most days, so one plan covers the whole year." },
};

type ProgrammeLike = { slug: string; name: string };
type PlanLike = { slug: string; name: string; isPopular: boolean };

export type Suggestion<P extends ProgrammeLike, L extends PlanLike> = {
  programme: P | null;
  programmeReason: string;
  plan: L;
  planReason: string;
};

/** Suggestion for complete answers, or null if an answer is missing or there are no plans. */
export function suggest<P extends ProgrammeLike, L extends PlanLike>(
  answers: Answers,
  programmes: P[],
  plans: L[],
): Suggestion<P, L> | null {
  const { goal, days, experience } = answers;
  if (!goal || !days || !experience || plans.length === 0) return null;

  const beginner = experience === "new" && BEGINNER_GOALS.has(goal);
  const programmeSlug = beginner ? BEGINNER_PROGRAMME : GOAL_PROGRAMME[goal];
  const programme = programmes.find((p) => p.slug === programmeSlug) ?? null;
  const phrase = GOAL_PHRASE[goal] ?? "train";
  const programmeReason = beginner
    ? `You are new to the gym and want to ${phrase}, so start with the basics: the equipment and the main movements.`
    : `You want to ${phrase}, and this programme is built for that.`;

  const byDays = DAYS_PLAN[days];
  const plan =
    plans.find((p) => p.slug === byDays?.slug) ?? plans.find((p) => p.isPopular) ?? plans[0];
  const planReason =
    plan.slug === byDays?.slug ? byDays.reason : "This is the plan most people start with. We go through the options when we call.";

  return { programme, programmeReason, plan, planReason };
}

/** Trial link carrying the suggestion, e.g. #trial?plan=quarterly&programme=strength-training */
export function trialHref(suggestion: { plan: { slug: string }; programme: { slug: string } | null }): string {
  return trialUrl({ plan: suggestion.plan.slug, programme: suggestion.programme?.slug });
}

/** Sample meal ideas link for the food answer, or null when skipped or unknown. */
export function dietHref(answers: Answers): string | null {
  const type = DIET_TYPES.find((value) => value === answers.food);
  return type ? dietUrl({ type }) : null;
}
