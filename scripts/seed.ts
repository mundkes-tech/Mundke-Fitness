/**
 * npm run seed        Upserts programmes, plans and sample diet plans by slug.
 * npm run seed:reset  Deletes and recreates programmes, plans and diet plans.
 *
 * Never touches enquiries or trainers.
 */
import { config } from "dotenv";
import mongoose from "mongoose";
import { z } from "zod";
import { connectToDatabase } from "@/lib/db";
import { dietPlanInput, planInput, programmeInput, type DietPlanInput } from "@/lib/schemas";
import { DietPlanModel } from "@/models/DietPlan";
import { EnquiryModel } from "@/models/Enquiry";
import { PlanModel } from "@/models/Plan";
import { ProgrammeModel } from "@/models/Programme";
import { TrainerModel } from "@/models/Trainer";
import { plans, programmes } from "./seed-data";
import { dietPlans } from "./seed-diet-data";

config({ path: [".env.local", ".env"], quiet: true });

const ROOT_VEGETABLES = /\b(onion|garlic|potato|aloo|carrot|beetroot|radish|mooli|ginger|sweet potato|shakarkandi|yam|arbi)\b/i;
const MEAT_OR_FISH = /\b(chicken|mutton|fish|prawn|meat|keema)\b/i;
const EGG = /\begg/i;
// Diet content never carries numbers: no calories, grams, macros or nutrition values.
const FORBIDDEN = /\d|calorie|kcal|gram|macro|protein grams|\blose\b|fat burn|detox|cure|dietitian|nutritionist/i;

/** The diet rules the schema cannot express. Throws with the plan's slug. */
function checkDietRules(plan: DietPlanInput) {
  const texts = [plan.summary, ...plan.tips, ...plan.meals.flatMap((meal) => [meal.title, meal.note ?? "", ...meal.items])];
  const food = plan.meals.flatMap((meal) => [meal.title, ...meal.items]).join(" ");
  const problem = (reason: string) => new Error(`Diet plan "${plan.slug}": ${reason}`);
  const bad = texts.find((text) => FORBIDDEN.test(text));
  if (bad) throw problem(`forbidden wording or a number in "${bad}"`);
  if (plan.dietType === "jain" && ROOT_VEGETABLES.test(food)) throw problem("Jain plans have no onion, garlic or root vegetables");
  if (plan.dietType !== "non-vegetarian" && MEAT_OR_FISH.test(food)) throw problem("meat and fish only in non-vegetarian plans");
  if ((plan.dietType === "vegetarian" || plan.dietType === "jain") && EGG.test(food)) throw problem("no eggs in vegetarian or Jain plans");
}

async function main() {
  const reset = process.argv.includes("--reset");

  const programmeData = z.array(programmeInput).parse(programmes);
  const planData = z.array(planInput).parse(plans);
  const dietData = z.array(dietPlanInput).parse(dietPlans);
  dietData.forEach(checkDietRules);

  await connectToDatabase();
  await Promise.all([ProgrammeModel.init(), PlanModel.init(), DietPlanModel.init()]);

  if (reset) {
    await Promise.all([ProgrammeModel.deleteMany({}), PlanModel.deleteMany({}), DietPlanModel.deleteMany({})]);
    console.log("Reset: cleared programmes, plans and diet plans.");
  }

  await ProgrammeModel.bulkWrite(
    programmeData.map((programme) => ({
      updateOne: { filter: { slug: programme.slug }, update: { $set: programme }, upsert: true },
    })),
  );

  await PlanModel.bulkWrite(
    planData.map((plan) => ({
      updateOne: { filter: { slug: plan.slug }, update: { $set: plan }, upsert: true },
    })),
  );

  await DietPlanModel.bulkWrite(
    dietData.map((plan) => ({
      updateOne: { filter: { slug: plan.slug }, update: { $set: plan }, upsert: true },
    })),
  );

  const [programmeCount, planCount, dietCount, trainerCount, enquiryCount] = await Promise.all([
    ProgrammeModel.countDocuments(),
    PlanModel.countDocuments(),
    DietPlanModel.countDocuments(),
    TrainerModel.countDocuments(),
    EnquiryModel.countDocuments(),
  ]);

  console.log(
    [
      "Seed complete.",
      `  programmes: ${programmeCount}`,
      `  plans:      ${planCount} (samples)`,
      `  diet plans: ${dietCount} (sample meal ideas)`,
      `  trainers:   ${trainerCount} (never seeded)`,
      `  enquiries:  ${enquiryCount} (never touched)`,
    ].join("\n"),
  );
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
