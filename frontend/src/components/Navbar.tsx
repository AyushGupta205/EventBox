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

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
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
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md transition-colors duration-200 dark:border-neutral-800 dark:bg-[#1E1E1E]/95">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4 lg:gap-6">
            <button
              type="button"
              onClick={() => onTabChange("events")}
              className="flex items-center gap-2.5 rounded-xl text-left focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
                <Ticket className="h-5 w-5" />
              </span>
              <div>
                <span className="block text-base font-bold tracking-tight text-slate-900 sm:text-lg dark:text-neutral-100">
                  EventBox
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-neutral-400">
                  Live Box Office
                </span>
              </div>
            </button>

            <nav
              className="hidden items-center gap-1 rounded-xl border border-slate-200/70 bg-slate-100/90 p-1 md:flex dark:border-neutral-800 dark:bg-[#262626]"
              aria-label="Primary"
            >
              <button
                type="button"
                onClick={() => onTabChange("events")}
                aria-current={activeTab === "events" ? "page" : undefined}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none ${
                  activeTab === "events"
                    ? "bg-white text-indigo-700 shadow-xs dark:bg-[#121212] dark:text-indigo-300"
                    : "text-slate-600 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                }`}
              >
                <CalendarDays className="h-4 w-4" />
                Upcoming Events
              </button>
              <button
                type="button"
                onClick={() => onTabChange("bookings")}
                aria-current={activeTab === "bookings" ? "page" : undefined}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none ${
                  activeTab === "bookings"
                    ? "bg-white text-indigo-700 shadow-xs dark:bg-[#121212] dark:text-indigo-300"
                    : "text-slate-600 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                }`}
              >
                <Ticket className="h-4 w-4" />
                My Bookings
                {bookingsCount > 0 && (
                  <span className="ml-0.5 rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    {bookingsCount}
                  </span>
                )}
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {user.role === "admin" && (
              <button
                type="button"
                onClick={onCreateEvent}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none sm:px-3.5 sm:text-sm"
              >
                <Plus className="h-4 w-4" />
                <span>New Event</span>
              </button>
            )}

            <ThemeToggle />

            <div className="hidden items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 sm:flex dark:border-neutral-700 dark:bg-[#262626]">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-600/10 text-xs font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                {getInitials(user.name)}
              </span>
              <div className="max-w-[140px] text-left">
                <p className="truncate text-xs font-semibold text-slate-900 dark:text-neutral-100">
                  {user.name}
                </p>
                <p className="truncate text-[11px] text-slate-500 dark:text-neutral-400">
                  {user.email}
                </p>
              </div>
              {user.role === "admin" ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
                  <ShieldCheck className="h-3 w-3" />
                  Admin
                </span>
              ) : (
                <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                  Attendee
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onLogout}
              aria-label="Sign Out"
              title="Sign Out"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none sm:px-3 sm:text-sm dark:border-neutral-700 dark:bg-[#262626] dark:text-neutral-200 dark:hover:bg-neutral-700"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* Mobile/compact navigation tabs */}
        <nav
          className="mt-3 grid grid-cols-2 gap-1 rounded-xl border border-slate-200/70 bg-slate-100/90 p-1 md:hidden dark:border-neutral-800 dark:bg-[#262626]"
          aria-label="Mobile Primary"
        >
          <button
            type="button"
            onClick={() => onTabChange("events")}
            aria-current={activeTab === "events" ? "page" : undefined}
            className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
              activeTab === "events"
                ? "bg-white text-indigo-700 shadow-xs dark:bg-[#121212] dark:text-indigo-300"
                : "text-slate-600 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-neutral-100"
            }`}
          >
            <CalendarDays className="h-4 w-4" />
            Upcoming Events
          </button>
          <button
            type="button"
            onClick={() => onTabChange("bookings")}
            aria-current={activeTab === "bookings" ? "page" : undefined}
            className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
              activeTab === "bookings"
                ? "bg-white text-indigo-700 shadow-xs dark:bg-[#121212] dark:text-indigo-300"
                : "text-slate-600 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-neutral-100"
            }`}
          >
            <Ticket className="h-4 w-4" />
            My Bookings
            {bookingsCount > 0 && (
              <span className="ml-0.5 rounded-full bg-indigo-100 px-1.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                {bookingsCount}
              </span>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
