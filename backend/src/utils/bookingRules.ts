import { AppError } from "./AppError";

/** Pure business rules — no database, so they are trivial to unit test. */

export function assertValidTickets(tickets: unknown): asserts tickets is number {
  if (typeof tickets !== "number" || !Number.isInteger(tickets) || tickets < 1) {
    throw new AppError(400, "INVALID_QUANTITY", "Ticket quantity must be a whole number of at least 1");
  }
}

/** Rule 9: total uses the ticket price at booking time. Rounded to paise. */
export const calcTotal = (ticketPrice: number, tickets: number) => Math.round(ticketPrice * tickets * 100) / 100;

export const hasStarted = (eventDate: Date, now = new Date()) => eventDate.getTime() <= now.getTime();

/** Why a booking was refused (called after the atomic seat update failed). */
export function bookingRejection(
  event: { date: Date; availableSeats: number } | null,
  tickets: number,
  now = new Date(),
): AppError {
  if (!event) return new AppError(404, "EVENT_NOT_FOUND", "This event no longer exists");
  if (hasStarted(event.date, now)) return new AppError(400, "EVENT_STARTED", "This event has already started or finished");
  if (event.availableSeats < tickets) {
    return new AppError(409, "INSUFFICIENT_SEATS", `Only ${event.availableSeats} seat(s) left for this event`);
  }
  return new AppError(409, "BOOKING_CONFLICT", "Seats changed while booking. Please try again");
}

/** Returns an error if the booking cannot be cancelled by this user, else null. */
export function cancellationRejection(
  booking: { user: { toString(): string }; status: string },
  event: { date: Date } | null,
  userId: string,
  now = new Date(),
): AppError | null {
  if (booking.user.toString() !== userId) return new AppError(403, "FORBIDDEN", "You can only cancel your own bookings");
  if (booking.status === "cancelled") return new AppError(409, "ALREADY_CANCELLED", "This booking is already cancelled");
  if (!event) return new AppError(404, "EVENT_NOT_FOUND", "This event no longer exists");
  if (hasStarted(event.date, now)) return new AppError(400, "EVENT_STARTED", "Bookings cannot be cancelled after the event has started");
  return null;
}
