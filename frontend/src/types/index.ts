export const CATEGORIES = ["Concert", "Theatre", "Festival", "Conference", "Sports", "Comedy", "Exhibition"] as const;
export type Category = (typeof CATEGORIES)[number];
export type Role = "user" | "admin";

export interface User { id: string; name: string; email: string; role: Role }

export interface EventItem {
  _id: string; eventCode: string; name: string; venue: string; category: Category; description: string;
  date: string; ticketPrice: number; totalSeats: number; availableSeats: number;
}

export interface Booking {
  _id: string; tickets: number; totalPrice: number; bookedAt: string; status: "confirmed" | "cancelled";
  event: Pick<EventItem, "_id" | "eventCode" | "name" | "venue" | "date" | "category"> | null;
  user?: { name: string; email: string };
}

export interface Overview {
  stats: { totalEvents: number; upcomingEvents: number; totalBookings: number; availableSeats: number; ticketsSold: number; revenue: number };
  recentBookings: Booking[];
  seatUsage: Pick<EventItem, "_id" | "name" | "eventCode" | "totalSeats" | "availableSeats">[];
}

export interface EventFilters { q?: string; category?: Category | ""; from?: string; to?: string; minPrice?: string; maxPrice?: string }
