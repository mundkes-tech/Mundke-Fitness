import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { LEVELS } from "@/lib/schemas";

const programmeSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true },
    summary: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    level: { type: String, enum: LEVELS, required: true },
    /** Short phrases for the "Good for" row on /programmes. Optional: the row hides when empty. */
    goodFor: { type: [String], default: [] },
    /** One or two plain sentences for the "What to expect" row. Optional. */
    whatToExpect: { type: String, default: "", trim: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export type ProgrammeDocument = InferSchemaType<typeof programmeSchema>;

export const ProgrammeModel: Model<ProgrammeDocument> =
  (models.Programme as Model<ProgrammeDocument> | undefined) ?? model<ProgrammeDocument>("Programme", programmeSchema);
