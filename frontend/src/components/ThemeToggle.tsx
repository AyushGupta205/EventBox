import { Moon, Sun } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div
      role="group"
      aria-label="Theme mode"
      className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100 p-0.5 dark:border-neutral-700 dark:bg-[#262626]"
    >
      <button
        type="button"
        onClick={() => setTheme("light")}
        aria-label="Switch to Light Mode"
        aria-pressed={!isDark}
        title="Light Mode"
        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none ${
          !isDark
            ? "bg-white text-slate-900 shadow-xs"
            : "text-neutral-400 hover:text-neutral-100"
        }`}
      >
        <Sun className="h-3.5 w-3.5 text-amber-500" />
        <span className="hidden md:inline">Light</span>
      </button>
      <button
        type="button"
        onClick={() => setTheme("dark")}
        aria-label="Switch to Dark Mode"
        aria-pressed={isDark}
        title="Dark Mode"
        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none ${
          isDark
            ? "bg-[#121212] text-neutral-100 shadow-xs"
            : "text-slate-600 hover:text-slate-900"
        }`}
      >
        <Moon className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400" />
        <span className="hidden md:inline">Dark</span>
      </button>
    </div>
  );
}
