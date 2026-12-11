import {
  Calendar,
  Drama,
  Laugh,
  MapPin,
  Mic2,
  Music,
  Pencil,
  PlusCircle,
  Sparkles,
  Ticket,
  Trash2,
  Trophy,
  Users,
  Wrench,
} from "lucide-react";
import type { EventItem } from "../types";
import {
  formatCurrency,
  formatEventDateTime,
  getCategoryBannerStyles,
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

function CategoryIcon({ category, className }: { category: string; className?: string }) {
  switch (category.toLowerCase()) {
    case "concert":
      return <Music className={className} />;
    case "conference":
      return <Mic2 className={className} />;
    case "sports":
      return <Trophy className={className} />;
    case "theatre":
      return <Drama className={className} />;
    case "workshop":
      return <Wrench className={className} />;
    case "comedy":
      return <Laugh className={className} />;
    default:
      return <Sparkles className={className} />;
  }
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
  const banner = getCategoryBannerStyles(event.category);

  return (
    <article
      className={`group flex h-full flex-col justify-between overflow-hidden rounded-2xl border bg-white shadow-2xs transition duration-200 hover:-translate-y-0.5 hover:shadow-lg dark:bg-[#1E1E1E] dark:hover:shadow-black/40 ${
        bookingDisabled
          ? "border-slate-200/80 opacity-90 dark:border-neutral-800/80"
          : "border-slate-200/90 hover:border-indigo-200 dark:border-neutral-800 dark:hover:border-indigo-900/70"
      }`}
    >
      <div>
        {/* Category visual banner */}
        <div className={`relative border-b px-5 py-3.5 ${banner.surface}`}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/85 shadow-2xs dark:bg-[#121212]/80">
                <CategoryIcon category={event.category} className={`h-4 w-4 ${banner.accentText}`} />
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${getCategoryStyles(
                  event.category
                )}`}
              >
                {event.category}
              </span>
            </div>

            <span className="rounded-md bg-white/80 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600 shadow-2xs dark:bg-[#121212]/80 dark:text-neutral-300">
              {event.eventCode}
            </span>
          </div>
        </div>

        <div className="p-5 pb-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg font-bold leading-snug text-slate-900 transition-colors group-hover:text-indigo-700 dark:text-neutral-100 dark:group-hover:text-indigo-300">
              {event.name}
            </h3>
          </div>

          <div className="mt-3.5 space-y-2 text-sm text-slate-600 dark:text-neutral-300">
            <div className="flex items-center gap-2.5">
              <Calendar className="h-4 w-4 shrink-0 text-indigo-500 dark:text-indigo-400" />
              <span className="truncate">{formatEventDateTime(event.dateTime)}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 shrink-0 text-indigo-500 dark:text-indigo-400" />
              <span className="truncate">{event.venue}</span>
            </div>
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <div className="flex items-center gap-2.5">
                <Users className="h-4 w-4 shrink-0 text-indigo-500 dark:text-indigo-400" />
                {started ? (
                  <span className="font-semibold text-slate-500 dark:text-neutral-400">
                    Event started
                  </span>
                ) : soldOut ? (
                  <span className="font-semibold text-rose-600 dark:text-rose-400">Sold out</span>
                ) : event.seatsAvailable <= 15 ? (
                  <span className="font-semibold text-amber-600 dark:text-amber-400">
                    Only {event.seatsAvailable} seats left
                  </span>
                ) : (
                  <span>{event.seatsAvailable} seats available</span>
                )}
              </div>

              {!started && !soldOut && event.seatsAvailable <= 15 && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
                  Low Stock
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="p-5 pt-4">
        <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-neutral-800">
          <div>
            <span className="block text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-neutral-500">
              Ticket Price
            </span>
            <span className="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-neutral-100">
              {formatCurrency(event.ticketPrice)}
            </span>
          </div>

          <button
            type="button"
            disabled={bookingDisabled}
            onClick={() => onBook(event)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none ${
              bookingDisabled
                ? "cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400 dark:border-neutral-800 dark:bg-neutral-800/80 dark:text-neutral-500"
                : "bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 active:scale-[0.98]"
            }`}
          >
            <Ticket className="h-4 w-4" />
            {started ? "Event Started" : soldOut ? "Sold Out" : "Book"}
          </button>
        </div>

        {isAdmin && (
          <div className="mt-3.5 flex flex-wrap items-center justify-end gap-2 border-t border-dashed border-slate-200 pt-3 dark:border-neutral-800">
            <button
              type="button"
              onClick={() => onAddSeats(event)}
              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 active:scale-[0.98] dark:border-emerald-900/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Add Seats
            </button>
            <button
              type="button"
              onClick={() => onEdit(event)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 active:scale-[0.98] dark:border-neutral-700 dark:bg-[#262626] dark:text-neutral-200 dark:hover:bg-neutral-700"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete(event)}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 active:scale-[0.98] dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900/60"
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
