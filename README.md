# EventBox — Event Ticket Booking System

EventBox is a full-stack **Event Ticket Booking System** built with **Test-Driven Development (TDD)**, **SOLID architecture**, a **Python FastAPI + file-backed SQLite** REST API, and a **React + TypeScript + Tailwind CSS** single-page application.

---

## Key Features & Business Rules

- **JWT Authentication & Role-Based Access Control**
  - User registration (`POST /api/auth/register`) and login (`POST /api/auth/login`) with bcrypt password hashing and HS256 JWT tokens.
  - Public registration always creates standard `user` accounts (preventing self-escalation to `admin`).
  - All `/api/events` and `/api/bookings` endpoints require a valid Bearer JWT.
- **Event Management (Admin Only) & Discovery**
  - Create, update, delete events, and add seat capacity (`POST /api/events/:id/add-seats`).
  - **Unique Event Code**: Enforced case-insensitively at both the service and database levels (`409 Conflict` on duplicate code; updating an event with its own existing code succeeds).
  - **Upcoming Events**: `GET /api/events` returns only upcoming events sorted chronologically.
  - **Multi-Criteria Search**: `GET /api/events/search` filters by `name`, `venue`, `category`, `startDate` / `endDate`, and `minPrice` / `maxPrice`.
- **Transactional Ticket Booking & Cancellation**
  - **Whole-Number Ticket Validation**: Requires an integer `>= 1` and `<= seatsAvailable`; invalid requests never mutate seat counts.
  - **No Past Events**: Events whose `dateTime` has already passed cannot be booked.
  - **Price Locking**: Each booking persists `userId`, `eventId`, `tickets`, `totalPrice` (`ticketPrice` at booking time × `tickets`), `bookedAt`, and `status` (`confirmed` / `cancelled`).
  - **Atomic Seat Reservation & Restoration**: Uses conditional SQL `UPDATE` statements so concurrent bookings cannot oversell seats.
  - **Owner-Only Cancellation**: Only the booking owner (not other users or admins) can cancel a confirmed booking, and only before the event starts. Double-cancellation is rejected and seats are returned atomically.

---

## Architecture & SOLID Design

```text
event/
├── backend/
│   ├── app/
│   │   ├── api/            # FastAPI routers & DI dependencies (auth, events, bookings)
│   │   ├── models/         # SQLAlchemy ORM models (User, Event, Booking) + UTCDateTime
│   │   ├── repositories/   # Persistence & atomic SQL query abstractions
│   │   ├── schemas/        # Pydantic v2 camelCase/snake_case schemas & validation
│   │   ├── services/       # Business rules, PasswordHasher/TokenService protocols
│   │   ├── config.py       # Pydantic Settings (SQLite path, JWT, CORS)
│   │   ├── database.py     # File-backed SQLite engine & foreign-key enforcement
│   │   ├── exceptions.py   # Domain exception hierarchy mapped to HTTP codes
│   │   ├── seed.py         # Idempotent demo accounts & sample upcoming events
│   │   └── main.py         # FastAPI application factory & lifespan setup
│   └── tests/              # Pytest suite using isolated file-backed SQLite DBs
├── frontend/
│   └── src/
│       ├── api/            # Typed REST API client
│       ├── components/     # Modular React + Tailwind UI components
│       ├── test/           # Vitest + React Testing Library component tests
│       └── utils/          # Currency, date/time, and category helpers
├── docs/screenshots/       # Verified application screenshots
├── prompts/                # Unedited AI session transcripts
├── TEST_REPORT.md          # Detailed backend & frontend test suite report
└── README.md
```

---

## Local Setup & Running Instructions

### Prerequisites

- **Python** 3.11+ (tested on Python 3.13.1)
- **Node.js** 20+ and **npm** (tested on Node v25.1.0 / npm 11.6.2)

### 1. Start the Backend API (FastAPI + SQLite)

```bash
cd backend
python -m venv .venv

# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

- The API runs at `http://127.0.0.1:8000` (interactive Swagger docs at `http://127.0.0.1:8000/docs`).
- On first startup, a file-backed SQLite database is created at `backend/data/events.db` and seeded with sample upcoming events plus demo accounts:
  - **Attendee Demo:** `alex@example.com` / `User123!`
  - **Admin Demo:** `admin@example.com` / `Admin123!`

### 2. Start the Frontend SPA (React + Vite + Tailwind)

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

- The Vite dev server runs at `http://localhost:5173` and proxies `/api/*` requests directly to `http://127.0.0.1:8000`.

### 3. Run the Test Suites

**Backend tests (`pytest`):**

```bash
cd backend
pytest
```

**Frontend tests & production build (`vitest` + `tsc` + `vite build`):**

```bash
cd frontend
npm test
npm run build
```

See [TEST_REPORT.md](./TEST_REPORT.md) for the complete test execution breakdown (`37/37` passing).

---

## REST API Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new attendee account |
| `POST` | `/api/auth/login` | Public | Log in and receive a JWT access token |
| `GET` | `/api/auth/me` | Protected | Get currently authenticated user profile |
| `GET` | `/api/events` | Protected | List all upcoming events chronologically |
| `GET` | `/api/events/search` | Protected | Filter by `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice` |
| `POST` | `/api/events` | Admin | Create a new event (enforces unique `eventCode`) |
| `PUT` | `/api/events/:id` | Admin | Update event details |
| `DELETE` | `/api/events/:id` | Admin | Delete an event |
| `POST` | `/api/events/:id/add-seats` | Admin | Add seats (`{"seats": 50}`) to an event |
| `POST` | `/api/events/:id/book` | Protected | Book tickets (`{"tickets": 2}`) for an upcoming event |
| `GET` | `/api/bookings/me` | Protected | List bookings belonging to the logged-in user |
| `POST` | `/api/bookings/:id/cancel` | Owner | Cancel a confirmed booking before the event starts |

---

## Screenshots

### Authentication (Sign In / Register & Quick Demo Credentials)
![Auth Screen](docs/screenshots/01-auth-screen.png)

### Upcoming Events Dashboard & Multi-Criteria Search
![Upcoming Events Dashboard](docs/screenshots/02-events-dashboard.png)

### Ticket Booking Modal with Live Total Calculation
![Booking Modal](docs/screenshots/03-booking-modal.png)

### My Bookings View & Cancellation
![My Bookings View](docs/screenshots/04-my-bookings.png)

### Admin Dashboard (Event CRUD & Add Seats Controls)
![Admin Dashboard](docs/screenshots/05-admin-dashboard.png)

---

## My AI Usage

### AI Tools Used
- **Google Antigravity (Gemini)**: Used inside the IDE as an agentic pair-programmer across architecture design, TDD implementation, frontend UI engineering, and live browser verification.

### How I Used AI
1. **Architecture & Data Modeling**: Brainstormed the layered backend structure (`models` → `repositories` → `services` → `api`) to follow SOLID principles, including `PasswordHasher` / `TokenService` protocols and a `UTCDateTime` SQLAlchemy `TypeDecorator` so SQLite datetimes remain timezone-aware.
2. **Test-Driven Development (Red-Green-Refactor)**: Drafted failing `pytest` integration tests first for authentication, event CRUD/search, booking invariants, and cancellation rules before writing the implementation code, then refactored initialization into FastAPI's lifespan hook.
3. **Frontend Scaffolding & UI Polish**: Generated the React + TypeScript + Tailwind CSS v4 components (`AuthScreen`, `EventFilters`, `EventCard`, `BookingModal`, `AdminEventModal`, `AddSeatsModal`, `MyBookingsView`) along with Vitest + React Testing Library component tests.
4. **End-to-End Verification**: Automated browser checks and desktop screenshot capture against the live local backend and frontend servers.

### Reflection on AI Impact
Using an AI coding assistant significantly accelerated boilerplate creation (schemas, typed API clients, Tailwind layouts, and comprehensive negative/edge-case test suites) while allowing me to focus on critical business invariants—such as preventing race conditions with atomic SQL `UPDATE` statements, locking `totalPrice` at booking time, enforcing owner-only cancellation, and verifying each requirement through an explicit Red-Green-Refactor commit trail. Every AI-assisted change was reviewed, tested with real file-backed SQLite persistence, and verified live in the browser.
