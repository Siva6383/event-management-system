import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import EventCard from "../src/components/events/EventCard";
import { EventItem } from "../src/types";

const base: EventItem = {
  _id: "abc123", eventCode: "VS-001", name: "Velvet Strings Live", venue: "Royal Opera House", category: "Concert",
  description: "x", date: new Date(Date.now() + 5 * 86_400_000).toISOString(), ticketPrice: 2400, totalSeats: 100, availableSeats: 40,
};
const show = (e: EventItem) => render(<MemoryRouter><EventCard event={e} /></MemoryRouter>);

describe("EventCard", () => {
  it("shows the key facts and a Book Now link", () => {
    show(base);
    expect(screen.getByText("Velvet Strings Live")).toBeInTheDocument();
    expect(screen.getByText("VS-001")).toBeInTheDocument();
    expect(screen.getByText("₹2,400")).toBeInTheDocument();
    expect(screen.getByText(/seats left/)).toHaveTextContent("40");
    expect(screen.getByRole("link", { name: /book now/i })).toHaveAttribute("href", "/events/abc123");
  });
  it("replaces Book Now when sold out", () => {
    show({ ...base, availableSeats: 0 });
    expect(screen.queryByRole("link", { name: /book now/i })).not.toBeInTheDocument();
    expect(screen.getAllByText("Sold out").length).toBeGreaterThan(0);
  });
});
