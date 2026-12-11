import { useState } from "react";
import { Calendar, CheckCircle2, MapPin, Ticket, XCircle } from "lucide-react";
import type { BookingItem } from "../types";
import { formatCurrency, formatEventDateTime, isEventStarted } from "../utils/format";

interface MyBookingsViewProps {
  bookings: BookingItem[];
  loading: boolean;
  onCancelBooking: (bookingId: number) => Promise<void>;
  onBrowseEvents: () => void;
}

export function MyBookingsView({
  bookings,
  loading,
  onCancelBooking,
  onBrowseEvents,
}: MyBookingsViewProps) {
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  const handleCancel = async (bookingId: number) => {
    setCancellingId(bookingId);
    try {
      await onCancelBooking(bookingId);
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {[1, 2].map((n) => (
          <div
            key={n}
            className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#1E1E1E]"
          />
        ))}
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-neutral-700 dark:bg-[#1E1E1E]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
          <Ticket className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-neutral-100">
          No bookings yet
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-neutral-400">
          You haven&apos;t reserved tickets for any upcoming events yet.
        </p>
        <button
          type="button"
          onClick={onBrowseEvents}
          className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Browse Upcoming Events
        </button>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {bookings.map((booking) => {
        const started = isEventStarted(booking.event.dateTime);
        const canCancel = booking.status === "confirmed" && !started;

        return (
          <article
            key={booking.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition-colors duration-200 dark:border-neutral-800 dark:bg-[#1E1E1E]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-slate-400 dark:text-neutral-500">
                  BOOKING #{booking.id} · {booking.event.eventCode}
                </span>
                {booking.status === "confirmed" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Confirmed
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-950/70 dark:text-rose-300">
                    <XCircle className="h-3.5 w-3.5" />
                    Cancelled
                  </span>
                )}
              </div>

              <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-neutral-100">
                {booking.event.name}
              </h3>

              <div className="mt-3 space-y-1.5 text-sm text-slate-600 dark:text-neutral-300">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
                  <span>{formatEventDateTime(booking.event.dateTime)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
                  <span>{booking.event.venue}</span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-neutral-800">
              <div>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  {booking.tickets} ticket{booking.tickets > 1 ? "s" : ""} · Booked{" "}
                  {formatEventDateTime(booking.bookedAt)}
                </p>
                <p className="text-lg font-extrabold tabular-nums text-slate-900 dark:text-neutral-100">
                  Total: {formatCurrency(booking.totalPrice)}
                </p>
              </div>

              {canCancel ? (
                <button
                  type="button"
                  disabled={cancellingId === booking.id}
                  onClick={() => handleCancel(booking.id)}
                  className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900/60"
                >
                  {cancellingId === booking.id ? "Cancelling..." : "Cancel Booking"}
                </button>
              ) : booking.status === "confirmed" && started ? (
                <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-500 dark:bg-[#262626] dark:text-neutral-400">
                  Event started — cancellation closed
                </span>
              ) : null}
            </div>
          </article>
        );
      })}
    </div>
  );
}
