import { FormEvent, useState } from "react";
import {
  ArrowRight,
  CalendarCheck2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
  Ticket,
} from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

interface AuthScreenProps {
  onLogin: (email: string, password: string) => Promise<void>;
  onRegister: (name: string, email: string, password: string) => Promise<void>;
}

export function AuthScreen({ onLogin, onRegister }: AuthScreenProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleModeSwitch = (nextMode: "login" | "register") => {
    setMode(nextMode);
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === "register" && !name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "login") {
        await onLogin(email.trim(), password);
      } else {
        await onRegister(name.trim(), email.trim(), password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] px-4 py-6 transition-colors duration-200 sm:px-6 sm:py-10 lg:px-8 dark:bg-[#121212]">
      <div className="mx-auto mb-6 flex max-w-6xl items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <Ticket className="h-5 w-5" />
          </span>
          <div>
            <span className="block text-base font-bold tracking-tight text-slate-900 dark:text-neutral-100">
              EventBox
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-neutral-400">
              Live Box Office
            </span>
          </div>
        </div>
        <ThemeToggle />
      </div>

      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-6 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
            Real-Time Event Ticketing & Seat Management
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.1] dark:text-neutral-100">
              Discover live experiences, reserve seats in seconds.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-slate-600 dark:text-neutral-400">
              Browse upcoming concerts, conferences, sports finals, and theatre premieres. Book
              verified tickets with atomic seat locking and flexible cancellation before showtime.
            </p>
          </div>

          {/* Decorative architectural ticket pass illustration */}
          <div
            aria-hidden="true"
            className="hidden rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm sm:block dark:border-neutral-800 dark:bg-[#1E1E1E]"
          >
            <div className="flex items-center justify-between gap-4 border-b border-dashed border-slate-200 pb-3.5 dark:border-neutral-700">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                  <Ticket className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    EventBox Digital Pass
                  </p>
                  <p className="text-sm font-bold text-slate-900 dark:text-neutral-100">
                    Atomic Reservation · Locked Pricing
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified
              </span>
            </div>
            <div className="mt-3.5 flex items-center justify-between gap-4 text-xs text-slate-500 dark:text-neutral-400">
              <div className="flex items-center gap-4">
                <span>Real-Time Inventory</span>
                <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-neutral-600" />
                <span>Zero Overselling</span>
                <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-neutral-600" />
                <span>Instant Seat Return</span>
              </div>
              <div className="flex items-center gap-0.5 opacity-60">
                <span className="h-4 w-0.5 rounded-full bg-slate-400 dark:bg-neutral-500" />
                <span className="h-4 w-1 rounded-full bg-slate-400 dark:bg-neutral-500" />
                <span className="h-4 w-0.5 rounded-full bg-slate-400 dark:bg-neutral-500" />
                <span className="h-4 w-1.5 rounded-full bg-slate-400 dark:bg-neutral-500" />
                <span className="h-4 w-0.5 rounded-full bg-slate-400 dark:bg-neutral-500" />
                <span className="h-4 w-1 rounded-full bg-slate-400 dark:bg-neutral-500" />
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition hover:border-indigo-200 dark:border-neutral-800 dark:bg-[#1E1E1E] dark:hover:border-indigo-900">
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
                <Lock className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-neutral-100">
                Instant Seat Locking
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-neutral-400">
                Transactional reservations prevent overselling and lock ticket prices at booking
                time.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition hover:border-emerald-200 dark:border-neutral-800 dark:bg-[#1E1E1E] dark:hover:border-emerald-900">
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400">
                <CalendarCheck2 className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-neutral-100">
                Flexible Cancellations
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-neutral-400">
                Cancel confirmed bookings anytime prior to event start and release seats
                automatically.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-8 dark:border-neutral-800 dark:bg-[#1E1E1E] dark:shadow-black/50">
            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-neutral-100">
                  {mode === "login" ? "Welcome back" : "Create your account"}
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-neutral-400">
                  {mode === "login"
                    ? "Sign in to browse events and manage bookings."
                    : "Register to reserve seats for upcoming live events."}
                </p>
              </div>
            </div>

            <div
              role="tablist"
              aria-label="Authentication mode"
              className="mb-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-xs font-semibold dark:bg-[#262626]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                onClick={() => handleModeSwitch("login")}
                className={`rounded-lg py-2 transition focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none ${
                  mode === "login"
                    ? "bg-white text-slate-900 shadow-xs dark:bg-[#121212] dark:text-neutral-100"
                    : "text-slate-600 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-neutral-200"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "register"}
                onClick={() => handleModeSwitch("register")}
                className={`rounded-lg py-2 transition focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none ${
                  mode === "register"
                    ? "bg-white text-slate-900 shadow-xs dark:bg-[#121212] dark:text-neutral-100"
                    : "text-slate-600 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-neutral-200"
                }`}
              >
                Register
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-300"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="block text-sm font-medium text-slate-700 dark:text-neutral-300"
                  >
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-neutral-700 dark:bg-[#181818] dark:text-neutral-100 dark:placeholder:text-neutral-500"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-sm font-medium text-slate-700 dark:text-neutral-300"
                >
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-neutral-700 dark:bg-[#181818] dark:text-neutral-100 dark:placeholder:text-neutral-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="auth-password"
                    className="block text-sm font-medium text-slate-700 dark:text-neutral-300"
                  >
                    Password
                  </label>
                  {mode === "register" && (
                    <span className="text-[11px] text-slate-400 dark:text-neutral-500">
                      Min. 8 characters
                    </span>
                  )}
                </div>
                <div className="relative mt-1.5">
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    minLength={mode === "register" ? 8 : 1}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === "register" ? "At least 8 characters" : "Enter password"}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-10 pl-3.5 text-sm text-slate-900 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-neutral-700 dark:bg-[#181818] dark:text-neutral-100 dark:placeholder:text-neutral-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 transition hover:text-slate-600 focus-visible:text-indigo-600 focus-visible:outline-none dark:text-neutral-500 dark:hover:text-neutral-300"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-offset-[#1E1E1E]"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Please wait...</span>
                  </>
                ) : (
                  <>
                    <span>{mode === "login" ? "Sign In" : "Create Account"}</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
