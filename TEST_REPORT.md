# Test Report — EventBox (Event Ticket Booking System)

**Executed:** 2026-12-11  
**Total Tests:** 50 (34 Backend + 16 Frontend)  
**Result:** All 50 tests passed (`0` failures, `0` skipped)  
**Code Coverage:** Line-percentage coverage was not measured because `coverage` / `pytest-cov` is not installed in the Python environment.

---

## 1. Backend Test Suite (`pytest`)

- **Command:** `pytest` (executed from `backend/`)
- **Runtime:** Python 3.13.1, pytest 8.4.2, SQLAlchemy 2.0.36, FastAPI TestClient (`httpx`)
- **Database Mode:** Real file-backed SQLite database per test (`tmp_path / "test_events.db"`) with foreign keys, WAL mode, busy timeout, and DB-level `CHECK` constraints
- **Summary:** `34 passed in 71.40s`

### Test Breakdown

| Module | Test Case | Status |
| --- | --- | --- |
| `tests/test_auth.py` | `test_register_creates_user_in_file_backed_database` | PASSED |
| `tests/test_auth.py` | `test_register_rejects_duplicate_email_case_insensitively` | PASSED |
| `tests/test_auth.py` | `test_register_cannot_self_escalate_to_admin` | PASSED |
| `tests/test_auth.py` | `test_register_validates_email_and_password_length` | PASSED |
| `tests/test_auth.py` | `test_login_succeeds_with_valid_credentials_and_returns_jwt` | PASSED |
| `tests/test_auth.py` | `test_login_rejects_wrong_password_or_unknown_email` | PASSED |
| `tests/test_auth.py` | `test_protected_endpoint_rejects_missing_or_invalid_token` | PASSED |
| `tests/test_auth.py` | `test_admin_user_login_identifies_admin_role` | PASSED |
| `tests/test_auth.py` | `test_expired_jwt_token_is_rejected` | PASSED |
| `tests/test_events.py` | `test_events_endpoints_require_authentication` | PASSED |
| `tests/test_events.py` | `test_non_admin_cannot_create_update_delete_or_add_seats` | PASSED |
| `tests/test_events.py` | `test_admin_can_create_event_and_unique_event_code_is_enforced` | PASSED |
| `tests/test_events.py` | `test_list_events_returns_only_upcoming_events_sorted_chronologically` | PASSED |
| `tests/test_events.py` | `test_search_events_by_name_venue_category_date_and_price` | PASSED |
| `tests/test_events.py` | `test_admin_update_event_allows_same_code_and_rejects_other_existing_code` | PASSED |
| `tests/test_events.py` | `test_admin_delete_event` | PASSED |
| `tests/test_events.py` | `test_admin_add_seats_validates_positive_integer` | PASSED |
| `tests/test_events.py` | `test_search_excludes_past_events_and_supports_combined_filters` | PASSED |
| `tests/test_bookings.py` | `test_booking_endpoints_require_authentication` | PASSED |
| `tests/test_bookings.py` | `test_successful_booking_decreases_seats_and_records_total_price_at_booking_time` | PASSED |
| `tests/test_bookings.py` | `test_booking_rejects_invalid_ticket_counts_without_changing_seats` | PASSED |
| `tests/test_bookings.py` | `test_cannot_book_past_event` | PASSED |
| `tests/test_bookings.py` | `test_my_bookings_only_returns_logged_in_users_bookings` | PASSED |
| `tests/test_bookings.py` | `test_cancel_booking_marks_cancelled_returns_seats_and_forbids_double_cancel` | PASSED |
| `tests/test_bookings.py` | `test_only_booking_owner_can_cancel_even_not_other_users_or_admin` | PASSED |
| `tests/test_bookings.py` | `test_cannot_cancel_booking_after_event_has_started` | PASSED |
| `tests/test_bookings.py` | `test_concurrent_bookings_prevent_overselling_and_negative_seats` | PASSED |
| `tests/test_edge_cases.py` | `test_search_rejects_inverted_price_or_date_ranges` | PASSED |
| `tests/test_edge_cases.py` | `test_sell_out_then_add_seats_restores_bookability` | PASSED |
| `tests/test_edge_cases.py` | `test_booking_and_cancel_nonexistent_ids_return_404` | PASSED |
| `tests/test_edge_cases.py` | `test_deleting_event_cascades_to_its_bookings` | PASSED |
| `tests/test_edge_cases.py` | `test_seed_initial_data_is_idempotent` | PASSED |
| `tests/test_edge_cases.py` | `test_updating_event_preserves_existing_bookings_safely` | PASSED |
| `tests/test_edge_cases.py` | `test_database_check_constraints_reject_negative_seats_and_invalid_tickets` | PASSED |

---

## 2. Frontend Test Suite (`vitest`)

- **Command:** `npm test` (executed from `frontend/`)
- **Runtime:** Vitest 2.1.9, React Testing Library 16.1.0, jsdom 25.0.1
- **Summary:** `16 passed in 25.64s` (`src/test/App.test.tsx` + `src/test/Theme.test.tsx`)

### Test Breakdown

| Suite | Test Case | Status |
| --- | --- | --- |
| `EventBox UI Components` | `toggles between Sign In and Register on AuthScreen` | PASSED |
| `EventBox UI Components` | `disables Book button when event is sold out or already started` | PASSED |
| `EventBox UI Components` | `shows admin controls only when isAdmin is true` | PASSED |
| `EventBox UI Components` | `calculates total price live in BookingModal and submits ticket count` | PASSED |
| `EventBox UI Components` | `shows Cancel button only for confirmed upcoming bookings` | PASSED |
| `EventBox UI Components` | `updates and resets filters in EventFilters` | PASSED |
| `EventBox UI Components` | `submits new event and surfaces API errors in AdminEventModal` | PASSED |
| `EventBox UI Components` | `hides cancel button and displays notice for confirmed started event booking` | PASSED |
| `EventBox UI Components` | `validates ticket bounds in BookingModal and confirms DeleteEventModal` | PASSED |
| `EventBox UI Components` | `toggles password visibility on AuthScreen and removes individual filter chips` | PASSED |
| `EventBox UI Components` | `closes BookingModal on Escape key and supports AdminEventsTable actions` | PASSED |
| `Light Mode / Dark Mode Theme System` | `toggles between Light and Dark mode in Navbar and persists in localStorage` | PASSED |
| `Light Mode / Dark Mode Theme System` | `restores persisted theme from localStorage after reload/remount` | PASSED |
| `Light Mode / Dark Mode Theme System` | `falls back to system preference when no localStorage theme is stored` | PASSED |
| `Light Mode / Dark Mode Theme System` | `lets stored localStorage preference override system preference` | PASSED |
| `Light Mode / Dark Mode Theme System` | `renders all major views and modals cleanly in both Light and Dark modes` | PASSED |

---

## 3. Production Build & End-to-End Browser Verification

- **Frontend Production Build (`tsc -b && vite build`):** Passed cleanly (`dist/` bundle generated with zero TypeScript errors).
- **Live Browser Verification:** Verified against running FastAPI (`127.0.0.1:8000`) and Vite (`127.0.0.1:5173`) servers covering user registration, login, upcoming events listing, category & name filtering, live booking price calculation & seat decrement, My Bookings cancellation & seat restoration, Admin event creation, and event deletion via `DeleteEventModal`.
