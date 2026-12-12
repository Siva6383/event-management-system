import axios from "axios";
import { Booking, EventFilters, EventItem, Overview, User } from "../types";

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? "/api" });

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem("token");
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});
api.interceptors.response.use(undefined, (err) => {
  if (axios.isAxiosError(err) && err.response?.status === 401 && localStorage.getItem("token")) {
    window.dispatchEvent(new Event("auth:expired")); // AuthContext logs the user out
  }
  return Promise.reject(err);
});

export const errorMessage = (e: unknown) =>
  axios.isAxiosError(e) ? (e.response?.data?.error?.message ?? "Cannot reach the server. Is the API running?") : "Something went wrong";

const data = <T,>(p: Promise<{ data: { data: T } }>) => p.then((r) => r.data.data);
type AuthResult = { token: string; user: User };

export const authApi = {
  register: (b: { name: string; email: string; password: string }) => data<AuthResult>(api.post("/auth/register", b)),
  login: (b: { email: string; password: string }) => data<AuthResult>(api.post("/auth/login", b)),
};

export const eventsApi = {
  list: (f: EventFilters = {}, upcoming = true) => {
    const params: Record<string, string> = { upcoming: String(upcoming) };
    Object.entries(f).forEach(([k, v]) => v && (params[k] = v));
    return data<EventItem[]>(api.get("/events/search", { params }));
  },
  get: (id: string) => data<EventItem>(api.get(`/events/${id}`)),
  create: (b: Partial<EventItem>) => data<EventItem>(api.post("/events", b)),
  update: (id: string, b: Partial<EventItem>) => data<EventItem>(api.put(`/events/${id}`, b)),
  remove: (id: string) => data<{ deleted: boolean }>(api.delete(`/events/${id}`)),
  addSeats: (id: string, seats: number) => data<EventItem>(api.post(`/events/${id}/add-seats`, { seats })),
  book: (id: string, tickets: number) => data<Booking>(api.post(`/events/${id}/book`, { tickets })),
};

export const bookingsApi = {
  mine: () => data<Booking[]>(api.get("/bookings/me")),
  cancel: (id: string) => data<Booking>(api.post(`/bookings/${id}/cancel`)),
};
export const adminApi = { overview: () => data<Overview>(api.get("/admin/overview")) };
