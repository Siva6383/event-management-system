import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { User } from "../models/User";
import { AppError } from "../utils/AppError";

export const signToken = (user: { id?: string; role: string }) =>
  jwt.sign({ role: user.role }, env.JWT_SECRET, { subject: String(user.id), expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"] });

const publicUser = (u: { id?: string; name: string; email: string; role: string }) => ({ id: String(u.id), name: u.name, email: u.email, role: u.role });

export async function register(input: { name: string; email: string; password: string }) {
  if (await User.exists({ email: input.email })) throw new AppError(409, "EMAIL_TAKEN", "An account with this email already exists");
  try {
    const user = await User.create({ ...input, password: await bcrypt.hash(input.password, 12), role: "user" });
    return { token: signToken(user), user: publicUser(user) };
  } catch (e) {
    if ((e as { code?: number }).code === 11000) throw new AppError(409, "EMAIL_TAKEN", "An account with this email already exists");
    throw e;
  }
}

export async function login(input: { email: string; password: string }) {
  const user = await User.findOne({ email: input.email }).select("+password");
  const valid = user ? await bcrypt.compare(input.password, user.password) : false;
  if (!user || !valid) throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
  return { token: signToken(user), user: publicUser(user) };
}
