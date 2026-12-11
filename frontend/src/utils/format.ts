export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatEventDateTime(iso: string): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function isEventStarted(iso: string): boolean {
  return new Date(iso).getTime() <= Date.now();
}

export function toLocalDateTimeInput(iso?: string): string {
  const date = iso ? new Date(iso) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export const EVENT_CATEGORIES = [
  "concert",
  "conference",
  "sports",
  "theatre",
  "workshop",
  "comedy",
] as const;

export function getCategoryStyles(category: string): string {
  switch (category.toLowerCase()) {
    case "concert":
      return "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-800/70";
    case "conference":
      return "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-800/70";
    case "sports":
      return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800/70";
    case "theatre":
      return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800/70";
    case "workshop":
      return "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800/70";
    case "comedy":
      return "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/70 dark:text-purple-300 dark:border-purple-800/70";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-neutral-800 dark:text-neutral-300 dark:border-neutral-700";
  }
}

export function getCategoryBannerStyles(category: string): {
  surface: string;
  accentText: string;
  patternColor: string;
} {
  switch (category.toLowerCase()) {
    case "concert":
      return {
        surface:
          "bg-indigo-50/90 border-indigo-100 dark:bg-indigo-950/35 dark:border-indigo-900/50",
        accentText: "text-indigo-600 dark:text-indigo-400",
        patternColor: "text-indigo-200/80 dark:text-indigo-800/40",
      };
    case "conference":
      return {
        surface: "bg-sky-50/90 border-sky-100 dark:bg-sky-950/35 dark:border-sky-900/50",
        accentText: "text-sky-600 dark:text-sky-400",
        patternColor: "text-sky-200/80 dark:text-sky-800/40",
      };
    case "sports":
      return {
        surface:
          "bg-emerald-50/90 border-emerald-100 dark:bg-emerald-950/35 dark:border-emerald-900/50",
        accentText: "text-emerald-600 dark:text-emerald-400",
        patternColor: "text-emerald-200/80 dark:text-emerald-800/40",
      };
    case "theatre":
      return {
        surface: "bg-rose-50/90 border-rose-100 dark:bg-rose-950/35 dark:border-rose-900/50",
        accentText: "text-rose-600 dark:text-rose-400",
        patternColor: "text-rose-200/80 dark:text-rose-800/40",
      };
    case "workshop":
      return {
        surface:
          "bg-amber-50/90 border-amber-100 dark:bg-amber-950/35 dark:border-amber-900/50",
        accentText: "text-amber-700 dark:text-amber-400",
        patternColor: "text-amber-200/80 dark:text-amber-800/40",
      };
    case "comedy":
      return {
        surface:
          "bg-purple-50/90 border-purple-100 dark:bg-purple-950/35 dark:border-purple-900/50",
        accentText: "text-purple-600 dark:text-purple-400",
        patternColor: "text-purple-200/80 dark:text-purple-800/40",
      };
    default:
      return {
        surface: "bg-slate-100 border-slate-200 dark:bg-neutral-800/70 dark:border-neutral-700",
        accentText: "text-slate-600 dark:text-neutral-300",
        patternColor: "text-slate-200 dark:text-neutral-700",
      };
  }
}
