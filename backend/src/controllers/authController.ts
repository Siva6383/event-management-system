import { loginSchema, registerSchema } from "../validators/schemas";
import * as authService from "../services/authService";
import { asyncHandler } from "../utils/asyncHandler";
import { ok } from "../utils/response";

export const register = asyncHandler(async (req, res) => ok(res, await authService.register(registerSchema.parse(req.body)), 201));
export const login = asyncHandler(async (req, res) => ok(res, await authService.login(loginSchema.parse(req.body))));
