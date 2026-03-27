# Architecture

## Target Stack
- Frontend: Next.js (App Router), TypeScript
- Backend: FastAPI (Python), REST + OpenAPI
- Database: Postgres
- Async: background worker (Celery/RQ/Arq) + Redis (later, but plan for it)

## High-Level Components
- Next.js Web
  - Public event pages (only published/public events), organizer dashboard (behind auth), staff check-in UI.
  - Calls backend via HTTPS; uses SSR/ISR for public pages.
- FastAPI API
  - AuthN/AuthZ, business logic, validation, idempotency, OpenAPI schema.
- Postgres
  - Source of truth for events, schedule, attendees, tickets/RSVPs, check-ins.
- Worker (optional in MVP)
  - Waitlist promotion, email dispatch (later), scheduled tasks (expire holds).

## Key Principles
- Monolith-first: single FastAPI service with clear modules; split later if needed.
- Strong invariants: capacity cannot go negative; check-in is idempotent and audited.
- Read optimization: cacheable public endpoints; avoid N+1 with explicit joins.
- Multi-tenant ready: model `org_id` on all organizer-owned entities (even if single-org initially).

## AuthN/AuthZ
- AuthN (MVP): email magic link or passwordless + session cookie (or JWT for API clients).
- Roles
  - Organizer: full control of their org/events (create/update/publish).
  - Staff: limited to check-in + read-only attendee/ticket status for assigned events.
  - Attendee: read public event data; manage own RSVPs/tickets.
- AuthZ enforcement
  - Backend checks on every write; include `org_id` and `event_id` scoping.
  - Organizer-only create/update/publish; staff-only check-in endpoints.

## API (High-Level Contracts)
- Conventions
  - JSON over HTTPS; `Idempotency-Key` header for create/checkout/check-in writes.
  - Pagination: `?limit=&cursor=` for list endpoints.
  - Timestamps: ISO-8601 UTC; include `event_timezone` on event.

### Public
- `GET /events`
  - Lists public/published events only; supports keyword/date filters for discovery.
- `GET /events/{event_slug}`
  - Returns event details (name, dates, venue, policy, visibility) and summary counts.
- `GET /events/{event_id}/schedule`
  - Sessions grouped by day/track; includes last_updated for caching.

### Attendee
- `POST /events/{event_id}/rsvps`
  - Body: `{ "email", "name", "session_ids?": [], "quantity": 1 }`
  - Response: `{ "rsvp_id", "status": "confirmed|waitlisted", "qr_code_token" }`
- `POST /events/{event_id}/tickets`
  - Body: `{ "ticket_type_id", "quantity": 1, "seat_ids?": [] }`
  - Response: `{ "order_id", "status": "reserved|confirmed|waitlisted" }`
- `GET /me/orders` / `GET /me/rsvps`
- `POST /me/rsvps/{rsvp_id}:cancel` / `POST /me/orders/{order_id}:cancel`

### Organizer
- `POST /orgs/{org_id}/events`
- `PATCH /orgs/{org_id}/events/{event_id}`
- `POST /orgs/{org_id}/events/{event_id}/publish`
- `POST /orgs/{org_id}/events/{event_id}/sessions`
- `POST /orgs/{org_id}/events/{event_id}/ticket-types`
- `GET /orgs/{org_id}/events/{event_id}/attendees`

### Staff
- `POST /staff/events/{event_id}/checkins`
  - Body: `{ "code": "qr_or_short_code" }`
  - Response: `{ "result": "checked_in|already_checked_in|invalid|not_allowed", "attendee"?: {...} }`
- `GET /staff/events/{event_id}/stats`

## Core Data Models (Relational)
- `orgs`
  - id, name, created_at
- `users`
  - id, email (unique), name, created_at
- `memberships`
  - id, org_id, user_id, role ("organizer"|"staff"), status
- `events`
  - id, org_id, slug (unique), title, description, venue_name, address_json
  - start_at, end_at, timezone, status ("draft"|"published"|"archived"), is_public (bool, default true)
- `sessions`
  - id, event_id, title, description, track, room, start_at, end_at, capacity? (nullable)
- `ticket_types`
  - id, event_id, name, price_cents (nullable for free), currency, capacity, sale_start_at, sale_end_at
- `orders`
  - id, event_id, user_id? (nullable for guest), email, status ("reserved"|"confirmed"|"canceled"|"expired")
  - total_cents, currency, idempotency_key, created_at
- `tickets`
  - id, order_id, ticket_type_id, attendee_name, attendee_email, status ("active"|"void")
  - code (unique), seat_id? (nullable), created_at
- `rsvps`
  - id, event_id, user_id? (nullable), email, name, status ("confirmed"|"waitlisted"|"canceled")
  - quantity, code (unique), created_at
- `waitlist_entries`
  - id, event_id, kind ("rsvp"|"ticket_type"), ref_id (rsvp_id or ticket_type_id)
  - email, name, quantity, status ("waiting"|"offered"|"accepted"|"expired"|"canceled")
  - offer_expires_at, created_at
- `checkins`
  - id, event_id, code, checked_in_at, checked_in_by_user_id, source ("scan"|"manual")
  - Unique constraint: (event_id, code)
- Seat map (optional)
  - `seat_maps` (id, event_id, name, version, metadata_json)
  - `seats` (id, seat_map_id, label, section, row, number, status)

## Invariants & Concurrency
- Capacity
  - Use SQL transactions and row-level locks on `ticket_types` (and session capacity if used).
  - Enforce: `confirmed_count + reserved_count <= capacity`.
- Idempotency
  - Store `idempotency_key` per write; return prior result on retry.
- Check-in
  - Single check-in per (event, code) via unique index; return "already_checked_in" on conflict.

## Observability & Ops
- Logging: structured JSON logs with request_id, org_id, event_id (when present).
- Metrics: request latency, error rate, DB timings, check-in outcomes, waitlist promotions.
- Auditing: record staff actions (manual check-in, overrides) with actor and timestamp.

## Deployment (Initial)
- Single API service + Postgres; Next.js hosted separately or same platform.
- Migrations: Alembic; CI gate on migration + unit tests.
- Backups: daily Postgres backups; restore drill before V1 payments.
