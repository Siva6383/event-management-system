import { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import { env } from "../config/env";
import { AppError } from "../utils/AppError";

export const notFound: RequestHandler = (_req, _res, next) => next(new AppError(404, "NOT_FOUND", "Route not found"));

/** One place that turns every failure into the same JSON shape. */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    return res.status(err.status).json({ success: false, error: { code: err.code, message: err.message, details: err.details } });
  }
  if (err instanceof ZodError) {
    const details = err.issues.map((i) => ({ field: i.path.join("."), message: i.message }));
    return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: details[0]?.message ?? "Invalid input", details } });
  }
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, error: { code: "BAD_JSON", message: "Request body is not valid JSON" } });
  }
  if (env.NODE_ENV !== "test") console.error(err);
  res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Something went wrong on our side" } });
};
