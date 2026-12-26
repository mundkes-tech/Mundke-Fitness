import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { BILLING_PERIODS } from "@/lib/schemas";

const planSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true },
    /** Whole rupees. */
    price: {
      type: Number,
      required: true,
      min: 0,
      validate: { validator: Number.isInteger, message: "Price must be whole rupees" },
    },
    billingPeriod: { type: String, enum: BILLING_PERIODS, required: true },
    features: { type: [String], default: [] },
    isPopular: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    /** Every plan on this demo site is a sample until real pricing is confirmed. */
    isSample: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type PlanDocument = InferSchemaType<typeof planSchema>;

export const PlanModel: Model<PlanDocument> =
  (models.Plan as Model<PlanDocument> | undefined) ?? model<PlanDocument>("Plan", planSchema);
