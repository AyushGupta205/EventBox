# EventBox — Event Ticket Booking System

EventBox is a full-stack **Event Ticket Booking System** built using **Test-Driven Development (TDD)** and **SOLID design principles** for the Incubyte TDD Kata assessment. It pairs a **Python FastAPI + SQLAlchemy** REST API with a **React + TypeScript + Tailwind CSS** single-page application, using **PostgreSQL on Render** in production and **file-backed SQLite** for local development and automated tests.

- **Production Frontend (Vercel)**: `https://event-box-five.vercel.app`
- **Production Backend API (Render)**: `https://eventbox-api.onrender.com`
- **Production Swagger Docs**: `https://eventbox-api.onrender.com/docs`
- **Local Swagger Docs**: `http://127.0.0.1:8000/docs`

---

## Quick Links

- **Live EventBox Application:** [https://event-box-five.vercel.app](https://event-box-five.vercel.app)
- **Backend API:** [https://eventbox-api.onrender.com](https://eventbox-api.onrender.com)
- **Swagger API Documentation:** [https://eventbox-api.onrender.com/docs](https://eventbox-api.onrender.com/docs)
- **Backend Health Check:** [https://eventbox-api.onrender.com/api/health](https://eventbox-api.onrender.com/api/health)
- **GitHub Repository:** [https://github.com/AyushGupta205/EventBox](https://github.com/AyushGupta205/EventBox)

---

## Key Features

- **User Registration & JWT Authentication**: Register attendee accounts, sign in with email and password, persist sessions in `localStorage` (`eventbox_jwt_token`), validate active sessions via `GET /api/auth/me`, and enforce Bearer JWT verification on protected endpoints.
- **Role-Based Access Control (RBAC)**: Separates standard `user` accounts from `admin` accounts; public registration always assigns `role="user"`, while event creation, editing, deletion, and seat additions require `role="admin"`.
- **Upcoming Events Dashboard & Multi-Criteria Search**: Lists upcoming events chronologically and filters by event name, venue, category (`concert`, `conference`, `sports`, `theatre`, `workshop`, `comedy`), date range (`startDate`–`endDate`), and price range (`minPrice`–`maxPrice`) with removable active filter chips.
- **Atomic Ticket Booking & Price Locking**: Validates whole-number ticket quantities (`>= 1` and `<= seatsAvailable`), computes live totals (`tickets × ticketPrice`), disables booking for sold-out or started events, and reserves seats via an atomic conditional SQL `UPDATE` while locking `totalPrice` at booking time.
- **My Bookings & Owner-Only Cancellation**: Displays booking history with locked `totalPrice`, booking timestamp, and status badges (`confirmed` / `cancelled`), allowing only the booking owner to cancel before the event starts and atomically restoring cancelled seats.
- **Admin Event & Capacity Studio**: Provides admin-only modals (`AdminEventModal`, `AddSeatsModal`, `DeleteEventModal`) plus a Card/Table view toggle (`AdminEventsTable`) to create, update, delete events, and add seat capacity.
- **Light Mode & Dark Mode Theme System**: Includes an inline head script in `frontend/index.html` for zero-flash initialization, a `Sun`/`Moon` toggle (`ThemeToggle`), `localStorage` persistence (`eventbox_theme`), and `prefers-color-scheme` fallback with live system listener support.

---

## Application Screenshots

### Light Mode

1. **Login Page**
   ![EventBox Light Mode login page with brand overview and sign-in form](screenshots/01-login-page.png)

2. **Registration Page**
   ![EventBox Light Mode account registration form](screenshots/02-register-page.png)

3. **Events Dashboard**
   ![EventBox Light Mode upcoming events dashboard showing event cards and seat counts](screenshots/03-events-dashboard.png)

4. **Event Search and Filters**
   ![EventBox Light Mode event search bar and multi-criteria filter panel](screenshots/04-event-search-filters.png)

5. **Booking Flow**
   ![EventBox Light Mode ticket booking modal with stepper controls and live total price](screenshots/05-booking-flow.png)

6. **My Bookings**
   ![EventBox Light Mode My Bookings view showing confirmed and cancelled reservations](screenshots/06-my-bookings.png)

7. **Admin Dashboard**
   ![EventBox Light Mode admin dashboard with event management controls](screenshots/07-admin-dashboard.png)

8. **Admin Event Creation/Update**
   ![EventBox Light Mode admin modal form for creating or updating an event](screenshots/08-admin-event-form.png)

### Dark Mode

9. **Login Page**
   ![EventBox Dark Mode login page](screenshots/09-dark-login-page.png)

10. **Events Dashboard**
    ![EventBox Dark Mode upcoming events dashboard](screenshots/10-dark-events-dashboard.png)

11. **Booking Modal**
    ![EventBox Dark Mode ticket booking modal](screenshots/11-dark-booking-modal.png)

12. **My Bookings**
    ![EventBox Dark Mode My Bookings page](screenshots/12-dark-my-bookings.png)

13. **Admin Dashboard**
    ![EventBox Dark Mode admin dashboard](screenshots/13-dark-admin-dashboard.png)

---

## Technology Stack

| Layer | Technologies & Versions |
| --- | --- |
| **Backend API** | Python 3.13, FastAPI `0.115.6`, Uvicorn `0.30.6`, Pydantic `2.9.2`, Pydantic Settings `2.15.0`, `email-validator` `2.3.0` |
| **Security** | `bcrypt` `5.0.0`, `python-jose` `3.3.0` (HS256 JWT) |
| **Database** | SQLAlchemy `2.0.36`, `psycopg2-binary` `2.9.10`; **PostgreSQL on Render** in production (`pool_pre_ping=True`, `postgres://` -> `postgresql://` normalization) and **SQLite** locally (`backend/data/events.db`) and in `pytest` (`PRAGMA foreign_keys=ON`, `WAL` journal mode, `busy_timeout=5000`), with SQL `CHECK` constraints |
| **Frontend** | React `18.3.1`, TypeScript `5.7.2`, Vite `6.x` (`vite` `^6.0.5`), Tailwind CSS `4.0.0` (`@tailwindcss/vite`), Lucide React `^0.468.0` |
| **Deployment** | **Render** (FastAPI web service + managed PostgreSQL database), **Vercel** (React + Vite SPA) |
| **Testing** | `pytest` `8.4.2`, `httpx` `0.27.2` (backend); Vitest `2.1.x`, React Testing Library `16.1.0`, `@testing-library/jest-dom` `6.6.3`, `@testing-library/user-event` `14.5.2`, `jsdom` `25.0.1` (frontend) |

---

## Architecture and Project Structure

### Backend Layered Architecture (SOLID)

1. **API Layer (`backend/app/api/`)**: Thin FastAPI routers (`auth.py`, `events.py`, `bookings.py`) and dependency injection providers (`deps.py` for DB sessions, `get_current_user`, `require_admin`, and services).
2. **Schema Layer (`backend/app/schemas/`)**: Pydantic v2 models inheriting from `CamelModel`, which serializes JSON responses in `camelCase` (`eventCode`, `ticketPrice`, `seatsAvailable`, `totalPrice`, `bookedAt`) while accepting both `camelCase` and `snake_case` inputs.
3. **Service Layer (`backend/app/services/`)**: Domain rules in `AuthService`, `EventService`, and `BookingService`, decoupled from hashing and JWT libraries through `PasswordHasher` and `TokenService` `Protocol` abstractions (`security.py`).
4. **Repository Layer (`backend/app/repositories/`)**: Persistence queries and atomic conditional SQL `UPDATE` transactions (`UserRepository`, `EventRepository`, `BookingRepository`).
5. **Model, Config & App Factory (`backend/app/models/`, `database.py`, `config.py`, `exceptions.py`, `seed.py`, `main.py`)**: ORM entities, UTC-normalized `UTCDateTime` column type, `DomainError` HTTP mapping, and FastAPI lifespan schema initialization/seeding.

### Frontend Architecture

- **Typed API Client (`frontend/src/api/client.ts`)**: `fetch` wrapper with `ApiError`, Bearer token injection, `204 No Content` handling, and structured FastAPI `detail` error parsing.
- **Theme Management (`frontend/src/context/ThemeContext.tsx`)**: Manages `light`/`dark` state, `eventbox_theme` `localStorage` persistence, and `document.documentElement` `.dark` / `data-theme` updates.
- **UI Components (`frontend/src/components/`)**: Modular views and dialogs with Escape-key dismissal (`useEscapeKey.ts`) and shared currency/date/category helpers (`utils/format.ts`).

### Repository Tree

```text
event/
├── .gitignore
├── FINAL_SUBMISSION_CHECKLIST.md
├── README.md
├── TEST_REPORT.md
├── render.yaml                        # Render web service blueprint configuration
├── backend/
│   ├── .env.example
│   ├── .python-version
│   ├── pytest.ini
│   ├── requirements.txt
│   ├── app/
│   │   ├── __init__.py
│   │   ├── config.py                  # Pydantic Settings (EVENT_APP_* env vars & prod validation)
│   │   ├── database.py                # SQLAlchemy engine (PostgreSQL prod / SQLite local & test)
│   │   ├── exceptions.py              # DomainError subclasses mapped to HTTP codes
│   │   ├── main.py                    # FastAPI app factory & lifespan DB init/seed
│   │   ├── seed.py                    # Idempotent demo accounts & sample events
│   │   ├── api/
│   │   │   ├── auth.py
│   │   │   ├── bookings.py
│   │   │   ├── deps.py
│   │   │   └── events.py
│   │   ├── models/
│   │   │   ├── booking.py
│   │   │   ├── event.py
│   │   │   └── user.py
│   │   ├── repositories/
│   │   │   ├── booking_repository.py
│   │   │   ├── event_repository.py
│   │   │   └── user_repository.py
│   │   ├── schemas/
│   │   │   ├── auth.py
│   │   │   ├── booking.py
│   │   │   └── event.py
│   │   └── services/
│   │       ├── auth_service.py
│   │       ├── booking_service.py
│   │       ├── event_service.py
│   │       └── security.py
│   └── tests/
│       ├── conftest.py                # Isolated per-test file-backed SQLite fixtures
│       ├── test_auth.py
│       ├── test_bookings.py
│       ├── test_deployment_config.py  # Prod security, PostgreSQL URL & SQLite config tests
│       ├── test_edge_cases.py
│       └── test_events.py
├── frontend/
│   ├── .env.example
│   ├── index.html                     # Zero-flash theme bootstrap script
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   ├── vercel.json
│   ├── vite.config.ts
│   └── src/
│       ├── App.tsx
│       ├── index.css
│       ├── main.tsx
│       ├── types.ts
│       ├── vite-env.d.ts
│       ├── api/client.ts
│       ├── components/
│       │   ├── AddSeatsModal.tsx
│       │   ├── AdminEventModal.tsx
│       │   ├── AdminEventsTable.tsx
│       │   ├── AuthScreen.tsx
│       │   ├── BookingModal.tsx
│       │   ├── DeleteEventModal.tsx
│       │   ├── EventCard.tsx
│       │   ├── EventFilters.tsx
│       │   ├── MyBookingsView.tsx
│       │   ├── Navbar.tsx
│       │   └── ThemeToggle.tsx
│       ├── context/ThemeContext.tsx
│       ├── hooks/useEscapeKey.ts
│       ├── test/
│       │   ├── App.test.tsx
│       │   ├── Theme.test.tsx
│       │   ├── client.test.ts
│       │   └── setup.ts
│       └── utils/format.ts
├── prompts/
│   ├── TRANSCRIPT_MANIFEST.md
│   ├── antigravity-session-transcript.jsonl
│   ├── session-4b7cacea-main-full.jsonl
│   ├── session-7499d282-github-verifier-subagent-full.jsonl
│   ├── session-9a0bf262-packaging-and-audit-full.jsonl
│   └── session-ada082e7-browser-subagent-full.jsonl
└── screenshots/                       # 13 Light & Dark Mode PNG screenshots
```

---

## Database Schema & Environments

EventBox uses SQLAlchemy ORM (`Base.metadata.create_all(bind=engine)` on startup; no external Alembic setup required) with environment-specific database backends:

- **Production (PostgreSQL on Render)**: Configured via `EVENT_APP_DATABASE_URL` using the `psycopg2` driver (`psycopg2-binary==2.9.10`). `normalize_database_url` in `backend/app/database.py` automatically normalizes legacy `postgres://` connection URLs to `postgresql://` for SQLAlchemy 2.x compatibility, and `pool_pre_ping=True` validates pooled connections before use.
- **Local Development & Automated Tests (SQLite)**: Defaults to file-backed SQLite at `backend/data/events.db` locally (and isolated per-test `tmp_path` SQLite files in `pytest`). SQLite connections configure `PRAGMA foreign_keys=ON`, `PRAGMA busy_timeout=5000`, and `PRAGMA journal_mode=WAL`.

| Table | Columns, Types & Constraints |
| --- | --- |
| `users` | `id` (`INTEGER`, PK, indexed), `name` (`VARCHAR(120)`, not null), `email` (`VARCHAR(255)`, `UNIQUE`, indexed, not null), `password_hash` (`VARCHAR(255)`, not null), `role` (`VARCHAR(20)`, default `'user'`, not null), `created_at` (`DateTime(timezone=True)`, not null) |
| `events` | `id` (`INTEGER`, PK, indexed), `event_code` (`VARCHAR(64)`, `UNIQUE`, indexed, not null), `name` (`VARCHAR(200)`, not null), `venue` (`VARCHAR(200)`, not null), `category` (`VARCHAR(64)`, indexed, not null), `date_time` (`UTCDateTime`, indexed, not null), `ticket_price` (`FLOAT`, `CHECK (ticket_price >= 0)`, not null), `seats_available` (`INTEGER`, `CHECK (seats_available >= 0)`, not null), `created_at` (`UTCDateTime`, not null), `updated_at` (`UTCDateTime`, not null) |
| `bookings` | `id` (`INTEGER`, PK, indexed), `user_id` (`INTEGER`, `FK -> users.id ON DELETE CASCADE`, indexed, not null), `event_id` (`INTEGER`, `FK -> events.id ON DELETE CASCADE`, indexed, not null), `tickets` (`INTEGER`, `CHECK (tickets >= 1)`, not null), `total_price` (`FLOAT`, not null), `booked_at` (`UTCDateTime`, not null), `status` (`VARCHAR(20)`, `CHECK (status IN ('confirmed', 'cancelled'))`, default `'confirmed'`, not null) |

When `EVENT_APP_SEED_DEMO_DATA=true` (local development), `seed_initial_data` idempotently seeds two demo accounts and 6 sample upcoming events when the `events` table is empty. In production (`EVENT_APP_ENVIRONMENT=production`), `EVENT_APP_SEED_DEMO_DATA` must be `false`; instead, `ensure_admin_from_env` idempotently creates the initial admin user from `EVENT_APP_ADMIN_EMAIL` and `EVENT_APP_ADMIN_PASSWORD` without overwriting an existing admin's rotated password. To reset the local SQLite database, stop Uvicorn and delete `backend/data/events.db*` (`events.db`, `events.db-wal`, `events.db-shm`).

---

## Authentication and Authorization

- **Password Hashing**: `BcryptPasswordHasher` hashes passwords with per-password random salts (`bcrypt.gensalt()`); `password_hash` is never exposed in `UserResponse`.
- **JWT Tokens**: `JwtTokenService` signs HS256 JWTs containing `sub` (user ID), `role`, `iat`, and `exp` (default `120` minutes). Missing, malformed, non-Bearer, unknown-user, or expired tokens raise `UnauthorizedError` (`401`).
- **Role & Ownership Enforcement**:
  - `POST /api/auth/register` hardcodes `role="user"` and rejects duplicate emails case-insensitively (`409 Conflict`).
  - `GET /api/events`, `GET /api/events/search`, `POST /api/events/:id/book`, `GET /api/bookings/me`, and `GET /api/auth/me` require an authenticated user (`get_current_user`).
  - `POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`, and `POST /api/events/:id/add-seats` require `require_admin` (`403 Forbidden` for standard users).
  - `POST /api/bookings/:id/cancel` verifies `booking.user_id == current_user.id` and returns `403 Forbidden` for any other user, including admins.

---

## Business Rules and Validation

1. **Unique Event Code**: `EventRepository.get_by_code` compares trimmed, lowercased `event_code`; creating an event with an existing code or updating an event to another event's code returns `409 Conflict`, while updating an event with its own existing code succeeds.
2. **Event Field Normalization**: `EventBase` strips whitespace from `eventCode`, `name`, `venue`, and `category` (rejecting blank strings), lowercases `category`, normalizes `dateTime` to UTC, rounds `ticketPrice` (`>= 0`) to 2 decimal places, and enforces `StrictInt` (`>= 0`) on `seatsAvailable`.
3. **Search Filtering**: Only upcoming events (`date_time > now`) are listed or returned by search; inverted `startDate > endDate` or `minPrice > maxPrice` ranges return `400 Bad Request`.
4. **Ticket Quantity Validation**: `BookTicketsRequest` (`StrictInt >= 1`) and `BookingService.book_tickets` (explicitly rejecting `bool`, non-int, `< 1`, or `> seatsAvailable`) reject invalid quantities without modifying `seatsAvailable`. `AddSeatsRequest` similarly enforces `StrictInt >= 1`.
5. **Past & Sold-Out Event Restrictions**: Events with `date_time <= now` cannot be booked (`400 Bad Request`), and `EventCard` disables booking controls when `seatsAvailable <= 0` or `isEventStarted(event.dateTime)` is true.
6. **Atomic Seat Reservation & Price Locking**: `BookingRepository.create_booking_atomic` ends any prior implicit read transaction (`rollback()`), executes `UPDATE events SET seats_available = seats_available - :tickets WHERE id = :event_id AND seats_available >= :tickets`, and inserts the `Booking` with `total_price = round(float(event.ticket_price) * tickets, 2)` in one committed transaction. Later event price edits do not mutate existing booking totals.
7. **Cancellation Rules**: Only the booking owner can cancel, only when `status == "confirmed"` (double cancellation returns `409 Conflict`), and only before `event.date_time` (`400 Bad Request` once started). `BookingRepository.cancel_booking_atomic` atomically updates `status="cancelled"` where `status="confirmed"` and restores `tickets` to `event.seats_available`.

---

## API Documentation

Interactive Swagger UI is available at:

- **Production Swagger UI (Render)**: `https://eventbox-api.onrender.com/docs`
- **Local Swagger UI**: `http://127.0.0.1:8000/docs` (when the local backend server is running)

Domain errors return JSON in the form `{"detail": "<message>"}`.

| Method | Endpoint | Access | Success Status | Description |
| --- | --- | --- | --- | --- |
| `GET` | `/api/health` | Public | `200` | Service health check (`{"status": "ok"}`) |
| `POST` | `/api/auth/register` | Public | `201` | Register a standard `user` account and return JWT |
| `POST` | `/api/auth/login` | Public | `200` | Authenticate user credentials and return JWT |
| `GET` | `/api/auth/me` | Protected | `200` | Return authenticated user profile |
| `GET` | `/api/events` | Protected | `200` | List upcoming events ordered chronologically |
| `GET` | `/api/events/search` | Protected | `200` | Filter upcoming events by `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice` |
| `POST` | `/api/events` | Admin | `201` | Create a new event |
| `PUT` | `/api/events/{event_id}` | Admin | `200` | Update an existing event |
| `DELETE` | `/api/events/{event_id}` | Admin | `204` | Delete an event (cascades to its bookings) |
| `POST` | `/api/events/{event_id}/add-seats` | Admin | `200` | Add seat capacity (`seats >= 1`) |
| `POST` | `/api/events/{event_id}/book` | Protected | `201` | Book tickets (`tickets >= 1`) and lock `totalPrice` |
| `GET` | `/api/bookings/me` | Protected | `200` | List authenticated user's bookings (newest first) |
| `POST` | `/api/bookings/{booking_id}/cancel` | Owner | `200` | Cancel a confirmed booking before start time and restore seats |

---

## Sample API Requests

### 1. Register (`POST /api/auth/register`)

```json
{
  "name": "Alice Walker",
  "email": "alice@example.com",
  "password": "StrongPassword123!"
}
```

### 2. Login (`POST /api/auth/login`)

> **Note (Local Development Example Credentials Only):** The credentials below are seeded only for local development when `EVENT_APP_SEED_DEMO_DATA=true`. They are **not production credentials** and do not work on the deployed production application.

```json
{
  "email": "alex@example.com",
  "password": "User123!"
}
```

### 3. Create Event (`POST /api/events` — Admin Bearer Token)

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

### 4. Search Events (`GET /api/events/search` — Bearer Token)

```text
GET /api/events/search?category=concert&minPrice=20&maxPrice=100
```

### 5. Book Tickets (`POST /api/events/1/book` — Bearer Token)

```json
{
  "tickets": 2
}
```

### 6. Add Seats (`POST /api/events/1/add-seats` — Admin Bearer Token)

```json
{
  "seats": 50
}
```

---

## Environment Variables

Placeholder templates are provided in [backend/.env.example](./backend/.env.example) and [frontend/.env.example](./frontend/.env.example). Real `.env` files are excluded by `.gitignore` and must never be committed.

| Variable | Default / Example | Purpose |
| --- | --- | --- |
| `EVENT_APP_ENVIRONMENT` | `development` (local) / `production` (Render) | Runtime mode (`development`, `test`, or `production`); enables strict startup security checks in `production` |
| `EVENT_APP_DATABASE_URL` | Local: `sqlite:///./data/events.db` (defaults to `backend/data/events.db`); Prod: Render PostgreSQL URL (`postgresql://...`) | SQLAlchemy database connection URL (`postgres://` URLs are normalized to `postgresql://`) |
| `EVENT_APP_JWT_SECRET` | Dev fallback in local dev; 32+ char random secret in production | HS256 JWT signing secret (must be strong and non-default when `EVENT_APP_ENVIRONMENT=production`) |
| `EVENT_APP_JWT_ALGORITHM` | `HS256` | JWT signing algorithm |
| `EVENT_APP_ACCESS_TOKEN_EXPIRE_MINUTES` | `120` | Access token expiration in minutes |
| `EVENT_APP_CORS_ORIGINS` | Local: `["http://localhost:5173","http://127.0.0.1:5173"]`; Prod: `["https://event-box-five.vercel.app"]` | JSON array of allowed frontend origins |
| `EVENT_APP_CORS_ORIGIN_REGEX` | `""` (empty) or optional regex (e.g., Vercel previews) | Optional regex for matching additional CORS origins |
| `EVENT_APP_SEED_DEMO_DATA` | `true` (local) / `false` (production) | Enables idempotent startup seeding of demo accounts and sample events; must be `false` in `production` |
| `EVENT_APP_ADMIN_EMAIL` | Unset locally / set in Render production | Email for idempotent admin bootstrap when `EVENT_APP_ENVIRONMENT=production` |
| `EVENT_APP_ADMIN_PASSWORD` | Unset locally / set in Render production (8+ chars) | Initial admin password for production bootstrap (must be set with `EVENT_APP_ADMIN_EMAIL`) |
| `EVENT_APP_ADMIN_NAME` | `EventBox Admin` | Display name for the bootstrapped admin account |
| `VITE_API_BASE_URL` | `""` (local) / `https://eventbox-api.onrender.com` (Vercel) | Frontend API base URL; leave empty in local Vite dev to use the `/api` proxy |

---

## Installation and Setup Instructions

### Prerequisites

- **Python**: `3.11+` (verified on Python `3.13.1`)
- **Node.js & npm**: Node.js `20+` (verified with `npm`)

### Backend Setup

```bash
cd backend
python -m venv .venv

# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

pip install -r requirements.txt
```

*(Optional)* Copy `backend/.env.example` to `backend/.env` and customize `EVENT_APP_JWT_SECRET` if needed.

### Frontend Setup

```bash
cd frontend
npm install
```

*(Optional)* Copy `frontend/.env.example` to `frontend/.env` if targeting a non-default backend URL.

---

## Running Backend and Frontend

### Start the Backend Server

```bash
cd backend
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

- API base URL: `http://127.0.0.1:8000`
- Health check: `http://127.0.0.1:8000/api/health`
- Swagger UI: `http://127.0.0.1:8000/docs`

### Start the Frontend Dev Server

```bash
cd frontend
npm run dev
```

- Frontend SPA: `http://localhost:5173` (Vite proxies `/api/*` requests to `http://127.0.0.1:8000` per [frontend/vite.config.ts](./frontend/vite.config.ts)).

### Build Frontend for Production

```bash
cd frontend
npm run build
```

---

## Deployment Architecture (Render & Vercel)

| Component | Platform / Service | URL / Target |
| --- | --- | --- |
| **Production Frontend** | Vercel (React + Vite SPA) | `https://event-box-five.vercel.app` |
| **Production Backend** | Render (Python FastAPI web service) | `https://eventbox-api.onrender.com` |
| **Production Swagger UI** | Render FastAPI `/docs` | `https://eventbox-api.onrender.com/docs` |
| **Production Database** | PostgreSQL on Render | Managed Render PostgreSQL (`psycopg2-binary`) |

### Backend Deployment on Render

1. Create a **PostgreSQL** database on Render and note its internal/external connection URL (`postgresql://...` or `postgres://...`).
2. Create a Render **Web Service** targeting `main` with root directory `backend` (see [render.yaml](./render.yaml) for the service layout; note that `render.yaml` retains the starter SQLite disk configuration as a fallback blueprint, while the production Render environment overrides `EVENT_APP_DATABASE_URL` with PostgreSQL):
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT --workers 1`
   - **Health Check Path**: `/api/health`
3. Configure production environment variables in the Render dashboard (never commit real values):
   - `EVENT_APP_ENVIRONMENT=production`
   - `EVENT_APP_DATABASE_URL=<your-render-postgresql-url>` (overrides any SQLite fallback)
   - `EVENT_APP_JWT_SECRET=<strong-random-32+-char-secret>`
   - `EVENT_APP_SEED_DEMO_DATA=false`
   - `EVENT_APP_CORS_ORIGINS=["https://event-box-five.vercel.app"]`
   - `EVENT_APP_CORS_ORIGIN_REGEX=` (leave empty unless allowing preview origins explicitly)
   - `EVENT_APP_ADMIN_EMAIL=<admin-email>` and `EVENT_APP_ADMIN_PASSWORD=<strong-password>`

### Frontend Deployment on Vercel

1. Import the repository into **Vercel** with root directory `frontend`.
2. Build settings:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Set the Vercel environment variable:
   - `VITE_API_BASE_URL=https://eventbox-api.onrender.com` (without a trailing slash).

---

## Running Backend and Frontend Tests

### Backend Tests (`pytest`)

```bash
cd backend
pytest
```

Each test runs against a fresh, isolated file-backed SQLite database (`tmp_path / "test_events.db"`) with `WAL` mode, foreign keys, and `CHECK` constraints enabled.

### Frontend Tests & TypeScript Check (`vitest` & `tsc`)

```bash
cd frontend
npm test
npx tsc --noEmit
```

---

## Test Results and Coverage Notes

### Verified Automated Test & Build Results

| Check | Command | Result | Scope Covered |
| --- | --- | --- | --- |
| Backend integration & unit suite | `cd backend && pytest` | **45 passed** (`0` failed, `0` skipped, `35.24s` on `2026-12-12`; `101` `python-jose` `utcnow()` deprecation warnings) | `test_auth.py` (9), `test_events.py` (9), `test_bookings.py` (9), `test_deployment_config.py` (11), `test_edge_cases.py` (7) |
| Frontend component, client & theme suite | `cd frontend && npm test` | **17 passed** (`0` failed, `0` skipped, `4.72s` on `2026-12-12`) | `src/test/App.test.tsx` (11), `src/test/Theme.test.tsx` (5), `src/test/client.test.ts` (1) |
| TypeScript type check | `cd frontend && npx tsc --noEmit` | **Passed** (`exit code 0`, zero errors) | All `frontend/src` TypeScript sources |
| Production bundle | `cd frontend && npm run build` | **Passed** (`1592` modules transformed in `2.90s`) | `tsc -b && vite build` output in `frontend/dist/` |

*(Note: [TEST_REPORT.md](./TEST_REPORT.md) and [FINAL_SUBMISSION_CHECKLIST.md](./FINAL_SUBMISSION_CHECKLIST.md) report these same `62` verified tests (`45` backend + `17` frontend) and also distinguish the earlier `2026-12-11` `50`-test baseline (`34` backend + `16` frontend) prior to adding deployment configuration and frontend API client tests.)*

### Key Edge Cases Verified

- **Authentication & Security**: Case-insensitive duplicate email rejection, forced `role="user"` on registration, `401` on missing/invalid/expired JWTs, and `403` for non-admin event mutations or non-owner booking cancellations (including admins).
- **Concurrency & Constraints**: 8-thread concurrent booking stress test on a 5-seat event (`test_concurrent_bookings_prevent_overselling_and_negative_seats`) plus direct SQL `CHECK` constraint tests (`IntegrityError` for `seats_available < 0` or `tickets < 1`).
- **Lifecycle & Cascading**: Sell-out followed by `add-seats` restoring bookability, price locking after event price edits, `DELETE` cascade removing associated bookings, idempotent demo seeding, inverted search ranges (`400`), and Light/Dark theme persistence + `matchMedia` fallback.

### Coverage Notes

- **Line-percentage code coverage was not measured** because `coverage` / `pytest-cov` (and frontend V8 coverage packages) are not installed in the project environments. No coverage percentage is claimed.

### Git & TDD Progression Notes

- The repository was initialized on `2026-12-10 21:51:19 +0530` (`9787f8f`) and follows Red-Green-Refactor commit cycles across auth (`d9f692e` -> `97b4e02` -> `3eb6740`), events (`110bc4d` -> `d6af8d6`), bookings (`7bb0c69` -> `c507333`), edge cases & seeding (`bf858b1` -> `0e93686`), and concurrency/DB hardening (`69167e1` -> `64c77eb`).
- Commits `9787f8f` through `d2b35c3` carry `Co-authored-by: Gemini <gemini@users.noreply.github.com>`, and original unedited AI session logs from development and packaging audits are preserved in [prompts/](./prompts/TRANSCRIPT_MANIFEST.md).

---

## My AI Usage

### AI Tools Used

- **Antigravity (Gemini)**: Used inside the IDE as an interactive coding and verification assistant during architecture design, TDD test authoring, debugging, UI development, and end-to-end browser checks.

### How AI Assisted

- **Architecture Planning**: Helped organize the FastAPI backend into separate `api`, `schemas`, `services`, `repositories`, and `models` layers with `PasswordHasher` and `TokenService` `Protocol` abstractions (`backend/app/services/security.py`).
- **TDD & Test Generation**: Assisted in drafting failing Red-phase `pytest` cases first—covering auth, event CRUD/search, booking invariants, expired JWTs, 8-thread concurrent booking stress tests, and SQL `CHECK` constraints—as well as Vitest + React Testing Library UI/theme tests before implementing Green solutions.
- **Debugging & Implementation**: Helped diagnose SQLite transaction lock-upgrade behavior under concurrent threads, align frontend/backend camelCase schemas, and wire Light/Dark theming with zero-flash startup.
- **Security & Concurrency Review**: Assisted in auditing role checks (`require_admin`, owner-only cancel), `StrictInt` + boolean guards on ticket/seat counts, `.env.example` hygiene, and SQLite `WAL` + `busy_timeout` configuration.
- **Frontend Development**: Assisted in scaffolding the React + TypeScript + Tailwind v4 components (`AuthScreen`, `EventFilters`, `EventCard`, `BookingModal`, `AdminEventModal`, `AdminEventsTable`, `DeleteEventModal`, `MyBookingsView`, `ThemeToggle`).

### Manual Review and Verification

- Reviewed all business rules, SQL queries, exception mappings, and UI flows against assessment requirements.
- Directed product and UI refinements manually (removing the Quick Demo Credentials quick-fill panel and decorative barcode graphic from `AuthScreen`, replacing `window.confirm` with `DeleteEventModal`, and verifying Light/Dark layouts).
- Independently executed `pytest`, `npm test`, `npx tsc --noEmit`, `npm run build`, and live browser workflows, and exported unmodified Antigravity session transcripts into [prompts/](./prompts/TRANSCRIPT_MANIFEST.md).

---

## What I Learned

- **SQLite Concurrency Semantics**: Even an atomic conditional `UPDATE ... WHERE seats_available >= tickets` can contend in SQLite unless `WAL` mode, `busy_timeout`, and explicit cleanup of prior implicit read transactions (`rollback()` before writing) are configured together.
- **Python Integer Subtype Gotcha**: Because `bool` subclasses `int` in Python (`isinstance(True, int) == True`), Pydantic `StrictInt` plus explicit `isinstance(..., bool)` guards are necessary to keep ticket and seat inputs strictly numeric.
- **TDD as a Safety Net**: Writing failing tests before implementation surfaced subtle requirements early—such as updating an event with its own `eventCode` without triggering a self-conflict and preserving historical `totalPrice` after price edits.
- **Preventing Theme Flash**: Applying the persisted `localStorage` theme in a small synchronous inline `<script>` in `index.html` before React mounts prevents light-to-dark flash on reload.

---

## Challenges and Solutions

| Challenge | Root Cause | Solution Implemented |
| --- | --- | --- |
| Multi-threaded booking lock errors in SQLite | Prior `SELECT` inside the session kept an implicit read transaction open before the conditional `UPDATE`, causing SQLite lock-upgrade contention. | Enabled `PRAGMA journal_mode=WAL` and `PRAGMA busy_timeout=5000` in `database.py`, and called `self._db.rollback()` prior to atomic `UPDATE`s in `BookingRepository`. |
| Test email validation failures | Initial test fixtures used `@eventhub.test`, which Pydantic's `email-validator` rejects as a non-deliverable/special-use domain. | Switched test fixtures and seed examples to RFC-2606 `@example.com` addresses. |
| TypeScript build failure on `import.meta.env` | `tsconfig.json` excluded Vite client environment type definitions during `tsc -b`. | Added `frontend/src/vite-env.d.ts` (`/// <reference types="vite/client" />`). |
| React `act(...)` warnings in modal tests | Async form submissions resolved state updates after synchronous assertions returned. | Wrapped async modal assertions in React Testing Library `waitFor(...)`. |
| Ambiguous browser test selector | Selenium XPath `contains(., 'Book')` matched the navbar `"My Bookings"` tab instead of an event card's `"Book"` button. | Scoped the selector strictly to event card booking buttons during live E2E verification. |

---

## Future Improvements

- **Measured Code Coverage**: Add `pytest-cov` and `@vitest/coverage-v8` to CI/dev dependencies so backend and frontend line/branch coverage percentages are reported automatically.
- **Replace `python-jose` with `PyJWT`**: Migrating from `python-jose` (`3.3.0`) to an actively maintained JWT library would eliminate the `datetime.utcnow()` deprecation warnings observed during `pytest` runs.
- **Database Schema Migrations**: Introduce Alembic migrations for versioned schema evolution beyond `Base.metadata.create_all`.
- **Pagination & Sorting**: Add cursor or offset pagination and sort options to `/api/events`, `/api/events/search`, and `/api/bookings/me` for larger datasets.
- **Production Hardening**: Add API rate limiting on `/api/auth/*` and refresh-token rotation/revocation.
