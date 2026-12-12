import mongoose from "mongoose";
import { Booking } from "../models/Booking";
import { Event } from "../models/Event";
import { AppError } from "../utils/AppError";
import { bookingRejection, calcTotal, cancellationRejection } from "../utils/bookingRules";

/**
 * Seats are claimed with ONE atomic conditional update
 * ({ availableSeats >= tickets, date in future } + $inc). MongoDB serialises
 * writes to a document, so two requests can never both take the last seat.
 * The transaction makes "take seats" + "create booking" all-or-nothing.
 */
export async function bookTickets(userId: string, eventId: string, tickets: number) {
  const session = await mongoose.startSession();
  try {
    let booking: InstanceType<typeof Booking> | undefined;
    await session.withTransaction(async () => {
      const now = new Date();
      const event = await Event.findOneAndUpdate(
        { _id: eventId, date: { $gt: now }, availableSeats: { $gte: tickets } },
        { $inc: { availableSeats: -tickets } },
        { new: true, session },
      );
      if (!event) throw bookingRejection(await Event.findById(eventId).session(session), tickets, now);
      [booking] = await Booking.create(
        [{ user: userId, event: eventId, tickets, totalPrice: calcTotal(event.ticketPrice, tickets), status: "confirmed" }],
        { session },
      );
    });
    return booking!;
  } finally {
    await session.endSession();
  }
}

export async function cancelBooking(userId: string, bookingId: string) {
  const session = await mongoose.startSession();
  try {
    let result: InstanceType<typeof Booking> | null = null;
    await session.withTransaction(async () => {
      const booking = await Booking.findById(bookingId).session(session);
      if (!booking) throw new AppError(404, "BOOKING_NOT_FOUND", "Booking not found");
      const event = await Event.findById(booking.event).session(session);
      const rejection = cancellationRejection(booking, event, userId);
      if (rejection) throw rejection;

      // Only one concurrent cancel can flip confirmed -> cancelled, so seats are restored once.
      result = await Booking.findOneAndUpdate(
        { _id: bookingId, status: "confirmed" },
        { status: "cancelled", cancelledAt: new Date() },
        { new: true, session },
      );
      if (!result) throw new AppError(409, "ALREADY_CANCELLED", "This booking is already cancelled");
      await Event.updateOne({ _id: booking.event }, { $inc: { availableSeats: booking.tickets } }, { session });
    });
    return result!;
  } finally {
    await session.endSession();
  }
}

export const myBookings = (userId: string) =>
  Booking.find({ user: userId }).sort({ bookedAt: -1 }).populate("event", "eventCode name venue date category");

export async function adminOverview() {
  const now = new Date();
  const [totalEvents, upcomingEvents, seats, bookingStats, totalBookings, recentBookings, events] = await Promise.all([
    Event.countDocuments(),
    Event.countDocuments({ date: { $gt: now } }),
    Event.aggregate([{ $match: { date: { $gt: now } } }, { $group: { _id: null, available: { $sum: "$availableSeats" } } }]),
    Booking.aggregate([{ $match: { status: "confirmed" } }, { $group: { _id: null, tickets: { $sum: "$tickets" }, revenue: { $sum: "$totalPrice" } } }]),
    Booking.countDocuments(),
    Booking.find().sort({ bookedAt: -1 }).limit(50).populate("user", "name email").populate("event", "eventCode name date"),
    Event.find({ date: { $gt: now } }).sort({ date: 1 }).limit(8).select("name eventCode totalSeats availableSeats"),
  ]);
  return {
    stats: {
      totalEvents, upcomingEvents, totalBookings,
      availableSeats: seats[0]?.available ?? 0,
      ticketsSold: bookingStats[0]?.tickets ?? 0,
      revenue: bookingStats[0]?.revenue ?? 0,
    },
    recentBookings,
    seatUsage: events,
  };
}
