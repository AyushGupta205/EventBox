import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, CalendarDays, CheckCircle2, LayoutGrid, Table2 } from "lucide-react";
import { apiClient } from "./api/client";
import { AddSeatsModal } from "./components/AddSeatsModal";
import { AdminEventModal } from "./components/AdminEventModal";
import { AdminEventsTable } from "./components/AdminEventsTable";
import { AuthScreen } from "./components/AuthScreen";
import { BookingModal } from "./components/BookingModal";
import { DeleteEventModal } from "./components/DeleteEventModal";
import { EventCard } from "./components/EventCard";
import { EventFilters } from "./components/EventFilters";
import { MyBookingsView } from "./components/MyBookingsView";
import { ActiveTab, Navbar } from "./components/Navbar";
import type { BookingItem, EventItem, EventPayload, EventSearchFilters, User } from "./types";

const TOKEN_STORAGE_KEY = "eventbox_jwt_token";

interface ToastMessage {
  type: "success" | "error";
  text: string;
}

const EMPTY_FILTERS: EventSearchFilters = {
  name: "",
  venue: "",
  category: "all",
  startDate: "",
  endDate: "",
  minPrice: "",
  maxPrice: "",
};

export function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [user, setUser] = useState<User | null>(null);
  const [authChecking, setAuthChecking] = useState<boolean>(Boolean(token));

  const [activeTab, setActiveTab] = useState<ActiveTab>("events");
  const [events, setEvents] = useState<EventItem[]>([]);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [filters, setFilters] = useState<EventSearchFilters>(EMPTY_FILTERS);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [bookingEvent, setBookingEvent] = useState<EventItem | null>(null);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [addSeatsEvent, setAddSeatsEvent] = useState<EventItem | null>(null);
  const [deletingEvent, setDeletingEvent] = useState<EventItem | null>(null);
  const [adminViewMode, setAdminViewMode] = useState<"cards" | "table">("cards");

  const showToast = useCallback((type: "success" | "error", text: string) => {
    setToast({ type, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleLogout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
    setEvents([]);
    setBookings([]);
    setActiveTab("events");
  }, []);

  useEffect(() => {
    if (!token) {
      setAuthChecking(false);
      return;
    }
    let cancelled = false;
    setAuthChecking(true);
    apiClient
      .me(token)
      .then((currentUser) => {
        if (!cancelled) setUser(currentUser);
      })
      .catch(() => {
        if (!cancelled) handleLogout();
      })
      .finally(() => {
        if (!cancelled) setAuthChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, handleLogout]);

  const hasActiveFilters = useMemo(
    () =>
      Boolean(
        filters.name?.trim() ||
          filters.venue?.trim() ||
          (filters.category && filters.category !== "all") ||
          filters.startDate ||
          filters.endDate ||
          filters.minPrice ||
          filters.maxPrice
      ),
    [filters]
  );

  const fetchEvents = useCallback(async () => {
    if (!token) return;
    setLoadingEvents(true);
    try {
      const list = hasActiveFilters
        ? await apiClient.searchEvents(token, filters)
        : await apiClient.listEvents(token);
      setEvents(list);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to load events");
    } finally {
      setLoadingEvents(false);
    }
  }, [token, hasActiveFilters, filters, showToast]);

  const fetchBookings = useCallback(async () => {
    if (!token) return;
    setLoadingBookings(true);
    try {
      const list = await apiClient.listMyBookings(token);
      setBookings(list);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to load bookings");
    } finally {
      setLoadingBookings(false);
    }
  }, [token, showToast]);

  useEffect(() => {
    if (!user || !token) return;
    fetchEvents();
  }, [user, token, fetchEvents]);

  useEffect(() => {
    if (!user || !token) return;
    fetchBookings();
  }, [user, token, fetchBookings]);

  const handleLogin = async (email: string, password: string) => {
    const res = await apiClient.login({ email, password });
    localStorage.setItem(TOKEN_STORAGE_KEY, res.accessToken);
    setToken(res.accessToken);
    setUser(res.user);
    showToast("success", `Welcome back, ${res.user.name}!`);
  };

  const handleRegister = async (name: string, email: string, password: string) => {
    const res = await apiClient.register({ name, email, password });
    localStorage.setItem(TOKEN_STORAGE_KEY, res.accessToken);
    setToken(res.accessToken);
    setUser(res.user);
    showToast("success", "Account created successfully!");
  };

  const handleBookTickets = async (eventId: number, tickets: number) => {
    if (!token) return;
    await apiClient.bookTickets(token, eventId, tickets);
    showToast("success", `Successfully booked ${tickets} ticket${tickets > 1 ? "s" : ""}!`);
    await Promise.all([fetchEvents(), fetchBookings()]);
  };

  const handleCancelBooking = async (bookingId: number) => {
    if (!token) return;
    try {
      await apiClient.cancelBooking(token, bookingId);
      showToast("success", "Booking cancelled and seats returned.");
      await Promise.all([fetchEvents(), fetchBookings()]);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Could not cancel booking");
    }
  };

  const handleSaveEvent = async (payload: EventPayload, existingId?: number) => {
    if (!token) return;
    if (existingId) {
      await apiClient.updateEvent(token, existingId, payload);
      showToast("success", "Event updated successfully.");
    } else {
      await apiClient.createEvent(token, payload);
      showToast("success", "New event created.");
    }
    await fetchEvents();
  };

  const handleDeleteEvent = async (event: EventItem) => {
    if (!token) return;
    try {
      await apiClient.deleteEvent(token, event.id);
      showToast("success", `Deleted "${event.name}".`);
      await Promise.all([fetchEvents(), fetchBookings()]);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to delete event");
    }
  };

  const handleAddSeats = async (eventId: number, seats: number) => {
    if (!token) return;
    await apiClient.addSeats(token, eventId, seats);
    showToast("success", `Added ${seats} seat(s).`);
    await fetchEvents();
  };

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F7F4] dark:bg-[#121212]">
        <p className="text-sm font-medium text-slate-500 dark:text-neutral-400">
          Loading your session...
        </p>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onLogin={handleLogin} onRegister={handleRegister} />;
  }

  const totalSeats = events.reduce((acc, ev) => acc + ev.seatsAvailable, 0);
  const confirmedBookingsCount = bookings.filter((b) => b.status === "confirmed").length;

  return (
    <div className="min-h-screen bg-[#F8F7F4] transition-colors duration-200 dark:bg-[#121212]">
      <Navbar
        user={user}
        activeTab={activeTab}
        bookingsCount={confirmedBookingsCount}
        onTabChange={setActiveTab}
        onCreateEvent={() => setCreateModalOpen(true)}
        onLogout={handleLogout}
      />

      {toast && (
        <div className="fixed right-5 bottom-5 z-50">
          <div
            role="status"
            className={`animate-toast-in flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium shadow-lg ${
              toast.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/70 dark:bg-emerald-950/95 dark:text-emerald-200"
                : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/95 dark:text-rose-200"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {activeTab === "events" ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-neutral-100">
                  Upcoming Events
                </h1>
                <p className="mt-1 text-sm text-slate-600 dark:text-neutral-400">
                  Explore live shows, conferences, and sports fixtures. Reserve seats instantly.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {user.role === "admin" && (
                  <div
                    role="group"
                    aria-label="Event layout mode"
                    className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-2xs dark:border-neutral-800 dark:bg-[#1E1E1E]"
                  >
                    <button
                      type="button"
                      onClick={() => setAdminViewMode("cards")}
                      aria-pressed={adminViewMode === "cards"}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        adminViewMode === "cards"
                          ? "bg-indigo-600 text-white"
                          : "text-slate-600 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                      }`}
                    >
                      <LayoutGrid className="h-3.5 w-3.5" />
                      Cards
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdminViewMode("table")}
                      aria-pressed={adminViewMode === "table"}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        adminViewMode === "table"
                          ? "bg-indigo-600 text-white"
                          : "text-slate-600 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                      }`}
                    >
                      <Table2 className="h-3.5 w-3.5" />
                      Table
                    </button>
                  </div>
                )}

                <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-right shadow-2xs dark:border-neutral-800 dark:bg-[#1E1E1E]">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-neutral-500">
                    Showing
                  </span>
                  <span className="text-sm font-bold text-slate-900 dark:text-neutral-100">
                    {events.length} event{events.length === 1 ? "" : "s"} · {totalSeats} seats
                  </span>
                </div>
              </div>
            </div>

            <EventFilters
              filters={filters}
              onChange={setFilters}
              onReset={() => setFilters(EMPTY_FILTERS)}
            />

            {loadingEvents ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#1E1E1E]"
                  />
                ))}
              </div>
            ) : events.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-neutral-700 dark:bg-[#1E1E1E]">
                <CalendarDays className="mx-auto h-10 w-10 text-slate-400 dark:text-neutral-500" />
                <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-neutral-100">
                  No matching events
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-neutral-400">
                  Try adjusting your search keywords or clearing filters.
                </p>
              </div>
            ) : user.role === "admin" && adminViewMode === "table" ? (
              <AdminEventsTable
                events={events}
                onEdit={setEditingEvent}
                onAddSeats={setAddSeatsEvent}
                onDelete={setDeletingEvent}
              />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {events.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    isAdmin={user.role === "admin"}
                    onBook={setBookingEvent}
                    onEdit={setEditingEvent}
                    onAddSeats={setAddSeatsEvent}
                    onDelete={setDeletingEvent}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-neutral-100">
                My Bookings
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-neutral-400">
                View your confirmed reservations or cancel upcoming bookings prior to start time.
              </p>
            </div>
            <MyBookingsView
              bookings={bookings}
              loading={loadingBookings}
              onCancelBooking={handleCancelBooking}
              onBrowseEvents={() => setActiveTab("events")}
            />
          </div>
        )}
      </main>

      {bookingEvent && (
        <BookingModal
          event={bookingEvent}
          onClose={() => setBookingEvent(null)}
          onConfirm={handleBookTickets}
        />
      )}

      {(createModalOpen || editingEvent) && (
        <AdminEventModal
          initialEvent={editingEvent}
          onClose={() => {
            setCreateModalOpen(false);
            setEditingEvent(null);
          }}
          onSave={handleSaveEvent}
        />
      )}

      {addSeatsEvent && (
        <AddSeatsModal
          event={addSeatsEvent}
          onClose={() => setAddSeatsEvent(null)}
          onConfirm={handleAddSeats}
        />
      )}

      {deletingEvent && (
        <DeleteEventModal
          event={deletingEvent}
          onClose={() => setDeletingEvent(null)}
          onConfirm={handleDeleteEvent}
        />
      )}
    </div>
  );
}

export default App;
