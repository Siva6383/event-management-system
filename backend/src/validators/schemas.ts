import { z } from "zod";
import { CATEGORIES } from "../models/Event";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters").max(72)
    .regex(/[A-Za-z]/, "Password needs a letter").regex(/\d/, "Password needs a number"),
}); // unknown keys (e.g. "role") are stripped on purpose

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

const eventBase = z.object({
  eventCode: z.string().trim().min(3).max(20).regex(/^[A-Za-z0-9-]+$/, "Letters, numbers and dashes only"),
  name: z.string().trim().min(3).max(120),
  venue: z.string().trim().min(2).max(120),
  category: z.enum(CATEGORIES),
  description: z.string().trim().min(10).max(2000),
  date: z.coerce.date(),
  ticketPrice: z.number().min(0).max(1_000_000),
  totalSeats: z.number().int().min(1).max(1_000_000),
});
export const createEventSchema = eventBase.refine((e) => e.date.getTime() > Date.now(), {
  path: ["date"], message: "Event date must be in the future",
});
export const updateEventSchema = eventBase.partial().refine((e) => Object.keys(e).length > 0, { message: "Nothing to update" });
export const addSeatsSchema = z.object({ seats: z.number().int().min(1).max(100_000) });

export const bookSchema = z.object({
  tickets: z.number({ invalid_type_error: "Ticket quantity must be a whole number of at least 1", required_error: "Ticket quantity is required" })
    .int("Ticket quantity must be a whole number of at least 1").min(1, "Ticket quantity must be a whole number of at least 1"),
});

const num = z.coerce.number();
export const eventQuerySchema = z.object({
  q: z.string().trim().optional(),
  name: z.string().trim().optional(),
  venue: z.string().trim().optional(),
  category: z.enum(CATEGORIES).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  minPrice: num.min(0).optional(),
  maxPrice: num.min(0).optional(),
  upcoming: z.enum(["true", "false"]).default("true"),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});
export type EventQuery = z.infer<typeof eventQuerySchema>;
