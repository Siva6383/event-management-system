import * as bookingService from "../services/bookingService";
import { asyncHandler } from "../utils/asyncHandler";
import { ok, parseId } from "../utils/response";
import { bookSchema } from "../validators/schemas";

export const book = asyncHandler(async (req, res) => {
  const { tickets } = bookSchema.parse(req.body);
  ok(res, await bookingService.bookTickets(req.user!.id, parseId(req.params.id), tickets), 201);
});
export const cancel = asyncHandler(async (req, res) =>
  ok(res, await bookingService.cancelBooking(req.user!.id, parseId(req.params.id))));
export const mine = asyncHandler(async (req, res) => ok(res, await bookingService.myBookings(req.user!.id)));
export const overview = asyncHandler(async (_req, res) => ok(res, await bookingService.adminOverview()));
