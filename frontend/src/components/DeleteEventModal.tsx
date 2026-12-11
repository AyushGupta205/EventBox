import { useState } from "react";
import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";
import { useEscapeKey } from "../hooks/useEscapeKey";
import type { EventItem } from "../types";

interface DeleteEventModalProps {
  event: EventItem;
  onClose: () => void;
  onConfirm: (event: EventItem) => Promise<void>;
}

export function DeleteEventModal({ event, onClose, onConfirm }: DeleteEventModalProps) {
  const [submitting, setSubmitting] = useState(false);

  useEscapeKey(onClose);

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      await onConfirm(event);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-event-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs dark:bg-black/75"
    >
      <div className="animate-modal-in w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-neutral-800 dark:bg-[#1E1E1E]">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="delete-event-title"
                className="text-lg font-bold text-slate-900 dark:text-neutral-100"
              >
                Delete Event
              </h2>
              <p className="font-mono text-xs text-slate-500 dark:text-neutral-400">
                {event.eventCode}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close delete dialog"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none dark:text-neutral-400 dark:hover:bg-[#262626] dark:hover:text-neutral-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-neutral-300">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-slate-900 dark:text-neutral-100">{event.name}</span>?
          Any associated bookings for this event will also be removed.
        </p>

        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-[#262626]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={handleConfirm}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 active:scale-[0.98] disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
            {submitting ? "Deleting..." : "Delete Event"}
          </button>
        </div>
      </div>
    </div>
  );
}
