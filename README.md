# Curtain Call — Event Ticket Booking System

A full-stack ticket booking platform: browse events, book and cancel tickets, and manage events from an admin box office. Built test-first with a transaction-safe booking engine.

## 1. Overview and key features
- Public event discovery: search by name/venue, filter by category, date range and price
- Register / log in (JWT, bcrypt), role-based access (`user`, `admin`)
- Book tickets with a live total; cancel any time before the event starts
- **No overselling:** seats are claimed with one atomic conditional update inside a MongoDB transaction
- Admin: overview with chart, create/edit/delete events, add seats, booking overview
- Design: "Box-Office Noir" — aubergine-black stage, ticket-paper cards with notched stubs and perforations, champagne-gold accents, Bodoni Moda display type

## 2. Tech stack
Frontend: React 18, TypeScript, Vite, Tailwind CSS 3, React Router, Axios, React Hook Form + Zod, Recharts, Lucide.
Backend: Node, Express, TypeScript, MongoDB + Mongoose, JWT, bcrypt, Zod, Helmet, CORS, express-rate-limit.
Tests: Vitest, Supertest, React Testing Library.

## 3. Architecture
`routes → controllers (parse + respond) → services (business logic) → models`. Pure rules (`utils/bookingRules.ts`) are separate from I/O so they unit-test without a database. One error handler turns every failure into `{ success:false, error:{ code, message } }`.

**Why seats can't go negative:** `bookTickets` runs `findOneAndUpdate({ _id, date > now, availableSeats >= tickets }, { $inc: { availableSeats: -tickets } })` inside `session.withTransaction`. MongoDB serialises writes to one document, so two requests can't both take the last seat, and the booking insert rolls back with the seat update if anything fails. Cancel flips `confirmed → cancelled` atomically, so seats are restored exactly once.

## 4. Folder structure
```
event-ticket-booking-system/
├── backend/   src/{config,controllers,services,models,routes,middleware,validators,types,utils,scripts,tests/{unit,integration}}
├── frontend/  src/{components/{common,layout,events,bookings,forms},pages,hooks,services,context,types,utils,routes,styles}, tests/
├── docs/      API_DOCUMENTATION.md, TEST_REPORT.md
├── prompts/   AI chat exports (you add these, see prompts/README.md)
└── screenshots/
```

## 5. Database schema
- **User:** name, email (unique), password (bcrypt hash, never returned), role, timestamps
- **Event:** eventCode (unique, uppercased), name, venue, category, description, date, ticketPrice, totalSeats, availableSeats, timestamps. Indexes: `eventCode` unique, `date`, `category+date`
- **Booking:** user → User, event → Event, tickets, totalPrice (price at booking time), bookedAt, status (`confirmed|cancelled`), cancelledAt. Indexes: `user+bookedAt`, `event+status`

## 6. API
See [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md).

---

# Setup on Windows + VS Code (beginner friendly)

## Step 1 — Install prerequisites
1. **Node.js LTS** (includes npm): https://nodejs.org → run the installer → check in a new terminal: `node -v` and `npm -v` (Node 20+).
2. **Git**: https://git-scm.com/download/win → installer defaults are fine → `git --version`.
3. **MongoDB Community Server**: https://www.mongodb.com/try/download/community → choose "Complete", tick **Install MongoDB as a Service** → also install MongoDB Shell (`mongosh`) from https://www.mongodb.com/try/download/shell.
4. **VS Code**: https://code.visualstudio.com

## Step 2 — Open the project
VS Code → File → Open Folder → select `event-ticket-booking-system`. Open a terminal with Ctrl + ` (backtick).

## Step 3 — Backend setup
```powershell
cd backend
npm install
copy .env.example .env
```
Open `backend\.env` and set:
- `MONGODB_URI=mongodb://127.0.0.1:27017/ticketing?replicaSet=rs0`
- `JWT_SECRET=` a long random value. Generate one with: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
- `ADMIN_EMAIL` and `ADMIN_PASSWORD` (8+ characters) for your admin account

## Step 4 — Frontend setup
```powershell
cd ..\frontend
npm install
copy .env.example .env
```
`VITE_API_URL=/api` works as-is: Vite proxies `/api` to the backend on port 5000.

## Step 5 — Run both apps
From the **root** folder:
```powershell
cd ..
npm install
npm run dev
```
Frontend: http://localhost:5173 · API: http://localhost:5000/api/health

## Step 6 — MongoDB replica set (required for transactions)
Transactions only work on a replica set. A single local node is enough.
1. Open **PowerShell as Administrator** and stop the service: `net stop MongoDB`
2. Edit `C:\Program Files\MongoDB\Server\<version>\bin\mongod.cfg` and add (keep the existing lines):
   ```yaml
   replication:
     replSetName: rs0
   ```
3. Start it: `net start MongoDB`
4. One-time initiate: `mongosh --eval "rs.initiate()"` → check `mongosh --eval "rs.status().ok"` prints `1`.

Alternatives: Docker (`docker run -d -p 27017:27017 --name mongo mongo:7 --replSet rs0` then `docker exec mongo mongosh --eval "rs.initiate()"`) or a free MongoDB Atlas cluster (already a replica set; put its URI in `MONGODB_URI`).

## Step 7 — Create the admin account (securely)
There is no public admin signup; `role` in the register request is ignored. Create the admin from the command line, using the values in `backend\.env`:
```powershell
cd backend
npm run seed            # admin only
npm run seed:demo       # admin + 7 sample upcoming events
```
Log in on the site with that email and password; an **Admin** link appears in the navigation.

## Step 8 — Tests
```powershell
npm --prefix backend run test:unit    # backend rules, no database needed
npm --prefix backend test             # backend unit + integration (needs the replica set)
npm --prefix frontend test            # frontend
npm test                              # everything (from the root)
npm run test:coverage                 # coverage reports
```
Integration tests use a separate database (`ticketing_test`) and refuse to run if the database name doesn't contain "test". To use another URI set `MONGODB_URI_TEST`. Details: [docs/TEST_REPORT.md](docs/TEST_REPORT.md).

## Step 9 — GitHub submission
```powershell
cd event-ticket-booking-system
git status                 # repo already initialised with history
git config user.name "Your Name"
git config user.email "you@example.com"
```
Create a **new empty** repository on github.com (no README), then:
```powershell
git remote add origin https://github.com/<you>/event-ticket-booking-system.git
git branch -M main
git push -u origin main
```
Verify on GitHub that `prompts/`, `screenshots/`, `docs/` and no `.env` files are present. **Git bundle** (if the assessment wants a file): `git bundle create event-ticket-booking-system.bundle --all` then `git bundle verify event-ticket-booking-system.bundle`.

## Screenshots
Run the app, capture Home, Events, Event details, My bookings, Login and the Admin pages into `screenshots/`, then link them here. (None are included yet because they must come from the running app.)

## My AI Usage
- **Tools:** Claude (Anthropic) generated the first version of this repository from the assessment brief and the nine reference designs.
- **Architecture:** AI proposed the controller/service split, the pure `bookingRules` module and the atomic-update-in-a-transaction booking design.
- **Tests:** AI wrote the tests before the implementation (auth → events → bookings). Backend unit and frontend tests were run in the generation environment; the integration tests need a MongoDB replica set and were **not** run there.
- **Debugging:** AI fixed TypeScript typing errors found by `tsc`.
- **What I personally reviewed:** <!-- EDIT: list what you actually read and changed, e.g. booking transaction, auth middleware, validators -->
- **What I learned:** <!-- EDIT: in your own words -->
- **Impact on speed and quality:** <!-- EDIT: your honest assessment -->

## Git workflow
Conventional commits (`chore`, `test`, `feat`, `docs`); tests are committed before the feature they cover; AI-assisted commits carry a `Co-authored-by` trailer. The commits were created from the finished tree in logical groups, so an early commit may not build on its own.

## Future improvements
Seat maps and per-seat selection, payments and e-ticket PDFs/QR codes, email confirmations, refresh tokens, waiting lists for sold-out events, pagination UI, end-to-end tests (Playwright), CI pipeline.


Completed