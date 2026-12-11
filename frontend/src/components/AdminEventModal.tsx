import { FormEvent, useState } from "react";
import { Loader2, X } from "lucide-react";
import { useEscapeKey } from "../hooks/useEscapeKey";
import type { EventItem, EventPayload } from "../types";
import { EVENT_CATEGORIES, toLocalDateTimeInput } from "../utils/format";

interface AdminEventModalProps {
  initialEvent?: EventItem | null;
  onClose: () => void;
  onSave: (payload: EventPayload, existingId?: number) => Promise<void>;
}

const MODAL_INPUT =
  "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-neutral-700 dark:bg-[#181818] dark:text-neutral-100 dark:placeholder:text-neutral-500";

export function AdminEventModal({ initialEvent, onClose, onSave }: AdminEventModalProps) {
  const isEditing = Boolean(initialEvent);
  const [eventCode, setEventCode] = useState(initialEvent?.eventCode ?? "");
  const [name, setName] = useState(initialEvent?.name ?? "");
  const [venue, setVenue] = useState(initialEvent?.venue ?? "");
  const [category, setCategory] = useState(initialEvent?.category ?? "concert");
  const [dateTime, setDateTime] = useState(toLocalDateTimeInput(initialEvent?.dateTime));
  const [ticketPrice, setTicketPrice] = useState(
    initialEvent ? String(initialEvent.ticketPrice) : "50"
  );
  const [seatsAvailable, setSeatsAvailable] = useState(
    initialEvent ? String(initialEvent.seatsAvailable) : "100"
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEscapeKey(onClose);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedCode = eventCode.trim();
    const trimmedName = name.trim();
    const trimmedVenue = venue.trim();
    const parsedPrice = Number(ticketPrice);
    const parsedSeats = Number(seatsAvailable);

    if (!trimmedCode || !trimmedName || !trimmedVenue) {
      setError("Event code, name, and venue are required.");
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setError("Ticket price must be 0 or greater.");
      return;
    }
    if (!Number.isInteger(parsedSeats) || parsedSeats < 0) {
      setError("Seats available must be a whole number of 0 or greater.");
      return;
    }

    setSubmitting(true);
    try {
      await onSave(
        {
          eventCode: trimmedCode,
          name: trimmedName,
          venue: trimmedVenue,
          category,
          dateTime: new Date(dateTime).toISOString(),
          ticketPrice: parsedPrice,
          seatsAvailable: parsedSeats,
        },
        initialEvent?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save event");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-event-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs dark:bg-black/75"
    >
      <div className="animate-modal-in max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-neutral-800 dark:bg-[#1E1E1E]">
        <div className="flex items-center justify-between">
          <h2
            id="admin-event-modal-title"
            className="text-xl font-bold text-slate-900 dark:text-neutral-100"
          >
            {isEditing ? "Update Event" : "Create New Event"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close event dialog"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none dark:text-neutral-400 dark:hover:bg-[#262626] dark:hover:text-neutral-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-300"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="event-code"
                className="block text-xs font-semibold text-slate-700 dark:text-neutral-300"
              >
                Event Code
              </label>
              <input
                id="event-code"
                type="text"
                required
                value={eventCode}
                onChange={(e) => setEventCode(e.target.value)}
                placeholder="CONC-2026-99"
                className={MODAL_INPUT}
              />
            </div>

            <div>
              <label
                htmlFor="event-category"
                className="block text-xs font-semibold text-slate-700 dark:text-neutral-300"
              >
                Category
              </label>
              <select
                id="event-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={`${MODAL_INPUT} capitalize`}
              >
                {EVENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="event-name"
              className="block text-xs font-semibold text-slate-700 dark:text-neutral-300"
            >
              Event Name
            </label>
            <input
              id="event-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Summer Solstice Live"
              className={MODAL_INPUT}
            />
          </div>

          <div>
            <label
              htmlFor="event-venue"
              className="block text-xs font-semibold text-slate-700 dark:text-neutral-300"
            >
              Venue
            </label>
            <input
              id="event-venue"
              type="text"
              required
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="Grand Horizon Theatre"
              className={MODAL_INPUT}
            />
          </div>

          <div>
            <label
              htmlFor="event-datetime"
              className="block text-xs font-semibold text-slate-700 dark:text-neutral-300"
            >
              Date & Time
            </label>
            <input
              id="event-datetime"
              type="datetime-local"
              required
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
              className={MODAL_INPUT}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="event-price"
                className="block text-xs font-semibold text-slate-700 dark:text-neutral-300"
              >
                Ticket Price ($)
              </label>
              <input
                id="event-price"
                type="number"
                min="0"
                step="0.01"
                required
                value={ticketPrice}
                onChange={(e) => setTicketPrice(e.target.value)}
                className={MODAL_INPUT}
              />
            </div>

            <div>
              <label
                htmlFor="event-seats"
                className="block text-xs font-semibold text-slate-700 dark:text-neutral-300"
              >
                Seats Available
              </label>
              <input
                id="event-seats"
                type="number"
                min="0"
                step="1"
                required
                value={seatsAvailable}
                onChange={(e) => setSeatsAvailable(e.target.value)}
                className={MODAL_INPUT}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-[#262626]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.98] disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? "Saving..." : isEditing ? "Save Changes" : "Create Event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
