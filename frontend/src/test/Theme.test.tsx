import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AddSeatsModal } from "../components/AddSeatsModal";
import { AdminEventModal } from "../components/AdminEventModal";
import { AuthScreen } from "../components/AuthScreen";
import { BookingModal } from "../components/BookingModal";
import { DeleteEventModal } from "../components/DeleteEventModal";
import { EventCard } from "../components/EventCard";
import { EventFilters } from "../components/EventFilters";
import { MyBookingsView } from "../components/MyBookingsView";
import { Navbar } from "../components/Navbar";
import { THEME_STORAGE_KEY, ThemeProvider } from "../context/ThemeContext";
import type { BookingItem, EventItem, User } from "../types";

const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

const adminUser: User = {
  id: 1,
  name: "EventBox Admin",
  email: "admin@example.com",
  role: "admin",
  createdAt: futureDate,
};

const sampleEvent: EventItem = {
  id: 1,
  eventCode: "CONC-101",
  name: "Midnight Synthwave",
  venue: "Aurora Hall",
  category: "concert",
  dateTime: futureDate,
  ticketPrice: 65,
  seatsAvailable: 40,
  createdAt: futureDate,
  updatedAt: futureDate,
};

const sampleBooking: BookingItem = {
  id: 5,
  userId: 1,
  eventId: 1,
  tickets: 2,
  totalPrice: 130,
  bookedAt: futureDate,
  status: "confirmed",
  event: {
    id: 1,
    eventCode: "CONC-101",
    name: "Midnight Synthwave",
    venue: "Aurora Hall",
    category: "concert",
    dateTime: futureDate,
    ticketPrice: 65,
  },
};

function mockMatchMedia(prefersDark: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query === "(prefers-color-scheme: dark)" ? prefersDark : false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe("Light Mode / Dark Mode Theme System", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove("dark");
    delete document.documentElement.dataset.theme;
    mockMatchMedia(false);
  });

  it("toggles between Light and Dark mode in Navbar and persists in localStorage", () => {
    render(
      <ThemeProvider>
        <Navbar
          user={adminUser}
          activeTab="events"
          bookingsCount={1}
          onTabChange={vi.fn()}
          onCreateEvent={vi.fn()}
          onLogout={vi.fn()}
        />
      </ThemeProvider>
    );

    const lightBtn = screen.getByRole("button", { name: /switch to light mode/i });
    const darkBtn = screen.getByRole("button", { name: /switch to dark mode/i });

    expect(lightBtn).toHaveAttribute("aria-pressed", "true");
    expect(darkBtn).toHaveAttribute("aria-pressed", "false");
    expect(document.documentElement.classList.contains("dark")).toBe(false);

    fireEvent.click(darkBtn);
    expect(darkBtn).toHaveAttribute("aria-pressed", "true");
    expect(lightBtn).toHaveAttribute("aria-pressed", "false");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");

    fireEvent.click(lightBtn);
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
  });

  it("restores persisted theme from localStorage after reload/remount", () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "dark");

    const { unmount } = render(
      <ThemeProvider>
        <AuthScreen onLogin={vi.fn()} onRegister={vi.fn()} />
      </ThemeProvider>
    );

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(screen.getByRole("button", { name: /switch to dark mode/i })).toHaveAttribute(
      "aria-pressed",
      "true"
    );

    // Simulate reload by unmounting and remounting fresh ThemeProvider
    unmount();
    document.documentElement.classList.remove("dark");

    render(
      <ThemeProvider>
        <AuthScreen onLogin={vi.fn()} onRegister={vi.fn()} />
      </ThemeProvider>
    );
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("falls back to system preference when no localStorage theme is stored", () => {
    mockMatchMedia(true);

    render(
      <ThemeProvider>
        <AuthScreen onLogin={vi.fn()} onRegister={vi.fn()} />
      </ThemeProvider>
    );

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it("lets stored localStorage preference override system preference", () => {
    mockMatchMedia(true);
    window.localStorage.setItem(THEME_STORAGE_KEY, "light");

    render(
      <ThemeProvider>
        <AuthScreen onLogin={vi.fn()} onRegister={vi.fn()} />
      </ThemeProvider>
    );

    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("renders all major views and modals cleanly in both Light and Dark modes", () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "dark");

    render(
      <ThemeProvider>
        <Navbar
          user={adminUser}
          activeTab="events"
          bookingsCount={1}
          onTabChange={vi.fn()}
          onCreateEvent={vi.fn()}
          onLogout={vi.fn()}
        />
        <EventFilters filters={{}} onChange={vi.fn()} onReset={vi.fn()} />
        <EventCard
          event={sampleEvent}
          isAdmin
          onBook={vi.fn()}
          onEdit={vi.fn()}
          onAddSeats={vi.fn()}
          onDelete={vi.fn()}
        />
        <MyBookingsView
          bookings={[sampleBooking]}
          loading={false}
          onCancelBooking={vi.fn()}
          onBrowseEvents={vi.fn()}
        />
        <BookingModal event={sampleEvent} onClose={vi.fn()} onConfirm={vi.fn()} />
        <AdminEventModal onClose={vi.fn()} onSave={vi.fn()} />
        <AddSeatsModal event={sampleEvent} onClose={vi.fn()} onConfirm={vi.fn()} />
        <DeleteEventModal event={sampleEvent} onClose={vi.fn()} onConfirm={vi.fn()} />
      </ThemeProvider>
    );

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(screen.getByText("Book Tickets")).toBeInTheDocument();
    expect(screen.getByText("Create New Event")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Add Seats" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Delete Event" })).toBeInTheDocument();

    // Switch back to Light Mode and verify all sections remain rendered
    fireEvent.click(screen.getByRole("button", { name: /switch to light mode/i }));
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(screen.getAllByText("Midnight Synthwave").length).toBeGreaterThanOrEqual(2);
  });
});
