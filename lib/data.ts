import { cacheLife, cacheTag } from "next/cache";
import type { Types } from "mongoose";
import { connectToDatabase } from "@/lib/db";
import type {
  BillingPeriod,
  DietGoal,
  DietType,
  Level,
  MealTime,
} from "@/lib/schemas";
import { DietPlanModel } from "@/models/DietPlan";
import { PlanModel } from "@/models/Plan";
import { ProgrammeModel } from "@/models/Programme";
import { TrainerModel } from "@/models/Trainer";

/*
 * Data layer. Every public function:
 *  1. reads through a "use cache" entry (see attempt()): cached for minutes on
 *     success, so the database is not queried on every request; the page is
 *     prerendered with the data and regenerated in the background;
 *  2. with a missing or unreachable database returns the last good result, or
 *     an empty list when there has never been one (kept for 30 seconds, then
 *     tried again). Data-driven sections then show their
 *     empty state. `next build` passes with no MONGODB_URI;
 *  3. returns plain serialisable objects.
 * Callers need no <Suspense>: every read is cached and prerenderable. Keep it
 * that way (no connection(), headers() or uncached I/O in page components).
 */

export type Programme = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  description: string;
  level: Level;
  /** Empty when the owner has not filled it in; the row is then hidden. */
  goodFor: string[];
  /** Empty string when not filled in. */
  whatToExpect: string;
  order: number;
};

export type Plan = {
  id: string;
  slug: string;
  name: string;
  price: number;
  billingPeriod: BillingPeriod;
  features: string[];
  isPopular: boolean;
  isSample: boolean;
  order: number;
};

export type Trainer = {
  id: string;
  name: string;
  role: string;
  bio: string;
  initials: string;
  order: number;
};

export type DietMeal = {
  timeOfDay: MealTime;
  title: string;
  items: string[];
  /** Empty string when there is no note. */
  note: string;
};

export type DietPlan = {
  id: string;
  slug: string;
  name: string;
  dietType: DietType;
  goal: DietGoal;
  summary: string;
  meals: DietMeal[];
  tips: string[];
  isSample: boolean;
  order: number;
};

const reported = new Set<string>();

type Read<T> = { ok: true; data: T } | { ok: false; error: string };

/** Last successful result per collection, so a failed refresh does not blank a section. */
const lastGood = new Map<string, unknown>();

/**
 * A failed read is kept for 30 seconds, then tried again. Its expiry stays at
 * 5 minutes, the shortest life Next still prerenders, so the page never needs
 * a <Suspense> boundary for data (see attempt()).
 */
const FAILED_READ = { stale: 30, revalidate: 30, expire: 300 };

/**
 * Runs inside a "use cache" function. The page is prerendered with its data
 * (also during `next build`) and regenerated in the background, so every
 * section is in the HTML in order and works without JavaScript (streamed
 * <Suspense> content would need a script to appear). Success is cached for
 * minutes. A missing or unreachable database is a handled result: the section
 * shows its empty state and the read is tried again after 30 seconds.
 */
async function attempt<T>(key: string, read: () => Promise<T>): Promise<Read<T>> {
  try {
    await connectToDatabase();
    const data = await read();
    lastGood.set(key, data);
    cacheLife("minutes");
    return { ok: true, data };
  } catch (error) {
    cacheLife(FAILED_READ);
    // A refresh that fails keeps the last good data (this server instance) and tries again soon.
    if (lastGood.has(key)) return { ok: true, data: lastGood.get(key) as T };
    return {
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

async function withFallback<T>(
  label: string,
  read: () => Promise<Read<T>>,
  fallback: T,
): Promise<T> {
  const result = await read();
  if (result.ok) return result.data;
  if (!reported.has(result.error)) {
    reported.add(result.error);
    console.error(
      `[data] ${label} failed, showing empty state: ${result.error}`,
    );
  }
  return fallback;
}

const id = (value: Types.ObjectId) => value.toString();

async function readProgrammes(): Promise<Read<Programme[]>> {
  "use cache";
  cacheTag("programmes");
  return attempt("programmes", async () => {
    const docs = await ProgrammeModel.find().sort({ order: 1, name: 1 }).lean();
    return docs.map((doc) => ({
      id: id(doc._id),
      slug: doc.slug,
      name: doc.name,
      summary: doc.summary,
      description: doc.description,
      level: doc.level as Level,
      goodFor: [...(doc.goodFor ?? [])],
      whatToExpect: doc.whatToExpect ?? "",
      order: doc.order,
    }));
  });
}

async function readPlans(): Promise<Read<Plan[]>> {
  "use cache";
  cacheTag("plans");
  return attempt("plans", async () => {
    const docs = await PlanModel.find().sort({ order: 1, price: 1 }).lean();
    return docs.map((doc) => ({
      id: id(doc._id),
      slug: doc.slug,
      name: doc.name,
      price: doc.price,
      billingPeriod: doc.billingPeriod as BillingPeriod,
      features: [...doc.features],
      isPopular: doc.isPopular,
      isSample: doc.isSample,
      order: doc.order,
    }));
  });
}

async function readTrainers(): Promise<Read<Trainer[]>> {
  "use cache";
  cacheTag("trainers");
  return attempt("trainers", async () => {
    const docs = await TrainerModel.find().sort({ order: 1, name: 1 }).lean();
    return docs.map((doc) => ({
      id: id(doc._id),
      name: doc.name,
      role: doc.role,
      bio: doc.bio,
      initials: doc.initials,
      order: doc.order,
    }));
  });
}

async function readDietPlans(): Promise<Read<DietPlan[]>> {
  "use cache";
  cacheTag("diet-plans");
  return attempt("diet-plans", async () => {
    const docs = await DietPlanModel.find().sort({ order: 1, name: 1 }).lean();
    return docs.map((doc) => ({
      id: id(doc._id),
      slug: doc.slug,
      name: doc.name,
      dietType: doc.dietType as DietType,
      goal: doc.goal as DietGoal,
      summary: doc.summary,
      meals: doc.meals.map((meal) => ({
        timeOfDay: meal.timeOfDay as MealTime,
        title: meal.title,
        items: [...meal.items],
        note: meal.note ?? "",
      })),
      tips: [...doc.tips],
      isSample: doc.isSample,
      order: doc.order,
    }));
  });
}

export function getProgrammes(): Promise<Programme[]> {
  return withFallback("getProgrammes", readProgrammes, []);
}

export function getPlans(): Promise<Plan[]> {
  return withFallback("getPlans", readPlans, []);
}

export function getTrainers(): Promise<Trainer[]> {
  return withFallback("getTrainers", readTrainers, []);
}

/** Every sample diet plan, in display order. Empty when the database is missing or unreachable. */
export function getDietPlans(): Promise<DietPlan[]> {
  return withFallback("getDietPlans", readDietPlans, []);
}

/** One sample diet plan by slug, or null. */
export async function getDietPlan(slug: string): Promise<DietPlan | null> {
  const plans = await getDietPlans();
  return plans.find((plan) => plan.slug === slug) ?? null;
}
