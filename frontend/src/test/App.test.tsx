import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AdminEventModal } from "../components/AdminEventModal";
import { AdminEventsTable } from "../components/AdminEventsTable";
import { AuthScreen } from "../components/AuthScreen";
import { BookingModal } from "../components/BookingModal";
import { DeleteEventModal } from "../components/DeleteEventModal";
import { EventCard } from "../components/EventCard";
import { EventFilters } from "../components/EventFilters";
import { MyBookingsView } from "../components/MyBookingsView";
import type { BookingItem, EventItem } from "../types";

const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

const sampleEvent: EventItem = {
  id: 1,
  eventCode: "CONC-101",
  name: "Indie Echoes Live",
  venue: "Skyline Hall",
  category: "concert",
  dateTime: futureDate,
  ticketPrice: 45,
  seatsAvailable: 20,
  createdAt: futureDate,
  updatedAt: futureDate,
};

describe("EventBox UI Components", () => {
  it("toggles between Sign In and Register on AuthScreen", () => {
    render(<AuthScreen onLogin={vi.fn()} onRegister={vi.fn()} />);

    expect(screen.getByText("Welcome back")).toBeInTheDocument();
    expect(screen.queryByText(/quick demo credentials/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "Register" }));
    expect(screen.getByText("Create your account")).toBeInTheDocument();
    expect(screen.getByLabelText("Full Name")).toBeInTheDocument();
  });

  it("disables Book button when event is sold out or already started", () => {
    const soldOutEvent: EventItem = { ...sampleEvent, seatsAvailable: 0 };
    const startedEvent: EventItem = { ...sampleEvent, dateTime: pastDate, seatsAvailable: 10 };

    const { rerender } = render(
      <EventCard
        event={soldOutEvent}
        isAdmin={false}
        onBook={vi.fn()}
        onEdit={vi.fn()}
        onAddSeats={vi.fn()}
        onDelete={vi.fn()}
      />
    );
    expect(screen.getByRole("button", { name: /sold out/i })).toBeDisabled();

    rerender(
      <EventCard
        event={startedEvent}
        isAdmin={false}
        onBook={vi.fn()}
        onEdit={vi.fn()}
        onAddSeats={vi.fn()}
        onDelete={vi.fn()}
      />
    );
    expect(screen.getByRole("button", { name: /event started/i })).toBeDisabled();
  });

  it("shows admin controls only when isAdmin is true", () => {
    const { rerender } = render(
      <EventCard
        event={sampleEvent}
        isAdmin={false}
        onBook={vi.fn()}
        onEdit={vi.fn()}
        onAddSeats={vi.fn()}
        onDelete={vi.fn()}
      />
    );
    expect(screen.queryByRole("button", { name: /add seats/i })).not.toBeInTheDocument();

    rerender(
      <EventCard
        event={sampleEvent}
        isAdmin={true}
        onBook={vi.fn()}
        onEdit={vi.fn()}
        onAddSeats={vi.fn()}
        onDelete={vi.fn()}
      />
    );
    expect(screen.getByRole("button", { name: /add seats/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /edit/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /delete/i })).toBeInTheDocument();
  });

  it("calculates total price live in BookingModal and submits ticket count", async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    render(<BookingModal event={sampleEvent} onClose={vi.fn()} onConfirm={onConfirm} />);

    expect(screen.getByText("$45.00")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /increase tickets/i }));
    expect(screen.getByText("$90.00")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /confirm booking/i }));
    await waitFor(() => expect(onConfirm).toHaveBeenCalledWith(1, 2));
  });

  it("shows Cancel button only for confirmed upcoming bookings", async () => {
    const bookings: BookingItem[] = [
      {
        id: 10,
        userId: 2,
        eventId: 1,
        tickets: 2,
        totalPrice: 90,
        bookedAt: futureDate,
        status: "confirmed",
        event: {
          id: 1,
          eventCode: "CONC-101",
          name: "Upcoming Show",
          venue: "Skyline Hall",
          category: "concert",
          dateTime: futureDate,
          ticketPrice: 45,
        },
      },
      {
        id: 11,
        userId: 2,
        eventId: 2,
        tickets: 1,
        totalPrice: 30,
        bookedAt: pastDate,
        status: "cancelled",
        event: {
          id: 2,
          eventCode: "COMD-202",
          name: "Cancelled Show",
          venue: "Comedy Club",
          category: "comedy",
          dateTime: futureDate,
          ticketPrice: 30,
        },
      },
    ];

    const onCancel = vi.fn().mockResolvedValue(undefined);
    render(
      <MyBookingsView
        bookings={bookings}
        loading={false}
        onCancelBooking={onCancel}
        onBrowseEvents={vi.fn()}
      />
    );

    const cancelButtons = screen.getAllByRole("button", { name: /cancel booking/i });
    expect(cancelButtons).toHaveLength(1);
    fireEvent.click(cancelButtons[0]);
    await waitFor(() => expect(onCancel).toHaveBeenCalledWith(10));
  });

  it("updates and resets filters in EventFilters", () => {
    const onChange = vi.fn();
    const onReset = vi.fn();
    render(
      <EventFilters
        filters={{ name: "Jazz", category: "concert" }}
        onChange={onChange}
        onReset={onReset}
      />
    );

    fireEvent.change(screen.getByLabelText("Venue"), { target: { value: "Aurora" } });
    expect(onChange).toHaveBeenCalledWith({
      name: "Jazz",
      category: "concert",
      venue: "Aurora",
    });

    fireEvent.click(screen.getByRole("button", { name: /clear filters/i }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it("submits new event and surfaces API errors in AdminEventModal", async () => {
    const onSave = vi.fn().mockRejectedValueOnce(new Error("Event code 'DUP-1' already exists"));
    render(<AdminEventModal onClose={vi.fn()} onSave={onSave} />);

    fireEvent.change(screen.getByLabelText("Event Code"), { target: { value: "DUP-1" } });
    fireEvent.change(screen.getByLabelText("Event Name"), { target: { value: "Tech Expo" } });
    fireEvent.change(screen.getByLabelText("Venue"), { target: { value: "Hall A" } });

    fireEvent.click(screen.getByRole("button", { name: /create event/i }));
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("Event code 'DUP-1' already exists")
    );
  });

  it("hides cancel button and displays notice for confirmed started event booking", () => {
    const startedBooking: BookingItem = {
      id: 12,
      userId: 2,
      eventId: 3,
      tickets: 1,
      totalPrice: 55,
      bookedAt: pastDate,
      status: "confirmed",
      event: {
        id: 3,
        eventCode: "PAST-100",
        name: "Started Gala",
        venue: "Main Hall",
        category: "theatre",
        dateTime: pastDate,
        ticketPrice: 55,
      },
    };

    render(
      <MyBookingsView
        bookings={[startedBooking]}
        loading={false}
        onCancelBooking={vi.fn()}
        onBrowseEvents={vi.fn()}
      />
    );

    expect(screen.queryByRole("button", { name: /cancel booking/i })).not.toBeInTheDocument();
    expect(screen.getByText(/event started — cancellation closed/i)).toBeInTheDocument();
  });

  it("validates ticket bounds in BookingModal and confirms DeleteEventModal", async () => {
    const onConfirmBook = vi.fn();
    render(<BookingModal event={sampleEvent} onClose={vi.fn()} onConfirm={onConfirmBook} />);

    fireEvent.change(screen.getByLabelText("Number of Tickets"), { target: { value: "99" } });
    fireEvent.submit(screen.getByRole("button", { name: /confirm booking/i }).closest("form")!);
    expect(screen.getByRole("alert")).toHaveTextContent(/only 20 seat\(s\) are available/i);
    expect(onConfirmBook).not.toHaveBeenCalled();

    const onConfirmDelete = vi.fn().mockResolvedValue(undefined);
    render(<DeleteEventModal event={sampleEvent} onClose={vi.fn()} onConfirm={onConfirmDelete} />);
    fireEvent.click(screen.getByRole("button", { name: /delete event/i }));
    await waitFor(() => expect(onConfirmDelete).toHaveBeenCalledWith(sampleEvent));
  });

  it("toggles password visibility on AuthScreen and removes individual filter chips", () => {
    render(<AuthScreen onLogin={vi.fn()} onRegister={vi.fn()} />);
    const passwordInput = screen.getByLabelText("Password");
    expect(passwordInput).toHaveAttribute("type", "password");

    fireEvent.click(screen.getByRole("button", { name: /show password/i }));
    expect(passwordInput).toHaveAttribute("type", "text");
    fireEvent.click(screen.getByRole("button", { name: /hide password/i }));
    expect(passwordInput).toHaveAttribute("type", "password");

    const onChange = vi.fn();
    render(
      <EventFilters
        filters={{ name: "Jazz", category: "concert" }}
        onChange={onChange}
        onReset={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: /remove name: jazz/i }));
    expect(onChange).toHaveBeenCalledWith({ name: "", category: "concert" });
  });

  it("closes BookingModal on Escape key and supports AdminEventsTable actions", () => {
    const onClose = vi.fn();
    const { unmount } = render(
      <BookingModal event={sampleEvent} onClose={onClose} onConfirm={vi.fn()} />
    );
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
    unmount();

    const onEdit = vi.fn();
    const onAddSeats = vi.fn();
    const onDelete = vi.fn();
    render(
      <AdminEventsTable
        events={[sampleEvent]}
        onEdit={onEdit}
        onAddSeats={onAddSeats}
        onDelete={onDelete}
      />
    );
    expect(screen.getByText("CONC-101")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /edit/i }));
    expect(onEdit).toHaveBeenCalledWith(sampleEvent);
  });
});
