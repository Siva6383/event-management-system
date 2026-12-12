import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../../app";
import { User } from "../../models/User";
import { bearer, createUser, PASSWORD } from "../helpers";

const valid = { name: "Asha Rao", email: "asha@example.com", password: "Sup3rSecret" };

describe("POST /api/auth/register", () => {
  it("creates a user, returns a token and never the password", async () => {
    const res = await request(app).post("/api/auth/register").send(valid);
    expect(res.status).toBe(201);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user).toMatchObject({ email: valid.email, role: "user" });
    expect(JSON.stringify(res.body)).not.toContain("password");
  });
  it("stores a bcrypt hash, not the plain password", async () => {
    await request(app).post("/api/auth/register").send(valid);
    const stored = await User.findOne({ email: valid.email }).select("+password");
    expect(stored?.password).not.toBe(valid.password);
    expect(stored?.password).toMatch(/^\$2[aby]\$/);
  });
  it("ignores a role sent by the client (no public admin signup)", async () => {
    const res = await request(app).post("/api/auth/register").send({ ...valid, role: "admin" });
    expect(res.body.data.user.role).toBe("user");
  });
  it("rejects a duplicate email with 409", async () => {
    await request(app).post("/api/auth/register").send(valid);
    const res = await request(app).post("/api/auth/register").send(valid);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("EMAIL_TAKEN");
  });
  it.each([
    [{ ...valid, email: "nope" }],
    [{ ...valid, password: "short1" }],
    [{ ...valid, password: "onlyletters" }],
    [{ ...valid, name: "" }],
  ])("rejects invalid input %#", async (body) => {
    const res = await request(app).post("/api/auth/register").send(body);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });
});

describe("POST /api/auth/login", () => {
  it("logs in with valid credentials", async () => {
    const { user } = await createUser();
    const res = await request(app).post("/api/auth/login").send({ email: user.email, password: PASSWORD });
    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeTruthy();
  });
  it("gives the same 401 for a wrong password and an unknown email", async () => {
    const { user } = await createUser();
    const wrong = await request(app).post("/api/auth/login").send({ email: user.email, password: "Wrong123!" });
    const unknown = await request(app).post("/api/auth/login").send({ email: "ghost@x.dev", password: PASSWORD });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body.error.message).toBe(unknown.body.error.message);
  });
});

describe("JWT authentication and roles", () => {
  it("401 without a token", async () => {
    expect((await request(app).get("/api/bookings/me")).status).toBe(401);
  });
  it("401 with a malformed token", async () => {
    expect((await request(app).get("/api/bookings/me").set(bearer("not.a.jwt"))).status).toBe(401);
  });
  it("403 when a normal user calls an admin route", async () => {
    const { token } = await createUser("user");
    expect((await request(app).get("/api/admin/overview").set(bearer(token))).status).toBe(403);
  });
  it("200 for an admin", async () => {
    const { token } = await createUser("admin");
    expect((await request(app).get("/api/admin/overview").set(bearer(token))).status).toBe(200);
  });
});
