import { Calendar, MapPin, Pencil, PlusCircle, Ticket, Trash2, Users } from "lucide-react";
import type { EventItem } from "../types";
import {
  formatCurrency,
  formatEventDateTime,
  getCategoryStyles,
  isEventStarted,
} from "../utils/format";

interface EventCardProps {
  event: EventItem;
  isAdmin: boolean;
  onBook: (event: EventItem) => void;
  onEdit: (event: EventItem) => void;
  onAddSeats: (event: EventItem) => void;
  onDelete: (event: EventItem) => void;
}

export function EventCard({
  event,
  isAdmin,
  onBook,
  onEdit,
  onAddSeats,
  onDelete,
}: EventCardProps) {
  const started = isEventStarted(event.dateTime);
  const soldOut = event.seatsAvailable <= 0;
  const bookingDisabled = started || soldOut;

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition hover:-translate-y-0.5 hover:shadow-md dark:border-neutral-800 dark:bg-[#1E1E1E] dark:hover:border-neutral-700">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${getCategoryStyles(
              event.category
            )}`}
          >
            {event.category}
          </span>
          <span className="font-mono text-xs font-medium text-slate-400 dark:text-neutral-500">
            {event.eventCode}
          </span>
        </div>

        <h3 className="mt-3 text-lg font-bold leading-snug text-slate-900 dark:text-neutral-100">
          {event.name}
        </h3>

        <div className="mt-3 space-y-1.5 text-sm text-slate-600 dark:text-neutral-300">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-indigo-500 dark:text-indigo-400" />
            <span>{formatEventDateTime(event.dateTime)}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-indigo-500 dark:text-indigo-400" />
            <span>{event.venue}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-indigo-500 dark:text-indigo-400" />
            {soldOut ? (
              <span className="font-semibold text-rose-600 dark:text-rose-400">Sold out</span>
            ) : event.seatsAvailable <= 15 ? (
              <span className="font-semibold text-amber-600 dark:text-amber-400">
                Only {event.seatsAvailable} seats left
              </span>
            ) : (
              <span>{event.seatsAvailable} seats available</span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4 dark:border-neutral-800">
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="block text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-neutral-500">
              Ticket Price
            </span>
            <span className="text-xl font-extrabold tabular-nums text-slate-900 dark:text-neutral-100">
              {formatCurrency(event.ticketPrice)}
            </span>
          </div>

          <button
            type="button"
            disabled={bookingDisabled}
            onClick={() => onBook(event)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              bookingDisabled
                ? "cursor-not-allowed bg-slate-100 text-slate-400 dark:bg-neutral-800 dark:text-neutral-500"
                : "bg-indigo-600 text-white shadow-xs hover:bg-indigo-700"
            }`}
          >
            <Ticket className="h-4 w-4" />
            {started ? "Event Started" : soldOut ? "Sold Out" : "Book"}
          </button>
        </div>

        {isAdmin && (
          <div className="mt-3 flex items-center justify-end gap-2 border-t border-dashed border-slate-200 pt-3 dark:border-neutral-800">
            <button
              type="button"
              onClick={() => onAddSeats(event)}
              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-900/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Add Seats
            </button>
            <button
              type="button"
              onClick={() => onEdit(event)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-neutral-700 dark:bg-[#262626] dark:text-neutral-200 dark:hover:bg-neutral-700"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete(event)}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900/60"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
