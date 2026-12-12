import { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { User } from "../models/User";
import { AppError } from "../utils/AppError";
import { asyncHandler } from "../utils/asyncHandler";

export const authenticate: RequestHandler = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) throw new AppError(401, "UNAUTHENTICATED", "Please log in to continue");
  let sub: string | undefined;
  try {
    sub = (jwt.verify(header.slice(7), env.JWT_SECRET) as jwt.JwtPayload).sub;
  } catch {
    throw new AppError(401, "INVALID_TOKEN", "Your session is invalid or has expired");
  }
  const user = await User.findById(sub).select("role"); // role comes from the DB, not the token
  if (!user) throw new AppError(401, "INVALID_TOKEN", "Your session is invalid or has expired");
  req.user = { id: user.id, role: user.role };
  next();
});

export const requireAdmin: RequestHandler = (req, _res, next) =>
  req.user?.role === "admin" ? next() : next(new AppError(403, "FORBIDDEN", "Admin access required"));
