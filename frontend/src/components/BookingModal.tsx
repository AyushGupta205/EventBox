import { FormEvent, useState } from "react";
import { Loader2, Minus, Plus, Ticket, X } from "lucide-react";
import { useEscapeKey } from "../hooks/useEscapeKey";
import type { EventItem } from "../types";
import { formatCurrency, formatEventDateTime } from "../utils/format";

interface BookingModalProps {
  event: EventItem;
  onClose: () => void;
  onConfirm: (eventId: number, tickets: number) => Promise<void>;
}

export function BookingModal({ event, onClose, onConfirm }: BookingModalProps) {
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEscapeKey(onClose);

  const totalPrice = event.ticketPrice * tickets;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!Number.isInteger(tickets) || tickets < 1) {
      setError("Please enter a whole number of at least 1 ticket.");
      return;
    }
    if (tickets > event.seatsAvailable) {
      setError(`Only ${event.seatsAvailable} seat(s) are available for this event.`);
      return;
    }

    setSubmitting(true);
    try {
      await onConfirm(event.id, tickets);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not complete booking");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs dark:bg-black/75"
    >
      <div className="animate-modal-in w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-neutral-800 dark:bg-[#1E1E1E]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              {event.eventCode}
            </span>
            <h2
              id="booking-modal-title"
              className="mt-1 text-xl font-bold text-slate-900 dark:text-neutral-100"
            >
              Book Tickets
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none dark:text-neutral-400 dark:hover:bg-[#262626] dark:hover:text-neutral-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 rounded-2xl bg-slate-50 p-4 dark:bg-[#262626]">
          <p className="font-semibold text-slate-900 dark:text-neutral-100">{event.name}</p>
          <p className="mt-1 text-xs text-slate-600 dark:text-neutral-300">
            {formatEventDateTime(event.dateTime)}
          </p>
          <p className="text-xs text-slate-500 dark:text-neutral-400">{event.venue}</p>
          <p className="mt-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            {event.seatsAvailable} seat(s) remaining
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-300"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div>
            <label
              htmlFor="ticket-quantity"
              className="block text-sm font-semibold text-slate-700 dark:text-neutral-300"
            >
              Number of Tickets
            </label>
            <div className="mt-2 flex items-center gap-3">
              <button
                type="button"
                aria-label="Decrease tickets"
                onClick={() => setTickets((prev) => Math.max(1, prev - 1))}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 active:scale-[0.96] dark:border-neutral-700 dark:bg-[#262626] dark:text-neutral-200 dark:hover:bg-neutral-700"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                id="ticket-quantity"
                type="number"
                min={1}
                max={event.seatsAvailable}
                step={1}
                value={tickets}
                onChange={(e) => {
                  const val = Number.parseInt(e.target.value, 10);
                  setTickets(Number.isNaN(val) ? 1 : val);
                }}
                className="w-24 rounded-xl border border-slate-300 bg-white py-2 text-center text-base font-bold tabular-nums text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-neutral-700 dark:bg-[#181818] dark:text-neutral-100"
              />
              <button
                type="button"
                aria-label="Increase tickets"
                onClick={() => setTickets((prev) => Math.min(event.seatsAvailable, prev + 1))}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 active:scale-[0.96] dark:border-neutral-700 dark:bg-[#262626] dark:text-neutral-200 dark:hover:bg-neutral-700"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 dark:border-indigo-900/70 dark:bg-indigo-950/40">
            <div>
              <span className="block text-xs font-medium text-indigo-700 dark:text-indigo-300">
                Total Price
              </span>
              <span className="text-xs text-indigo-600/80 dark:text-indigo-300/80">
                {tickets} × {formatCurrency(event.ticketPrice)}
              </span>
            </div>
            <span className="text-2xl font-extrabold tabular-nums text-indigo-900 dark:text-indigo-200">
              {formatCurrency(totalPrice)}
            </span>
          </div>

          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-[#262626]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.98] disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Ticket className="h-4 w-4" />
              )}
              {submitting ? "Booking..." : "Confirm Booking"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
