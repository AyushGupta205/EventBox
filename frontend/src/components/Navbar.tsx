import { CalendarDays, LogOut, Plus, ShieldCheck, Ticket } from "lucide-react";
import type { User } from "../types";
import { ThemeToggle } from "./ThemeToggle";

export type ActiveTab = "events" | "bookings";

interface NavbarProps {
  user: User;
  activeTab: ActiveTab;
  bookingsCount: number;
  onTabChange: (tab: ActiveTab) => void;
  onCreateEvent: () => void;
  onLogout: () => void;
}

export function Navbar({
  user,
  activeTab,
  bookingsCount,
  onTabChange,
  onCreateEvent,
  onLogout,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md transition-colors duration-200 dark:border-neutral-800 dark:bg-[#1E1E1E]/95">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <button
            type="button"
            onClick={() => onTabChange("events")}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <Ticket className="h-5 w-5" />
            </span>
            <div>
              <span className="block text-lg font-bold tracking-tight text-slate-900 dark:text-neutral-100">
                EventBox
              </span>
              <span className="block text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                Live Box Office
              </span>
            </div>
          </button>

          <nav
            className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-[#262626]"
            aria-label="Primary"
          >
            <button
              type="button"
              onClick={() => onTabChange("events")}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                activeTab === "events"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-[#121212] dark:text-neutral-100"
                  : "text-slate-600 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-neutral-100"
              }`}
            >
              <CalendarDays className="h-4 w-4" />
              Upcoming Events
            </button>
            <button
              type="button"
              onClick={() => onTabChange("bookings")}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                activeTab === "bookings"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-[#121212] dark:text-neutral-100"
                  : "text-slate-600 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-neutral-100"
              }`}
            >
              <Ticket className="h-4 w-4" />
              My Bookings
              {bookingsCount > 0 && (
                <span className="ml-0.5 rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                  {bookingsCount}
                </span>
              )}
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {user.role === "admin" && (
            <button
              type="button"
              onClick={onCreateEvent}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              New Event
            </button>
          )}

          <ThemeToggle />

          <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 sm:flex dark:border-neutral-700 dark:bg-[#262626]">
            <div className="text-right">
              <p className="text-xs font-semibold text-slate-900 dark:text-neutral-100">
                {user.name}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-neutral-400">{user.email}</p>
            </div>
            {user.role === "admin" ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin
              </span>
            ) : (
              <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                Attendee
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-neutral-700 dark:bg-[#262626] dark:text-neutral-200 dark:hover:bg-neutral-700"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
