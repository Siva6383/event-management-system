import { Router } from "express";
import rateLimit from "express-rate-limit";
import { env } from "../config/env";
import * as auth from "../controllers/authController";
import * as bookings from "../controllers/bookingController";
import * as events from "../controllers/eventController";
import { authenticate, requireAdmin } from "../middleware/auth";

const router = Router();

// Brute-force protection on login/register (relaxed in tests).
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.NODE_ENV === "test" ? 10_000 : 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: { code: "RATE_LIMITED", message: "Too many attempts. Try again in a few minutes" } },
});

router.post("/auth/register", authLimiter, auth.register);
router.post("/auth/login", authLimiter, auth.login);

router.get("/events", events.list);
router.get("/events/search", events.list); // must stay above "/events/:id"
router.get("/events/:id", events.get);
router.post("/events", authenticate, requireAdmin, events.create);
router.put("/events/:id", authenticate, requireAdmin, events.update);
router.delete("/events/:id", authenticate, requireAdmin, events.remove);
router.post("/events/:id/add-seats", authenticate, requireAdmin, events.addSeats);

router.post("/events/:id/book", authenticate, bookings.book);
router.get("/bookings/me", authenticate, bookings.mine);
router.post("/bookings/:id/cancel", authenticate, bookings.cancel);

router.get("/admin/overview", authenticate, requireAdmin, bookings.overview);

export default router;
