import * as eventService from "../services/eventService";
import { asyncHandler } from "../utils/asyncHandler";
import { ok, parseId } from "../utils/response";
import { addSeatsSchema, createEventSchema, eventQuerySchema, updateEventSchema } from "../validators/schemas";

export const create = asyncHandler(async (req, res) => ok(res, await eventService.createEvent(createEventSchema.parse(req.body)), 201));

export const list = asyncHandler(async (req, res) => {
  const { events, total } = await eventService.queryEvents(eventQuerySchema.parse(req.query));
  ok(res, events, 200, { total });
});

export const get = asyncHandler(async (req, res) => ok(res, await eventService.getEvent(parseId(req.params.id))));
export const update = asyncHandler(async (req, res) =>
  ok(res, await eventService.updateEvent(parseId(req.params.id), updateEventSchema.parse(req.body))));
export const remove = asyncHandler(async (req, res) => {
  await eventService.deleteEvent(parseId(req.params.id));
  ok(res, { deleted: true });
});
export const addSeats = asyncHandler(async (req, res) =>
  ok(res, await eventService.addSeats(parseId(req.params.id), addSeatsSchema.parse(req.body).seats)));
