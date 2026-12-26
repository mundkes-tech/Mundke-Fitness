import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { DIET_GOALS, DIET_TYPES, MEAL_TIMES } from "@/lib/schemas";

/*
 * Sample meal ideas for one day. General information, not medical advice:
 * no calorie targets, gram quantities, macro numbers or per-food nutrition
 * values are stored or shown (see CLAUDE.md, "Diet content").
 */
const mealSchema = new Schema(
  {
    timeOfDay: { type: String, enum: MEAL_TIMES, required: true },
    title: { type: String, required: true, trim: true },
    items: { type: [String], default: [] },
    note: { type: String, default: "", trim: true },
  },
  { _id: false },
);

const dietPlanSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true },
    dietType: { type: String, enum: DIET_TYPES, required: true },
    goal: { type: String, enum: DIET_GOALS, required: true },
    summary: { type: String, required: true, trim: true },
    meals: { type: [mealSchema], default: [] },
    tips: { type: [String], default: [] },
    /** Every diet plan on this site is a sample. */
    isSample: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export type DietPlanDocument = InferSchemaType<typeof dietPlanSchema>;

export const DietPlanModel: Model<DietPlanDocument> =
  (models.DietPlan as Model<DietPlanDocument> | undefined) ?? model<DietPlanDocument>("DietPlan", dietPlanSchema);
