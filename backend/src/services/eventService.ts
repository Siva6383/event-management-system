import { FilterQuery } from "mongoose";
import { Booking } from "../models/Booking";
import { Event, IEvent } from "../models/Event";
import { AppError } from "../utils/AppError";
import { EventQuery } from "../validators/schemas";

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const contains = (s: string) => new RegExp(escapeRegex(s), "i");

const mapDuplicate = (e: unknown) =>
  (e as { code?: number }).code === 11000
    ? new AppError(409, "DUPLICATE_EVENT_CODE", "An event with this event code already exists")
    : e;

export async function createEvent(input: { totalSeats: number } & Record<string, unknown>) {
  try {
    return await Event.create({ ...input, availableSeats: input.totalSeats });
  } catch (e) {
    throw mapDuplicate(e);
  }
}

export async function queryEvents(q: EventQuery) {
  const filter: FilterQuery<IEvent> = {};
  if (q.q) filter.$or = [{ name: contains(q.q) }, { venue: contains(q.q) }];
  if (q.name) filter.name = contains(q.name);
  if (q.venue) filter.venue = contains(q.venue);
  if (q.category) filter.category = q.category;

  const date: Record<string, Date> = {};
  if (q.from) date.$gte = q.from;
  if (q.to) date.$lte = q.to;
  if (q.upcoming === "true") date.$gt = new Date();
  if (Object.keys(date).length) filter.date = date;

  const price: Record<string, number> = {};
  if (q.minPrice !== undefined) price.$gte = q.minPrice;
  if (q.maxPrice !== undefined) price.$lte = q.maxPrice;
  if (Object.keys(price).length) filter.ticketPrice = price;

  const [events, total] = await Promise.all([
    Event.find(filter).sort({ date: 1 }).limit(q.limit),
    Event.countDocuments(filter),
  ]);
  return { events, total };
}

export async function getEvent(id: string) {
  const event = await Event.findById(id);
  if (!event) throw new AppError(404, "EVENT_NOT_FOUND", "Event not found");
  return event;
}

export async function updateEvent(id: string, input: Record<string, unknown> & { totalSeats?: number }) {
  const event = await getEvent(id);
  const { totalSeats, ...rest } = input;
  const filter: FilterQuery<IEvent> = { _id: id };
  const update: Record<string, unknown> = { $set: rest };

  if (totalSeats !== undefined) {
    const delta = totalSeats - event.totalSeats;
    // Atomic: refuse if shrinking would push availableSeats below zero (seats already sold).
    if (delta < 0) filter.availableSeats = { $gte: -delta };
    update.$inc = { totalSeats: delta, availableSeats: delta };
  }
  try {
    const updated = await Event.findOneAndUpdate(filter, update, { new: true, runValidators: true });
    if (!updated) throw new AppError(400, "SEATS_BELOW_BOOKED", "Total seats cannot be lower than the seats already booked");
    return updated;
  } catch (e) {
    throw mapDuplicate(e);
  }
}

export async function deleteEvent(id: string) {
  await getEvent(id);
  if (await Booking.exists({ event: id, status: "confirmed" })) {
    throw new AppError(409, "EVENT_HAS_BOOKINGS", "This event has active bookings. Cancel them before deleting the event");
  }
  await Event.deleteOne({ _id: id });
}

export async function addSeats(id: string, seats: number) {
  const updated = await Event.findByIdAndUpdate(id, { $inc: { totalSeats: seats, availableSeats: seats } }, { new: true });
  if (!updated) throw new AppError(404, "EVENT_NOT_FOUND", "Event not found");
  return updated;
}
