import { Pencil, PlusCircle, Trash2 } from "lucide-react";
import type { EventItem } from "../types";
import { formatCurrency, formatEventDateTime, getCategoryStyles } from "../utils/format";

interface AdminEventsTableProps {
  events: EventItem[];
  onEdit: (event: EventItem) => void;
  onAddSeats: (event: EventItem) => void;
  onDelete: (event: EventItem) => void;
}

export function AdminEventsTable({
  events,
  onEdit,
  onAddSeats,
  onDelete,
}: AdminEventsTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs dark:border-neutral-800 dark:bg-[#1E1E1E]">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-neutral-800">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-[#262626] dark:text-neutral-400">
            <tr>
              <th scope="col" className="px-4 py-3.5">
                Code
              </th>
              <th scope="col" className="px-4 py-3.5">
                Event
              </th>
              <th scope="col" className="px-4 py-3.5">
                Date & Venue
              </th>
              <th scope="col" className="px-4 py-3.5">
                Price
              </th>
              <th scope="col" className="px-4 py-3.5">
                Seats
              </th>
              <th scope="col" className="px-4 py-3.5 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-neutral-800">
            {events.map((event) => {
              const soldOut = event.seatsAvailable <= 0;
              return (
                <tr
                  key={event.id}
                  className="transition-colors hover:bg-slate-50/70 dark:hover:bg-[#262626]/60"
                >
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-slate-600 dark:text-neutral-300">
                    {event.eventCode}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-semibold text-slate-900 dark:text-neutral-100">
                      {event.name}
                    </div>
                    <span
                      className={`mt-1 inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold capitalize ${getCategoryStyles(
                        event.category
                      )}`}
                    >
                      {event.category}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-neutral-300">
                    <div className="font-medium">{formatEventDateTime(event.dateTime)}</div>
                    <div className="text-slate-500 dark:text-neutral-400">{event.venue}</div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-bold tabular-nums text-slate-900 dark:text-neutral-100">
                    {formatCurrency(event.ticketPrice)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    {soldOut ? (
                      <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                        Sold out
                      </span>
                    ) : (
                      <span className="font-semibold tabular-nums text-slate-700 dark:text-neutral-200">
                        {event.seatsAvailable}
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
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
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
