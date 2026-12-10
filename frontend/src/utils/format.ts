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
      return "bg-indigo-50 text-indigo-700 border-indigo-200";
    case "conference":
      return "bg-sky-50 text-sky-700 border-sky-200";
    case "sports":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "theatre":
      return "bg-rose-50 text-rose-700 border-rose-200";
    case "workshop":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "comedy":
      return "bg-purple-50 text-purple-700 border-purple-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}
