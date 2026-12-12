import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../../app";
import { Booking } from "../../models/Booking";
import { Event } from "../../models/Event";
import { bearer, createUser, daysFromNow, makeEvent } from "../helpers";

const book = (id: string, token: string, tickets: unknown) =>
  request(app).post(`/api/events/${id}/book`).set(bearer(token)).send({ tickets });
const seats = async (id: string) => (await Event.findById(id))!.availableSeats;

describe("POST /api/events/:id/book", () => {
  it("books tickets, stores the booking and reduces seats", async () => {
    const { token, user } = await createUser();
    const ev = await makeEvent({ ticketPrice: 750 });
    const res = await book(ev.id, token, 3);
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ tickets: 3, totalPrice: 2250, status: "confirmed" });
    expect(await seats(ev.id)).toBe(7);
    expect(await Booking.countDocuments({ user: user.id, event: ev.id })).toBe(1);
  });
  it("uses the price at booking time, even if the price changes later", async () => {
    const { token } = await createUser();
    const ev = await makeEvent({ ticketPrice: 500 });
    const res = await book(ev.id, token, 2);
    await Event.updateOne({ _id: ev.id }, { ticketPrice: 9999 });
    const stored = await Booking.findById(res.body.data._id);
    expect(stored?.totalPrice).toBe(1000);
  });
  it.each([[0], [-2], [1.5], ["2"], [null]])("rejects invalid quantity %j and leaves seats untouched", async (q) => {
    const { token } = await createUser();
    const ev = await makeEvent();
    const res = await book(ev.id, token, q);
    expect(res.status).toBe(400);
    expect(await seats(ev.id)).toBe(10);
    expect(await Booking.countDocuments()).toBe(0);
  });
  it("409 when asking for more tickets than are available; seats unchanged", async () => {
    const { token } = await createUser();
    const ev = await makeEvent({ availableSeats: 2 });
    const res = await book(ev.id, token, 3);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("INSUFFICIENT_SEATS");
    expect(await seats(ev.id)).toBe(2);
  });
  it("400 for past events, 404 for unknown events, 401 when logged out", async () => {
    const { token } = await createUser();
    const past = await makeEvent({ date: daysFromNow(-1) });
    expect((await book(past.id, token, 1)).status).toBe(400);
    expect(await seats(past.id)).toBe(10);
    expect((await book("64b7f0f0f0f0f0f0f0f0f0f0", token, 1)).status).toBe(404);
    expect((await request(app).post(`/api/events/${past.id}/book`).send({ tickets: 1 })).status).toBe(401);
  });
  it("never oversells under concurrent requests", async () => {
    const ev = await makeEvent({ totalSeats: 5, availableSeats: 5 });
    const users = await Promise.all(Array.from({ length: 12 }, () => createUser()));
    const results = await Promise.all(users.map((u) => book(ev.id, u.token, 1)));
    const succeeded = results.filter((r) => r.status === 201).length;
    expect(succeeded).toBe(5);
    expect(results.filter((r) => r.status === 409)).toHaveLength(7);
    expect(await seats(ev.id)).toBe(0);
    expect(await Booking.countDocuments({ event: ev.id })).toBe(5);
  });
});

describe("POST /api/bookings/:id/cancel", () => {
  it("cancels and restores the reserved seats", async () => {
    const { token } = await createUser();
    const ev = await makeEvent();
    const booked = await book(ev.id, token, 4);
    expect(await seats(ev.id)).toBe(6);
    const res = await request(app).post(`/api/bookings/${booked.body.data._id}/cancel`).set(bearer(token));
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe("cancelled");
    expect(await seats(ev.id)).toBe(10);
  });
  it("403 when someone else tries to cancel; seats unchanged", async () => {
    const owner = await createUser();
    const other = await createUser();
    const ev = await makeEvent();
    const booked = await book(ev.id, owner.token, 2);
    const res = await request(app).post(`/api/bookings/${booked.body.data._id}/cancel`).set(bearer(other.token));
    expect(res.status).toBe(403);
    expect(await seats(ev.id)).toBe(8);
  });
  it("409 on a second cancel and seats are restored only once", async () => {
    const { token } = await createUser();
    const ev = await makeEvent();
    const id = (await book(ev.id, token, 2)).body.data._id;
    await request(app).post(`/api/bookings/${id}/cancel`).set(bearer(token));
    const again = await request(app).post(`/api/bookings/${id}/cancel`).set(bearer(token));
    expect(again.status).toBe(409);
    expect(await seats(ev.id)).toBe(10);
  });
  it("400 once the event has started", async () => {
    const { token } = await createUser();
    const ev = await makeEvent();
    const id = (await book(ev.id, token, 1)).body.data._id;
    await Event.updateOne({ _id: ev.id }, { date: daysFromNow(-1) });
    const res = await request(app).post(`/api/bookings/${id}/cancel`).set(bearer(token));
    expect(res.status).toBe(400);
    expect(await seats(ev.id)).toBe(9);
  });
  it("404 for an unknown booking", async () => {
    const { token } = await createUser();
    expect((await request(app).post("/api/bookings/64b7f0f0f0f0f0f0f0f0f0f0/cancel").set(bearer(token))).status).toBe(404);
  });
});

describe("GET /api/bookings/me", () => {
  it("returns only the caller's bookings, newest first, with event details", async () => {
    const a = await createUser();
    const b = await createUser();
    const ev = await makeEvent({ name: "Showcase" });
    await book(ev.id, a.token, 1);
    await book(ev.id, b.token, 1);
    const res = await request(app).get("/api/bookings/me").set(bearer(a.token));
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].event.name).toBe("Showcase");
  });
});
