const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api";

export type Event = {
  id: number;
  org_id: number;
  title: string;
  description: string | null;
  starts_at: string;
  ends_at: string;
  capacity: number;
  cover_url: string | null;
  is_public: boolean;
  created_at: string;
};

export type RSVP = {
  id: number;
  event_id: number;
  user_id: number;
  status: "confirmed" | "waitlisted";
  created_at: string;
};

export type Ticket = {
  id: number;
  order_id: number;
  event_id: number;
  user_id: number;
  ticket_type_id: number | null;
  code: string;
  status: string;
  checked_in_at: string | null;
  created_at: string;
};

export type FreeOrder = {
  id: number;
  user_id: number | null;
  event_id: number;
  status: string;
  total_cents: number;
  created_at: string;
  tickets: Ticket[];
};

export type Checkin = {
  id: number;
  ticket_id: number;
  session_id: number | null;
  staff_user_id: number | null;
  notes: string | null;
  checked_in_at: string;
};

type RequestInitWithBody = Omit<RequestInit, "body"> & {
  body?: Record<string, unknown>;
};

async function apiRequest<T>(
  path: string,
  init?: RequestInitWithBody
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    },
    body: init?.body ? JSON.stringify(init.body) : undefined
  });

  if (!response.ok) {
    let message = "Request failed";
    try {
      const payload = (await response.json()) as { detail?: string };
      if (payload.detail) {
        message = payload.detail;
      }
    } catch {
      // Keep fallback message if response body is not JSON.
    }
    throw new Error(`${message} (${response.status})`);
  }

  return (await response.json()) as T;
}

export async function getEvents(params?: { search?: string; from?: string; to?: string }): Promise<Event[]> {
  const query = new URLSearchParams();
  if (params?.search) query.set("search", params.search);
  if (params?.from) query.set("from_date", params.from);
  if (params?.to) query.set("to_date", params.to);
  const qs = query.toString();

  return apiRequest<Event[]>(qs ? `/events?${qs}` : "/events", {
    method: "GET",
    cache: "no-store"
  });
}

export async function createEvent(payload: {
  org_id: number;
  organizer_user_id: number;
  title: string;
  description?: string;
  starts_at: string;
  ends_at: string;
  capacity: number;
}): Promise<Event> {
  return apiRequest<Event>("/events", {
    method: "POST",
    body: payload
  });
}

export async function createRsvp(payload: {
  event_id: number;
  user_id: number;
}): Promise<RSVP> {
  return apiRequest<RSVP>("/rsvps", {
    method: "POST",
    body: payload
  });
}

export async function createFreeOrder(payload: {
  event_id: number;
  user_id?: number | null;
  quantity: number;
  first_name: string;
  last_name: string;
  email: string;
}): Promise<FreeOrder> {
  return apiRequest<FreeOrder>("/orders/free", {
    method: "POST",
    body: payload
  });
}

export async function checkIn(payload: {
  code: string;
  session_id?: number;
  staff_user_id?: number;
  notes?: string;
}): Promise<Checkin> {
  return apiRequest<Checkin>("/checkins", {
    method: "POST",
    body: payload
  });
}
