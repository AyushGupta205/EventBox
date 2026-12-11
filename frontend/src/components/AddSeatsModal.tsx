import { FormEvent, useState } from "react";
import { Loader2, PlusCircle, X } from "lucide-react";
import { useEscapeKey } from "../hooks/useEscapeKey";
import type { EventItem } from "../types";

interface AddSeatsModalProps {
  event: EventItem;
  onClose: () => void;
  onConfirm: (eventId: number, seats: number) => Promise<void>;
}

export function AddSeatsModal({ event, onClose, onConfirm }: AddSeatsModalProps) {
  const [seats, setSeats] = useState(25);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEscapeKey(onClose);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!Number.isInteger(seats) || seats < 1) {
      setError("Please enter a whole number of at least 1 seat.");
      return;
    }

    setSubmitting(true);
    try {
      await onConfirm(event.id, seats);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add seats");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-seats-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs dark:bg-black/75"
    >
      <div className="animate-modal-in w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-neutral-800 dark:bg-[#1E1E1E]">
        <div className="flex items-center justify-between">
          <h2 id="add-seats-title" className="text-lg font-bold text-slate-900 dark:text-neutral-100">
            Add Seats
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close add seats dialog"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none dark:text-neutral-400 dark:hover:bg-[#262626] dark:hover:text-neutral-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-2 text-sm text-slate-600 dark:text-neutral-400">
          Adding capacity to{" "}
          <span className="font-semibold text-slate-900 dark:text-neutral-100">{event.name}</span>{" "}
          (currently {event.seatsAvailable} available).
        </p>

        {error && (
          <div
            role="alert"
            className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-300"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="seats-to-add"
              className="block text-xs font-semibold text-slate-700 dark:text-neutral-300"
            >
              Additional Seats
            </label>
            <input
              id="seats-to-add"
              type="number"
              min={1}
              step={1}
              required
              value={seats}
              onChange={(e) => setSeats(Number.parseInt(e.target.value, 10) || 1)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-neutral-700 dark:bg-[#181818] dark:text-neutral-100"
            />
          </div>

          <div className="flex justify-end gap-2">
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <PlusCircle className="h-4 w-4" />
              )}
              {submitting ? "Adding..." : "Add Seats"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
