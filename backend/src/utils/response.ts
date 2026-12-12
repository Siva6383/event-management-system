import { Response } from "express";
import mongoose from "mongoose";
import { AppError } from "./AppError";

export const ok = (res: Response, data: unknown, status = 200, meta?: object) =>
  res.status(status).json({ success: true, data, ...(meta ? { meta } : {}) });

/** Invalid ids are treated as "not found" instead of leaking CastErrors. */
export function parseId(id: string) {
  if (!mongoose.isValidObjectId(id)) throw new AppError(404, "NOT_FOUND", "Resource not found");
  return id;
}
