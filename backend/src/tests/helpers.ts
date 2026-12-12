import bcrypt from "bcrypt";
import { Event } from "../models/Event";
import { User } from "../models/User";
import { signToken } from "../services/authService";

let n = 0;
export const PASSWORD = "Passw0rd!";
export const daysFromNow = (d: number) => new Date(Date.now() + d * 86_400_000);

export async function createUser(role: "user" | "admin" = "user") {
  n += 1;
  const user = await User.create({
    name: `Test ${role} ${n}`,
    email: `${role}${n}@test.dev`,
    password: await bcrypt.hash(PASSWORD, 4),
    role,
  });
  return { user, token: signToken({ id: user.id, role: user.role }) };
}

export async function makeEvent(overrides: Record<string, unknown> = {}) {
  n += 1;
  return Event.create({
    eventCode: `EVT-${n}`,
    name: `Event ${n}`,
    venue: "Grand Hall",
    category: "Concert",
    description: "An unforgettable evening.",
    date: daysFromNow(10),
    ticketPrice: 500,
    totalSeats: 10,
    availableSeats: 10,
    ...overrides,
  });
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });
