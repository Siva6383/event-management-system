import mongoose from "mongoose";
import { afterAll, beforeAll, beforeEach, expect } from "vitest";
import { connectDb, disconnectDb } from "../config/db";
import { env } from "../config/env";
import "../models/User";
import "../models/Event";
import "../models/Booking";

// Only integration tests touch MongoDB; unit tests stay instant.
const needsDb = () => Boolean(expect.getState().testPath?.includes("integration"));

beforeAll(async () => {
  if (!needsDb()) return;
  await connectDb(env.MONGODB_URI);
  if (!mongoose.connection.name.toLowerCase().includes("test")) {
    throw new Error(`Refusing to run tests against "${mongoose.connection.name}". Use a database with "test" in its name.`);
  }
  await Promise.all(Object.values(mongoose.models).map((m) => m.init())); // build unique indexes
});

beforeEach(async () => {
  if (!needsDb()) return;
  for (const model of Object.values(mongoose.models)) await model.deleteMany({});
});

afterAll(async () => {
  if (needsDb()) await disconnectDb();
});
