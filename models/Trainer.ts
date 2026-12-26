import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

/** Real trainers only. Never seeded: the trainers section stays hidden until records exist. */
const trainerSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    bio: { type: String, default: "", trim: true },
    initials: { type: String, required: true, trim: true, maxlength: 3 },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export type TrainerDocument = InferSchemaType<typeof trainerSchema>;

export const TrainerModel: Model<TrainerDocument> =
  (models.Trainer as Model<TrainerDocument> | undefined) ?? model<TrainerDocument>("Trainer", trainerSchema);
