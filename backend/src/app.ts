import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env";
import { errorHandler, notFound } from "./middleware/errorHandler";
import routes from "./routes";

export const app = express();
app.use(helmet());
app.use(cors({ origin: env.CLIENT_ORIGIN.split(","), credentials: false }));
app.use(express.json({ limit: "10kb" }));
app.get("/api/health", (_req, res) => res.json({ success: true, data: { status: "ok" } }));
app.use("/api", routes);
app.use(notFound);
app.use(errorHandler);
