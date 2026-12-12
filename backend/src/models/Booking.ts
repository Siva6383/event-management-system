import { InferSchemaType, model, Schema } from "mongoose";

const bookingSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  event: { type: Schema.Types.ObjectId, ref: "Event", required: true },
  tickets: { type: Number, required: true, min: 1, validate: Number.isInteger },
  totalPrice: { type: Number, required: true, min: 0 },
  bookedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ["confirmed", "cancelled"], default: "confirmed", required: true },
  cancelledAt: { type: Date },
});
bookingSchema.index({ user: 1, bookedAt: -1 });
bookingSchema.index({ event: 1, status: 1 });

export type IBooking = InferSchemaType<typeof bookingSchema>;
export const Booking = model("Booking", bookingSchema);
