# EventBox — Event Ticket Booking System

EventBox is a full-stack **Event Ticket Booking System** built following **Test-Driven Development (TDD)** and **SOLID design principles** as part of the Incubyte TDD Kata assessment. It combines a **Python FastAPI + file-backed SQLite** REST API with a **React + TypeScript + Tailwind CSS** single-page application.

---

## Features

- **User Registration & JWT Authentication**: Register new attendee accounts, log in with email/password, persist sessions cleanly, and enforce Bearer JWT verification on all protected endpoints.
- **Light Mode / Dark Mode Theme Toggle**: Switch seamlessly between Light and Dark themes via the Sun/Moon toggle in the navbar and auth screen, persisted in `localStorage` with system preference fallback and zero flash on initial load.
- **Role-Based Access Control**: Distinguishes standard `user` accounts from `admin` accounts; public registration always assigns `user` role.
- **Upcoming Events Dashboard & Search**: Displays upcoming events chronologically and supports multi-criteria filtering by event name, venue, category, date range, and price range.
- **Ticket Booking with Atomic Seat Locking**: Interactive ticket quantity selector with live total calculation (`tickets × ticketPrice`), disabled controls for sold-out or started events, and transactional seat updates.
- **My Bookings & Cancellation**: Displays user booking history with locked booking-time total price, booking timestamp, status badges (`confirmed` / `cancelled`), and owner-only cancellation before event start time.
- **Admin Event & Capacity Studio**: Admin-only modal forms to create, update, delete events (with confirmation modal), and add seats.

---

## Technology Stack

- **Backend**: Python 3.13, FastAPI 0.115.6, SQLAlchemy 2.0.36, Pydantic 2.9.2, Pydantic Settings 2.15.0, `bcrypt` 5.0.0, `python-jose` 3.3.0, Uvicorn 0.30.6
- **Database**: File-backed SQLite (`backend/data/events.db`) with `PRAGMA foreign_keys=ON`, `WAL` journal mode, `busy_timeout=5000`, and SQL `CHECK` constraints
- **Frontend**: React 18.3.1, TypeScript 5.7.2, Vite 6.x, Tailwind CSS 4.x (`@tailwindcss/vite`), Lucide React
- **Testing**: `pytest` 8.4.2 + `httpx` 0.27.2 (backend); Vitest 2.1.9 + React Testing Library 16.1.0 + `jsdom` 25.0.1 (frontend)

---

## Application Architecture

The backend follows a clean layered architecture aligned with SOLID principles:

1. **API Layer (`backend/app/api/`)**: Thin FastAPI routers (`auth.py`, `events.py`, `bookings.py`) and dependency injection providers (`deps.py`) translating HTTP inputs/outputs.
2. **Schema Layer (`backend/app/schemas/`)**: Pydantic v2 schemas (`CamelModel`) validating payloads and serializing camelCase JSON responses while accepting both camelCase and snake_case inputs.
3. **Service Layer (`backend/app/services/`)**: Business logic (`AuthService`, `EventService`, `BookingService`) plus `PasswordHasher` and `TokenService` protocols (`security.py`) for dependency inversion.
4. **Repository Layer (`backend/app/repositories/`)**: Encapsulates SQLAlchemy queries and atomic conditional `UPDATE` transactions (`UserRepository`, `EventRepository`, `BookingRepository`).
5. **Model & Database Layer (`backend/app/models/`, `backend/app/database.py`)**: ORM models (`User`, `Event`, `Booking`) with UTC-normalized `UTCDateTime` columns and database-level constraints.
6. **Frontend SPA (`frontend/src/`)**: Typed REST client (`api/client.ts`), zero-flash `ThemeProvider` (`context/ThemeContext.tsx`) with `ThemeToggle`, and modular Light/Dark Tailwind-styled React components (`AuthScreen`, `Navbar`, `EventFilters`, `EventCard`, `BookingModal`, `AdminEventModal`, `AddSeatsModal`, `DeleteEventModal`, `MyBookingsView`).

---

## Project Folder Structure

```text
event/
├── backend/
│   ├── .env.example
│   ├── pytest.ini
│   ├── requirements.txt
│   ├── app/
│   │   ├── api/            # FastAPI routers & DI dependencies
│   │   ├── models/         # SQLAlchemy ORM models (User, Event, Booking)
│   │   ├── repositories/   # Persistence & atomic SQL transactions
│   │   ├── schemas/        # Pydantic v2 validation & response schemas
│   │   ├── services/       # Business rules & security protocols
│   │   ├── config.py       # Runtime settings via pydantic-settings
│   │   ├── database.py     # File-backed SQLite engine & PRAGMAs
│   │   ├── exceptions.py   # Domain exceptions mapped to HTTP status codes
│   │   ├── seed.py         # Idempotent demo accounts & sample events
│   │   └── main.py         # FastAPI app factory & lifespan initialization
│   └── tests/              # Pytest suite using isolated file-backed SQLite DBs
├── frontend/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── src/
│       ├── api/            # Typed fetch API client
│       ├── components/     # Reusable React + Tailwind components
│       ├── test/           # Vitest + React Testing Library suite
│       ├── utils/          # Currency, date/time, and category helpers
│       ├── App.tsx
│       ├── main.tsx
│       └── types.ts
├── prompts/                # Unedited Antigravity AI session transcript
├── screenshots/            # Verified live application screenshots
├── TEST_REPORT.md          # Complete backend & frontend test report
└── README.md
```

---

## Database Schema Overview

All tables are persisted in SQLite (`backend/data/events.db`) with `PRAGMA foreign_keys=ON`.

| Table | Key Columns & Constraints |
| --- | --- |
| `users` | `id` (PK), `name` (`VARCHAR(120)`), `email` (`VARCHAR(255)`, `UNIQUE`, indexed), `password_hash` (`VARCHAR(255)`), `role` (`'user'` / `'admin'`), `created_at` (`UTCDateTime`) |
| `events` | `id` (PK), `event_code` (`VARCHAR(64)`, `UNIQUE`, indexed), `name`, `venue`, `category`, `date_time` (`UTCDateTime`, indexed), `ticket_price` (`FLOAT`, `CHECK >= 0`), `seats_available` (`INTEGER`, `CHECK >= 0`), `created_at`, `updated_at` |
| `bookings` | `id` (PK), `user_id` (FK -> `users.id ON DELETE CASCADE`), `event_id` (FK -> `events.id ON DELETE CASCADE`), `tickets` (`INTEGER`, `CHECK >= 1`), `total_price` (`FLOAT`), `booked_at` (`UTCDateTime`), `status` (`CHECK IN ('confirmed', 'cancelled')`) |

---

## Authentication and Authorization Details

- **Password Hashing**: Uses `bcrypt` (`BcryptPasswordHasher`) with per-password random salts; plain passwords and `password_hash` are never returned in API responses.
- **JWT Tokens**: Uses HS256 JWT tokens (`JwtTokenService`) carrying `sub` (user ID), `role`, `iat`, and `exp`. Invalid, malformed, or expired tokens return `401 Unauthorized`.
- **Role Enforcement**:
  - `POST /api/auth/register` always creates `role="user"` regardless of any supplied `role` field.
  - Admin endpoints (`POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`, `POST /api/events/:id/add-seats`) require `require_admin` and return `403 Forbidden` for standard users.
  - Per the assessment specification (`Events (Protected)`), `GET /api/events` and `GET /api/events/search` require a valid Bearer JWT and return `401` if unauthenticated.
  - `POST /api/bookings/:id/cancel` verifies `booking.user_id == current_user.id` and returns `403 Forbidden` for any other user (including admins).

---

## Business Rules

1. **Unique Event Code**: Case-insensitive and whitespace-trimmed uniqueness on `eventCode`; creating or updating an event with another event's code returns `409 Conflict` (updating an event with its own existing code succeeds).
2. **Ticket Count Validation**: Must be a whole integer `>= 1` and `<= seatsAvailable`; invalid requests (`0`, negative, float, string, or exceeding capacity) are rejected without mutating `seatsAvailable`.
3. **No Past Events**: Events whose `dateTime <= now` cannot be booked (`400 Bad Request`).
4. **Booking Record & Price Locking**: Stores `userId`, `eventId`, `tickets`, `totalPrice` (`ticketPrice` at booking time × `tickets`), `bookedAt`, and `status` (`confirmed` / `cancelled`). Subsequent event price edits never alter existing bookings.
5. **Cancellation Rules**: Only the booking owner can cancel, only before `event.dateTime`, and a cancelled booking cannot be cancelled twice (`409 Conflict`). Cancelling atomically restores `tickets` to `event.seatsAvailable`.
6. **Concurrency Safety**: `BookingRepository.create_booking_atomic` executes a conditional SQL `UPDATE events SET seats_available = seats_available - :tickets WHERE id = :id AND seats_available >= :tickets` with SQLite WAL mode and `busy_timeout`, preventing overselling and negative seats under concurrent requests.

---

## API Documentation

### Endpoints Summary

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new attendee account |
| `POST` | `/api/auth/login` | Public | Log in and obtain a Bearer JWT |
| `GET` | `/api/auth/me` | Protected | Fetch authenticated user profile |
| `GET` | `/api/events` | Protected | List all upcoming events chronologically |
| `GET` | `/api/events/search` | Protected | Search by `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice` |
| `POST` | `/api/events` | Admin | Create a new event |
| `PUT` | `/api/events/:id` | Admin | Update event details |
| `DELETE` | `/api/events/:id` | Admin | Delete an event (cascades associated bookings) |
| `POST` | `/api/events/:id/add-seats` | Admin | Add seat capacity to an event |
| `POST` | `/api/events/:id/book` | Protected | Book tickets for an upcoming event |
| `GET` | `/api/bookings/me` | Protected | List logged-in user's bookings |
| `POST` | `/api/bookings/:id/cancel` | Owner | Cancel a confirmed booking before start time |

### Sample Requests

**Register (`POST /api/auth/register`)**
```json
{
  "name": "Alice Walker",
  "email": "alice@example.com",
  "password": "StrongPassword123!"
}
```

**Create Event (`POST /api/events`, Admin Bearer Token)**
```json
{
  "eventCode": "CONC-2026-09",
  "name": "Symphony Under the Stars",
  "venue": "Grand Amphitheatre",
  "category": "concert",
  "dateTime": "2026-12-28T19:30:00Z",
  "ticketPrice": 75.50,
  "seatsAvailable": 120
}
```

**Book Tickets (`POST /api/events/1/book`, Bearer Token)**
```json
{
  "tickets": 2
}
```

**Add Seats (`POST /api/events/1/add-seats`, Admin Bearer Token)**
```json
{
  "seats": 50
}
```

---

## Environment Variable Configuration

Sample templates are provided in [backend/.env.example](./backend/.env.example) and [frontend/.env.example](./frontend/.env.example). Never commit real `.env` files.

| Variable | Default | Purpose |
| --- | --- | --- |
| `EVENT_APP_DATABASE_URL` | `sqlite:///./data/events.db` | SQLAlchemy database connection URL |
| `EVENT_APP_JWT_SECRET` | `dev-only-change-me-in-production-secret-key` | Secret key used to sign/verify HS256 JWTs |
| `EVENT_APP_JWT_ALGORITHM` | `HS256` | JWT signing algorithm |
| `EVENT_APP_ACCESS_TOKEN_EXPIRE_MINUTES` | `120` | Access token lifetime in minutes |
| `EVENT_APP_CORS_ORIGINS` | `["http://localhost:5173","http://127.0.0.1:5173"]` | Allowed frontend origins |
| `EVENT_APP_SEED_DEMO_DATA` | `true` | Seed demo users and sample events on startup |
| `VITE_API_BASE_URL` | `""` (empty) | Optional backend origin override (Vite proxies `/api` locally) |

---

## Database Setup and Migration Instructions

- No external database server is required. On application startup, FastAPI's lifespan handler runs `Base.metadata.create_all(bind=engine)` to create `users`, `events`, and `bookings` tables in `backend/data/events.db`.
- When `EVENT_APP_SEED_DEMO_DATA=true`, `seed_initial_data` idempotently seeds sample upcoming events plus demo accounts (`alex@example.com` / `User123!` and `admin@example.com` / `Admin123!`).
- **Resetting the local database**: Stop the backend server and delete `backend/data/events.db*` (`events.db`, `events.db-wal`, `events.db-shm`); restarting Uvicorn recreates the schema and demo seed automatically.

---

## Setup & Running Instructions

### Prerequisites
- Python 3.11+ (verified on Python 3.13.1)
- Node.js 20+ and npm (verified on Node v25.1.0 / npm 11.6.2)

### 1. Backend Setup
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
- API root: `http://127.0.0.1:8000`
- OpenAPI docs: `http://127.0.0.1:8000/docs`

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
- Frontend SPA: `http://localhost:5173` (or `http://127.0.0.1:5173`)

---

## Running Tests & Test Reports

### Backend Tests
```bash
cd backend
pytest
```
- **Observed Result:** `34 passed in 71.40s` across `tests/test_auth.py`, `tests/test_events.py`, `tests/test_bookings.py`, and `tests/test_edge_cases.py` using real file-backed SQLite databases.

### Frontend Tests & Build
```bash
cd frontend
npm test
npm run build
```
- **Observed Result:** `16 passed in 25.64s` across `src/test/App.test.tsx` (11 tests) and `src/test/Theme.test.tsx` (5 tests); `tsc --noEmit` and `tsc -b && vite build` succeeded with zero TypeScript errors.

### Coverage Note
- Line-percentage coverage was not measured because `coverage` / `pytest-cov` is not installed in the Python environment. Full test breakdowns are recorded in [TEST_REPORT.md](./TEST_REPORT.md).

---

## Application Screenshots

### 1. Login Page
![Login Page](screenshots/01-login-page.png)

### 2. Registration Page
![Registration Page](screenshots/02-register-page.png)

### 3. Events Dashboard
![Events Dashboard](screenshots/03-events-dashboard.png)

### 4. Event Search and Filters
![Event Search and Filters](screenshots/04-event-search-filters.png)

### 5. Booking Flow
![Booking Flow](screenshots/05-booking-flow.png)

### 6. My Bookings Page
![My Bookings Page](screenshots/06-my-bookings.png)

### 7. Admin Dashboard
![Admin Dashboard](screenshots/07-admin-dashboard.png)

### 8. Admin Event Creation / Update Form
![Admin Event Form](screenshots/08-admin-event-form.png)

### 9. Dark Mode — Login Page
![Dark Mode Login Page](screenshots/09-dark-login-page.png)

### 10. Dark Mode — Events Dashboard
![Dark Mode Events Dashboard](screenshots/10-dark-events-dashboard.png)

### 11. Dark Mode — Booking Modal
![Dark Mode Booking Modal](screenshots/11-dark-booking-modal.png)

### 12. Dark Mode — My Bookings
![Dark Mode My Bookings](screenshots/12-dark-my-bookings.png)

### 13. Dark Mode — Admin Dashboard
![Dark Mode Admin Dashboard](screenshots/13-dark-admin-dashboard.png)

---

## My AI Usage

### AI Tools Used
- **Antigravity (Gemini)**: Used inside the IDE as an agentic coding assistant across architecture planning, TDD implementation, security/concurrency auditing, React + Tailwind UI development, and live browser verification.

### How AI Assisted
- **Planning & Architecture**: Helped structure the backend into clean SOLID layers (`models`, `repositories`, `services`, `api`) with protocol abstractions (`PasswordHasher`, `TokenService`).
- **TDD & Test Suite Expansion**: Drafted failing Red-phase `pytest` tests first for auth, event CRUD/search, booking invariants, expired JWTs, 8-thread concurrent booking stress tests, and SQL `CHECK` constraints before implementing Green fixes.
- **Debugging & Hardening**: Identified and fixed SQLite lock-upgrade contention by configuring `WAL` mode, `busy_timeout`, and closing open read transactions before atomic conditional `UPDATE`s.
- **Frontend & Verification**: Scaffolded the React + TypeScript + Tailwind CSS components, implemented Light/Dark theming, added Vitest component tests, and executed end-to-end headless browser checks capturing all 13 Light and Dark application screenshots.

### Manual Review, Modifications & Verification
- Reviewed all generated backend business rules, repository SQL queries, and frontend modals against the assessment specification.
- Manually directed UI changes (such as removing the Quick Demo Credentials quick-fill panel and barcode graphic from `AuthScreen.tsx`), replaced `window.confirm` with `DeleteEventModal`, and verified all backend (`34 passed`) and frontend (`16 passed`) tests plus live browser flows.

### What I Learned
- Even with an atomic `UPDATE ... WHERE seats_available >= tickets`, SQLite requires ending prior implicit read transactions and enabling `WAL` + `busy_timeout` to behave reliably under multi-threaded concurrent booking requests.
- Enforcing strict Red-Green-Refactor commits keeps requirements traceable and catches validation gaps early (e.g., `StrictInt` rejecting float ticket values and DB-level `CHECK` constraints backing up service validation).

### Limitations & Mistakes Encountered
- Initial test fixtures used `@eventhub.test`, which Pydantic's `email-validator` rejected as a reserved domain; fixed by switching test fixtures to RFC-reserved `@example.com` addresses.
- `pydantic` `import.meta.env` initially failed `tsc -b` until `src/vite-env.d.ts` was added, and async modal tests needed `waitFor` to avoid React `act(...)` warnings.
- Headless Selenium initially matched the `"My Bookings"` navbar button via substring `contains(., 'Book')` before tightening the selector to the event card `"Book"` button.
