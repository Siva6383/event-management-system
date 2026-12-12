import { describe, expect, it } from "vitest";
import { assertValidTickets, bookingRejection, calcTotal, cancellationRejection } from "../../utils/bookingRules";

const future = new Date(Date.now() + 86_400_000);
const past = new Date(Date.now() - 86_400_000);

describe("assertValidTickets", () => {
  it.each([1, 2, 50])("accepts %s", (q) => expect(() => assertValidTickets(q)).not.toThrow());
  it.each([0, -1, 1.5, NaN, "2", null, undefined])("rejects %s", (q) => {
    expect(() => assertValidTickets(q)).toThrowError(/whole number/);
  });
});

describe("calcTotal", () => {
  it("multiplies price by tickets", () => expect(calcTotal(500, 3)).toBe(1500));
  it("avoids floating point drift", () => expect(calcTotal(0.1, 3)).toBe(0.3));
});

describe("bookingRejection", () => {
  it("404 when the event is gone", () => expect(bookingRejection(null, 1).status).toBe(404));
  it("400 for past events", () => expect(bookingRejection({ date: past, availableSeats: 5 }, 1).code).toBe("EVENT_STARTED"));
  it("409 when seats are insufficient", () => {
    const err = bookingRejection({ date: future, availableSeats: 2 }, 3);
    expect([err.status, err.code]).toEqual([409, "INSUFFICIENT_SEATS"]);
  });
});

describe("cancellationRejection", () => {
  const booking = { user: "u1", status: "confirmed" };
  it("allows the owner before the event", () => expect(cancellationRejection(booking, { date: future }, "u1")).toBeNull());
  it("403 for another user", () => expect(cancellationRejection(booking, { date: future }, "u2")?.status).toBe(403));
  it("409 when already cancelled", () => {
    expect(cancellationRejection({ ...booking, status: "cancelled" }, { date: future }, "u1")?.code).toBe("ALREADY_CANCELLED");
  });
  it("400 after the event started", () => expect(cancellationRejection(booking, { date: past }, "u1")?.code).toBe("EVENT_STARTED"));
});
