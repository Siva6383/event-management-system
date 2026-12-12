/**
 * Creates the first admin from ADMIN_EMAIL / ADMIN_PASSWORD (.env) and,
 * with --demo, a handful of upcoming events. Safe to re-run.
 */
import bcrypt from "bcrypt";
import { connectDb, disconnectDb } from "../config/db";
import { env } from "../config/env";
import { Event } from "../models/Event";
import { User } from "../models/User";

const day = (n: number, hour = 19) => { const d = new Date(Date.now() + n * 86_400_000); d.setHours(hour, 0, 0, 0); return d; };

const demo = [
  ["VS-001", "Velvet Strings Live", "Royal Opera House, Mumbai", "Concert", "A candle-lit evening of cello, piano and voice.", 3, 2400, 120],
  ["NT-014", "The Glass Menagerie", "Museum Theatre, Chennai", "Theatre", "A restaged classic with an intimate 90-seat house.", 6, 1500, 90],
  ["MF-210", "Monsoon Fest", "Cubbon Park Grounds, Bengaluru", "Festival", "Two stages, forty artists, one long golden hour.", 14, 3200, 800],
  ["CF-032", "Product Craft Summit", "Taj Convention Centre, Hyderabad", "Conference", "A day of talks on building products people love.", 21, 4500, 300],
  ["CM-077", "Stand-Up After Dark", "The Habitat, Delhi", "Comedy", "Five comics. No filters. Late seating only.", 9, 899, 150],
  ["EX-005", "Light & Lacquer", "National Gallery, Kolkata", "Exhibition", "Immersive installations in a restored 1920s hall.", 30, 650, 400],
  ["SP-120", "Coastal Derby", "Marina Arena, Chennai", "Sports", "Season-opening derby under floodlights.", 12, 1800, 1000],
] as const;

async function main() {
  await connectDb(env.MONGODB_URI);
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env first");
  const email = env.ADMIN_EMAIL.toLowerCase();
  if (await User.exists({ email })) console.log(`Admin ${email} already exists`);
  else {
    await User.create({ name: env.ADMIN_NAME, email, password: await bcrypt.hash(env.ADMIN_PASSWORD, 12), role: "admin" });
    console.log(`Created admin ${email}`);
  }
  if (process.argv.includes("--demo") && (await Event.countDocuments()) === 0) {
    await Event.insertMany(demo.map(([eventCode, name, venue, category, description, d, ticketPrice, totalSeats]) => (
      { eventCode, name, venue, category, description, date: day(d), ticketPrice, totalSeats, availableSeats: totalSeats })));
    console.log(`Seeded ${demo.length} demo events`);
  }
  await disconnectDb();
}
main().catch((e) => { console.error(e.message); process.exit(1); });
