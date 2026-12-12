import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../../app";
import { Booking } from "../../models/Booking";
import { Event } from "../../models/Event";
import { bearer, createUser, daysFromNow, makeEvent } from "../helpers";

const payload = () => ({
  eventCode: "gala-2027", name: "Winter Gala", venue: "Royal Opera House", category: "Concert",
  description: "A glittering night of music.", date: daysFromNow(30).toISOString(), ticketPrice: 1200, totalSeats: 100,
});

describe("POST /api/events", () => {
  it("lets an admin create an event; availableSeats starts at totalSeats", async () => {
    const { token } = await createUser("admin");
    const res = await request(app).post("/api/events").set(bearer(token)).send(payload());
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ eventCode: "GALA-2027", totalSeats: 100, availableSeats: 100 });
  });
  it("403 for normal users, 401 for anonymous", async () => {
    const { token } = await createUser("user");
    expect((await request(app).post("/api/events").set(bearer(token)).send(payload())).status).toBe(403);
    expect((await request(app).post("/api/events").send(payload())).status).toBe(401);
  });
  it("returns a clear 409 for a duplicate event code (case-insensitive)", async () => {
    const { token } = await createUser("admin");
    await request(app).post("/api/events").set(bearer(token)).send(payload());
    const res = await request(app).post("/api/events").set(bearer(token)).send({ ...payload(), eventCode: "GALA-2027" });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("DUPLICATE_EVENT_CODE");
  });
  it("400 for invalid payloads (negative price, 0 seats, past date)", async () => {
    const { token } = await createUser("admin");
    for (const bad of [{ ticketPrice: -5 }, { totalSeats: 0 }, { date: daysFromNow(-1).toISOString() }]) {
      const res = await request(app).post("/api/events").set(bearer(token)).send({ ...payload(), ...bad });
      expect(res.status).toBe(400);
    }
  });
});

describe("PUT / DELETE / add-seats", () => {
  it("updates an event (admin only)", async () => {
    const { token } = await createUser("admin");
    const ev = await makeEvent();
    const res = await request(app).put(`/api/events/${ev.id}`).set(bearer(token)).send({ name: "Renamed", ticketPrice: 900 });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ name: "Renamed", ticketPrice: 900 });
    const { token: userToken } = await createUser("user");
    expect((await request(app).put(`/api/events/${ev.id}`).set(bearer(userToken)).send({ name: "x" })).status).toBe(403);
  });
  it("cannot shrink totalSeats below seats already sold", async () => {
    const { token } = await createUser("admin");
    const ev = await makeEvent({ totalSeats: 10, availableSeats: 4 }); // 6 sold
    const res = await request(app).put(`/api/events/${ev.id}`).set(bearer(token)).send({ totalSeats: 5 });
    expect(res.status).toBe(400);
    const ok = await request(app).put(`/api/events/${ev.id}`).set(bearer(token)).send({ totalSeats: 8 });
    expect(ok.body.data).toMatchObject({ totalSeats: 8, availableSeats: 2 });
  });
  it("deletes an event with no active bookings; 404 afterwards", async () => {
    const { token } = await createUser("admin");
    const ev = await makeEvent();
    expect((await request(app).delete(`/api/events/${ev.id}`).set(bearer(token))).status).toBe(200);
    expect((await request(app).get(`/api/events/${ev.id}`)).status).toBe(404);
  });
  it("refuses to delete an event that has confirmed bookings", async () => {
    const { token } = await createUser("admin");
    const { user } = await createUser();
    const ev = await makeEvent();
    await Booking.create({ user: user.id, event: ev.id, tickets: 1, totalPrice: 500 });
    const res = await request(app).delete(`/api/events/${ev.id}`).set(bearer(token));
    expect(res.status).toBe(409);
    expect(await Event.countDocuments({ _id: ev.id })).toBe(1);
  });
  it("adds seats to both totalSeats and availableSeats", async () => {
    const { token } = await createUser("admin");
    const ev = await makeEvent({ totalSeats: 10, availableSeats: 3 });
    const res = await request(app).post(`/api/events/${ev.id}/add-seats`).set(bearer(token)).send({ seats: 20 });
    expect(res.body.data).toMatchObject({ totalSeats: 30, availableSeats: 23 });
    expect((await request(app).post(`/api/events/${ev.id}/add-seats`).set(bearer(token)).send({ seats: 0 })).status).toBe(400);
  });
  it("404 for unknown or malformed ids", async () => {
    expect((await request(app).get("/api/events/not-an-id")).status).toBe(404);
    expect((await request(app).get("/api/events/64b7f0f0f0f0f0f0f0f0f0f0")).status).toBe(404);
  });
});

describe("GET /api/events and /api/events/search", () => {
  it("lists only upcoming events by default, soonest first", async () => {
    await makeEvent({ name: "Past", date: daysFromNow(-3) });
    await makeEvent({ name: "Later", date: daysFromNow(20) });
    await makeEvent({ name: "Sooner", date: daysFromNow(5) });
    const res = await request(app).get("/api/events");
    expect(res.body.data.map((e: { name: string }) => e.name)).toEqual(["Sooner", "Later"]);
  });
  it("searches by event name and by venue (case-insensitive)", async () => {
    await makeEvent({ name: "Jazz Night", venue: "Blue Room" });
    await makeEvent({ name: "Opera", venue: "Jazz Club Annex" });
    await makeEvent({ name: "Poetry", venue: "Library" });
    const q = await request(app).get("/api/events/search?q=jazz");
    expect(q.body.data).toHaveLength(2);
    const name = await request(app).get("/api/events/search?name=opera");
    expect(name.body.data).toHaveLength(1);
    const venue = await request(app).get("/api/events/search?venue=library");
    expect(venue.body.data[0].name).toBe("Poetry");
  });
  it("treats regex characters in the search text literally", async () => {
    await makeEvent({ name: "Rock (Live)" });
    expect((await request(app).get("/api/events/search?q=.*")).body.data).toHaveLength(0);
    expect((await request(app).get("/api/events/search?q=(Live)")).body.data).toHaveLength(1);
  });
  it("filters by category", async () => {
    await makeEvent({ category: "Comedy" });
    await makeEvent({ category: "Sports" });
    expect((await request(app).get("/api/events/search?category=Comedy")).body.data).toHaveLength(1);
  });
  it("filters by date range", async () => {
    await makeEvent({ name: "A", date: daysFromNow(5) });
    await makeEvent({ name: "B", date: daysFromNow(15) });
    await makeEvent({ name: "C", date: daysFromNow(40) });
    const from = daysFromNow(10).toISOString();
    const to = daysFromNow(20).toISOString();
    const res = await request(app).get(`/api/events/search?from=${from}&to=${to}`);
    expect(res.body.data.map((e: { name: string }) => e.name)).toEqual(["B"]);
  });
  it("filters by price range", async () => {
    await makeEvent({ name: "Cheap", ticketPrice: 100 });
    await makeEvent({ name: "Mid", ticketPrice: 500 });
    await makeEvent({ name: "Pricey", ticketPrice: 5000 });
    const res = await request(app).get("/api/events/search?minPrice=200&maxPrice=1000");
    expect(res.body.data.map((e: { name: string }) => e.name)).toEqual(["Mid"]);
  });
});
