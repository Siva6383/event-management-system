# Test report

Be accurate when you submit: fill in the right-hand column with the output from **your** machine.

| Suite | Command | Tests | Status when this repo was generated |
|---|---|---|---|
| Backend unit (business rules) | `npm --prefix backend run test:unit` | 19 | Run: all passed |
| Frontend (RTL) | `npm --prefix frontend test` | 15 | Run: all passed |
| Backend integration (auth, events, bookings, concurrency) | `npm --prefix backend test` | ~55 | **Written but not run** (no MongoDB replica set was available in the generation environment) |

After you start MongoDB as a replica set (README, step 6) run `npm test` from the root and paste the summary below. For coverage run `npm run test:coverage` (HTML report in `backend/coverage` and `frontend/coverage`).

## What the integration tests prove
- Registration, hashing, role escalation blocked, login, 401/403 handling
- Event CRUD, duplicate codes, seat arithmetic on update/add-seats, search, date and price filters, regex-safe search
- Booking: success, price snapshot, invalid quantities, insufficient seats, past events, unknown events
- **Concurrency:** 12 simultaneous bookings for 5 seats → exactly 5 succeed, seats end at 0
- Cancellation: seat restoration, non-owner, double cancel, after start, unknown booking

## Results (paste yours)
```
(paste `npm test` output here)
```
