import type {
  AuthResponse,
  BookingItem,
  EventItem,
  EventPayload,
  EventSearchFilters,
  User,
} from "../types";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "").trim().replace(/\/+$/, "");

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const detail =
      data && typeof data === "object" && "detail" in data
        ? Array.isArray(data.detail)
          ? data.detail.map((err: { msg?: string }) => err.msg ?? "Invalid input").join(", ")
          : String(data.detail)
        : `Request failed with status ${response.status}`;
    throw new ApiError(detail, response.status);
  }

  return data as T;
}

export const apiClient = {
  register(payload: { name: string; email: string; password: string }): Promise<AuthResponse> {
    return request<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  login(payload: { email: string; password: string }): Promise<AuthResponse> {
    return request<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  me(token: string): Promise<User> {
    return request<User>("/api/auth/me", { method: "GET" }, token);
  },

  listEvents(token: string): Promise<EventItem[]> {
    return request<EventItem[]>("/api/events", { method: "GET" }, token);
  },

  searchEvents(token: string, filters: EventSearchFilters): Promise<EventItem[]> {
    const params = new URLSearchParams();
    if (filters.name?.trim()) params.set("name", filters.name.trim());
    if (filters.venue?.trim()) params.set("venue", filters.venue.trim());
    if (filters.category && filters.category !== "all") params.set("category", filters.category);
    if (filters.startDate) params.set("startDate", new Date(filters.startDate).toISOString());
    if (filters.endDate) {
      const end = new Date(filters.endDate);
      end.setHours(23, 59, 59, 999);
      params.set("endDate", end.toISOString());
    }
    if (filters.minPrice !== undefined && filters.minPrice !== "") {
      params.set("minPrice", filters.minPrice);
    }
    if (filters.maxPrice !== undefined && filters.maxPrice !== "") {
      params.set("maxPrice", filters.maxPrice);
    }
    const qs = params.toString();
    return request<EventItem[]>(`/api/events/search${qs ? `?${qs}` : ""}`, { method: "GET" }, token);
  },

  createEvent(token: string, payload: EventPayload): Promise<EventItem> {
    return request<EventItem>(
      "/api/events",
      { method: "POST", body: JSON.stringify(payload) },
      token
    );
  },

  updateEvent(token: string, eventId: number, payload: EventPayload): Promise<EventItem> {
    return request<EventItem>(
      `/api/events/${eventId}`,
      { method: "PUT", body: JSON.stringify(payload) },
      token
    );
  },

  deleteEvent(token: string, eventId: number): Promise<void> {
    return request<void>(`/api/events/${eventId}`, { method: "DELETE" }, token);
  },

  addSeats(token: string, eventId: number, seats: number): Promise<EventItem> {
    return request<EventItem>(
      `/api/events/${eventId}/add-seats`,
      { method: "POST", body: JSON.stringify({ seats }) },
      token
    );
  },

  bookTickets(token: string, eventId: number, tickets: number): Promise<BookingItem> {
    return request<BookingItem>(
      `/api/events/${eventId}/book`,
      { method: "POST", body: JSON.stringify({ tickets }) },
      token
    );
  },

  listMyBookings(token: string): Promise<BookingItem[]> {
    return request<BookingItem[]>("/api/bookings/me", { method: "GET" }, token);
  },

  cancelBooking(token: string, bookingId: number): Promise<BookingItem> {
    return request<BookingItem>(
      `/api/bookings/${bookingId}/cancel`,
      { method: "POST" },
      token
    );
  },
};
