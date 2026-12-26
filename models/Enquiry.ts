import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { DIET_TYPES, ENQUIRY_STATUSES, ENQUIRY_TYPES } from "@/lib/schemas";

/*
 * One document per enquiry (trial or contact form). Every field added after
 * the first version has a default, so older documents stay valid.
 *
 * Never stored: the raw IP address, and any health or medical information
 * (the forms do not ask for it).
 */
const enquirySchema = new Schema(
  {
    type: { type: String, enum: ENQUIRY_TYPES, required: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    /** 10-digit Indian mobile number with the country code, e.g. "+919876543210". */
    phone: { type: String, default: "", trim: true, maxlength: 30 },
    email: { type: String, default: "", trim: true, lowercase: true, maxlength: 200 },
    /** Option value from lib/enquiry-schemas.ts (GOALS). */
    goal: { type: String, default: "", trim: true, maxlength: 200 },
    /** Option value (EXPERIENCE). */
    experience: { type: String, default: "", trim: true, maxlength: 40 },
    /** Programme slug, only when it matched a programme in the database. */
    programme: { type: String, default: "", trim: true, maxlength: 80 },
    /** Plan slug, only when it matched a plan in the database. */
    plan: { type: String, default: "", trim: true, maxlength: 80 },
    /** Option value (PREFERRED_TIMES). */
    preferredTime: { type: String, default: "", trim: true, maxlength: 100 },
    /** "YYYY-MM-DD" (Asia/Kolkata) or "". */
    preferredDate: { type: String, default: "", trim: true, maxlength: 10 },
    /** Free text, kept only while a refer-a-friend offer is active. */
    referredBy: { type: String, default: "", trim: true, maxlength: 80 },
    /** Trial form: the visitor confirmed they are 18 or older, or a parent or guardian filled it in. */
    ageConfirmed: { type: Boolean, default: false },
    /** Trial form: asked about the diet guidance service (only while gym.diet.consultation is enabled). */
    dietInterest: { type: Boolean, default: false },
    /** Food preference (DIET_TYPES) or "", only while diet guidance is offered. Not health data. */
    dietType: { type: String, enum: ["", ...DIET_TYPES], default: "" },
    message: { type: String, default: "", trim: true, maxlength: 2000 },
    status: { type: String, enum: ENQUIRY_STATUSES, default: "new" },
    /** Salted hash (IP_HASH_SALT) for abuse checks; the raw IP is never stored. Empty when no salt is set. */
    ipHash: { type: String, default: "" },
  },
  { timestamps: true },
);

enquirySchema.index({ createdAt: -1 });

export type EnquiryDocument = InferSchemaType<typeof enquirySchema>;

export const EnquiryModel: Model<EnquiryDocument> =
  (models.Enquiry as Model<EnquiryDocument> | undefined) ?? model<EnquiryDocument>("Enquiry", enquirySchema);
