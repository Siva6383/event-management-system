import { describe, expect, it } from "vitest";
import { formatPrice, isPast, soldPercent } from "../src/utils/format";

describe("format utils", () => {
  it("formats rupees in the Indian grouping", () => expect(formatPrice(1250000)).toBe("₹12,50,000"));
  it("shows Free for zero-price events", () => expect(formatPrice(0)).toBe("Free"));
  it("detects past dates", () => {
    expect(isPast(new Date(Date.now() - 1000).toISOString())).toBe(true);
    expect(isPast(new Date(Date.now() + 86_400_000).toISOString())).toBe(false);
  });
  it("computes sold percentage and guards divide-by-zero", () => {
    expect(soldPercent(200, 50)).toBe(75);
    expect(soldPercent(0, 0)).toBe(0);
  });
});
