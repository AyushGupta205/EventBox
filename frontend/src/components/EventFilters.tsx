import { RotateCcw, Search } from "lucide-react";
import type { EventSearchFilters } from "../types";
import { EVENT_CATEGORIES } from "../utils/format";

interface EventFiltersProps {
  filters: EventSearchFilters;
  onChange: (next: EventSearchFilters) => void;
  onReset: () => void;
}

const INPUT_BASE =
  "w-full rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-neutral-700 dark:bg-[#181818] dark:text-neutral-100 dark:placeholder:text-neutral-500";

export function EventFilters({ filters, onChange, onReset }: EventFiltersProps) {
  const hasActiveFilters = Boolean(
    filters.name ||
      filters.venue ||
      (filters.category && filters.category !== "all") ||
      filters.startDate ||
      filters.endDate ||
      filters.minPrice ||
      filters.maxPrice
  );

  return (
    <section
      aria-label="Search and filter events"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition-colors duration-200 sm:p-5 dark:border-neutral-800 dark:bg-[#1E1E1E]"
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <label
            htmlFor="filter-name"
            className="mb-1 block text-xs font-semibold text-slate-600 dark:text-neutral-300"
          >
            Event Name
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400 dark:text-neutral-500" />
            <input
              id="filter-name"
              type="text"
              value={filters.name ?? ""}
              onChange={(e) => onChange({ ...filters, name: e.target.value })}
              placeholder="Search concerts, summits..."
              className={`${INPUT_BASE} py-2 pr-3 pl-9`}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="filter-venue"
            className="mb-1 block text-xs font-semibold text-slate-600 dark:text-neutral-300"
          >
            Venue
          </label>
          <input
            id="filter-venue"
            type="text"
            value={filters.venue ?? ""}
            onChange={(e) => onChange({ ...filters, venue: e.target.value })}
            placeholder="Arena, Hall..."
            className={`${INPUT_BASE} px-3 py-2`}
          />
        </div>

        <div>
          <label
            htmlFor="filter-category"
            className="mb-1 block text-xs font-semibold text-slate-600 dark:text-neutral-300"
          >
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category ?? "all"}
            onChange={(e) => onChange({ ...filters, category: e.target.value })}
            className={`${INPUT_BASE} px-3 py-2 capitalize`}
          >
            <option value="all">All Categories</option>
            {EVENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-min-price"
            className="mb-1 block text-xs font-semibold text-slate-600 dark:text-neutral-300"
          >
            Min Price ($)
          </label>
          <input
            id="filter-min-price"
            type="number"
            min="0"
            step="1"
            value={filters.minPrice ?? ""}
            onChange={(e) => onChange({ ...filters, minPrice: e.target.value })}
            placeholder="0"
            className={`${INPUT_BASE} px-3 py-2`}
          />
        </div>

        <div>
          <label
            htmlFor="filter-max-price"
            className="mb-1 block text-xs font-semibold text-slate-600 dark:text-neutral-300"
          >
            Max Price ($)
          </label>
          <input
            id="filter-max-price"
            type="number"
            min="0"
            step="1"
            value={filters.maxPrice ?? ""}
            onChange={(e) => onChange({ ...filters, maxPrice: e.target.value })}
            placeholder="500"
            className={`${INPUT_BASE} px-3 py-2`}
          />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-3 border-t border-slate-100 pt-3 dark:border-neutral-800">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label
              htmlFor="filter-start-date"
              className="mb-1 block text-xs font-semibold text-slate-600 dark:text-neutral-300"
            >
              From Date
            </label>
            <input
              id="filter-start-date"
              type="date"
              value={filters.startDate ?? ""}
              onChange={(e) => onChange({ ...filters, startDate: e.target.value })}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-neutral-700 dark:bg-[#181818] dark:text-neutral-100"
            />
          </div>
          <div>
            <label
              htmlFor="filter-end-date"
              className="mb-1 block text-xs font-semibold text-slate-600 dark:text-neutral-300"
            >
              To Date
            </label>
            <input
              id="filter-end-date"
              type="date"
              value={filters.endDate ?? ""}
              onChange={(e) => onChange({ ...filters, endDate: e.target.value })}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-neutral-700 dark:bg-[#181818] dark:text-neutral-100"
            />
          </div>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-[#262626] dark:hover:text-neutral-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear Filters
          </button>
        )}
      </div>
    </section>
  );
}
