# API documentation

Base URL: `http://localhost:5000/api`. Send JSON. Protected routes need `Authorization: Bearer <token>`.

**Success:** `{ "success": true, "data": ..., "meta"?: {...} }`
**Error:** `{ "success": false, "error": { "code": "STRING_CODE", "message": "Human readable", "details"?: [...] } }`

## Auth
| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| POST | `/auth/register` | `name, email, password` (8+ chars, letter + number). `role` is ignored | 201 `{ token, user }` | 400 `VALIDATION_ERROR`, 409 `EMAIL_TAKEN` |
| POST | `/auth/login` | `email, password` | 200 `{ token, user }` | 401 `INVALID_CREDENTIALS` (same message for unknown email and wrong password) |

Both are rate limited (30 requests / 15 min / IP) → 429 `RATE_LIMITED`.

## Events
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/events` and `/events/search` | public | Query: `q` (name or venue), `name`, `venue`, `category`, `from`, `to` (ISO dates), `minPrice`, `maxPrice`, `upcoming` (default `true`), `limit` (default 50). Sorted by date ascending. `meta.total` has the match count |
| GET | `/events/:id` | public | 404 `EVENT_NOT_FOUND` for unknown or malformed ids |
| POST | `/events` | admin | `eventCode, name, venue, category, description, date (future), ticketPrice, totalSeats`. 201. 409 `DUPLICATE_EVENT_CODE` |
| PUT | `/events/:id` | admin | Any subset of the create fields. Changing `totalSeats` keeps `availableSeats` consistent; 400 `SEATS_BELOW_BOOKED` if it would go below seats already sold |
| DELETE | `/events/:id` | admin | 409 `EVENT_HAS_BOOKINGS` if confirmed bookings exist |
| POST | `/events/:id/add-seats` | admin | `{ "seats": 20 }` adds to total and available |

Categories: `Concert, Theatre, Festival, Conference, Sports, Comedy, Exhibition`.

## Bookings
| Method | Path | Access | Notes |
|---|---|---|---|
| POST | `/events/:id/book` | user | `{ "tickets": 2 }` whole number ≥ 1. 201 booking. 400 `VALIDATION_ERROR` / `EVENT_STARTED`, 404 `EVENT_NOT_FOUND`, 409 `INSUFFICIENT_SEATS` |
| GET | `/bookings/me` | user | Own bookings, newest first, with event details (`event` is `null` if the event was removed) |
| POST | `/bookings/:id/cancel` | owner | Restores seats. 403 `FORBIDDEN` (not owner), 409 `ALREADY_CANCELLED`, 400 `EVENT_STARTED`, 404 `BOOKING_NOT_FOUND` |

## Admin
| Method | Path | Notes |
|---|---|---|
| GET | `/admin/overview` | `{ stats, recentBookings, seatUsage }` for the dashboard |

## Status codes used
200, 201, 400 validation/business rule, 401 not logged in, 403 wrong role/owner, 404 not found, 409 conflict (duplicates, seats, state), 429 rate limit, 500 unexpected (details never leaked).
