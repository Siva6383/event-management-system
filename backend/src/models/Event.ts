import { InferSchemaType, model, Schema } from "mongoose";

export const CATEGORIES = ["Concert", "Theatre", "Festival", "Conference", "Sports", "Comedy", "Exhibition"] as const;

const eventSchema = new Schema(
  {
    eventCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    category: { type: String, enum: CATEGORIES, required: true },
    description: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    ticketPrice: { type: Number, required: true, min: 0 },
    totalSeats: { type: Number, required: true, min: 1, validate: Number.isInteger },
    availableSeats: { type: Number, required: true, min: 0, validate: Number.isInteger },
  },
  { timestamps: true },
);
eventSchema.index({ date: 1 });
eventSchema.index({ category: 1, date: 1 });

export type IEvent = InferSchemaType<typeof eventSchema>;
export const Event = model("Event", eventSchema);
