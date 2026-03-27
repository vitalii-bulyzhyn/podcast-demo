# Implementation Plan (FastAPI + Postgres + Next.js)

This repo currently contains product/architecture notes (`Agnts.md`, `Architecture.md`, `product.md`). This plan proposes a practical repo shape and an MVP delivery sequence for: **events, schedule, RSVP/ticketing (free), waitlist, staff check-in**; with optional later add-ons (payments, emails).

## Folder Layout (Proposed)

```
backend/
  app/
    main.py                    # FastAPI app + router mounting
    core/                      # settings, logging, ids, time, errors
    db/                        # SQLAlchemy models, session, repositories
    auth/                      # sessions, magic-link (MVP), RBAC
    orgs/                      # org + membership
    events/                    # event lifecycle + public read model
    schedule/                  # sessions/agenda
    ticketing/                 # ticket types, orders, tickets, capacity locks
    rsvps/                     # RSVP flow (if separate from ticketing)
    waitlist/                  # waitlist state machine + promotion
    checkin/                   # code verification, idempotent check-in
    audit/                     # append-only staff actions
    api/                       # routers (v1), dependencies, schemas
  alembic/                     # migrations
  tests/
  pyproject.toml
  README.md

frontend/
  src/
    app/                       # Next.js App Router routes
    components/
    lib/                       # api client, hooks, auth helpers
    styles/
  package.json
  next.config.js
  tsconfig.json

docs/
  product.md
  Architecture.md
  Agnts.md
  ImplementationPlan.md

infra/
  docker-compose.yml           # Postgres (MVP), optional Redis (later)
  backend.Dockerfile
  frontend.Dockerfile
  scripts/                     # db init, seed, local dev helpers

.github/workflows/
  ci.yml
```

Notes: monolith-first (single FastAPI service) with module boundaries aligned to `Agnts.md`; include `org_id` on organizer-owned entities from day one.

## Tooling

### Backend (FastAPI)
- Python: **3.12**
- Dependency management: **Poetry** (or `pip-tools` if preferred; pick one and standardize)
- Formatting/lint: `ruff` (+ `ruff format`); type-check: `mypy` (phase in once stable)
- Tests: `pytest` + `httpx` (API tests) + `pytest-asyncio`
- DB: SQLAlchemy 2.x + Alembic, `psycopg` (psycopg3)

Suggested commands (via `make` or `poetry run`): dev (`uvicorn ... --reload`), lint/fmt (`ruff`), test (`pytest`), migrate (`alembic upgrade head`).

### Frontend (Next.js)
- Node: **20 LTS**
- Package manager: `pnpm` (recommended) or `npm` (fine); pick one
- Lint/format/test: `eslint`, `prettier`, `tsc --noEmit`, plus `playwright` (E2E) and/or `vitest`

Suggested `package.json` scripts:
- `dev`, `build`, `start`, `lint`, `typecheck`, plus `test`/`e2e` if included

## DB + Migrations (Alembic)

### Approach
- Use Alembic for all schema evolution; no manual SQL applied outside migrations.
- Enforce invariants with constraints/indexes (unique codes, idempotency key uniqueness, check-in uniqueness) and transactional row locks for capacity (see `Architecture.md`).
- Prefer explicit, backwards-compatible migrations; keep destructive changes for planned windows.

### Local DB setup (recommended)
- `infra/docker-compose.yml` runs Postgres (and optional Redis later).
- Env vars (backend): `DATABASE_URL=...`, `ENV=local`, `SECRET_KEY=...`

Bootstrap steps (dev):
1. Start Postgres: `docker compose -f infra/docker-compose.yml up -d db`
2. Run migrations: `cd backend && alembic upgrade head`
3. (Optional) Seed: create an org + organizer user for the dashboard.

## Milestones (MVP then Later)

### Milestone 0: Repo + Dev Environment
- Backend: scaffold FastAPI app, settings/logging/errors, SQLAlchemy+Alembic, auth skeleton (sessions + RBAC).
- Frontend: scaffold Next.js App Router, API client wrapper, base layout + routes for Public/Organizer/Staff.

### Milestone 1: Orgs + Events (Draft/Publish)
- Backend: core models (`orgs/users/memberships/events`), organizer CRUD + publish, public `GET /events` (public-only list) + `GET /events/{slug}` (cache-friendly).
- Frontend: organizer event create/edit/publish + list (behind organizer auth); public event landing with CTA and cards.

### Milestone 2: Schedule (Sessions/Agenda)
- Backend: `sessions` model + conflict validation; organizer CRUD; public schedule endpoint.
- Frontend: sessions editor + agenda preview; public schedule page with filters.

### Milestone 3: RSVP + Waitlist (Free)
- Backend: RSVP + waitlist models/state machine; idempotent RSVP create; in-request promotions (worker later); attendee "my RSVPs" + cancel.
- Frontend: RSVP form + confirmation; manage RSVP page; waitlist states in UI.

### Milestone 4: Ticketing (Free ticket types) + Check-in (Staff)
- Backend: free ticket types + orders/tickets; idempotent checkout with row locks; staff check-in + audit; organizer attendee list/export.
- Frontend: organizer ticket type UI; attendee checkout + order view; staff check-in + stats.

### Milestone 5: Hardening + Ops
- Backend: observability, rate limits/abuse controls, expand audit coverage.
- Frontend: loading/error/empty states, basic a11y, print-friendly codes.

### Later (Optional)
- Payments (Stripe): paid ticket types, reservation expiry agent, refunds, webhooks.
- Emails: confirmation, waitlist offers, schedule change notifications with dedupe keys.
- Background jobs: Redis + worker (Arq/RQ/Celery) for expiry/promotion/notifications.
- Seat maps: seat selection + per-seat capacity; avoid in MVP unless required.
- Discovery polish: Meetup-like homepage cards, keyword/date filters, featured sample events.

## API Surface Checklist (FastAPI Routers)

Priority key: P0 (MVP critical), P1 (MVP nice), P2 (later).

Public (P0)
- `GET /v1/events/{slug}` (event details), `GET /v1/events/{event_id}/schedule`

Attendee (P0)
- `POST /v1/events/{event_id}/rsvps` (idempotent), `POST /v1/me/rsvps/{id}:cancel`, `GET /v1/me/rsvps`
- `POST /v1/events/{event_id}/orders` (free checkout; idempotent), `POST /v1/me/orders/{id}:cancel`, `GET /v1/me/orders`

Organizer (P0)
- Events: `POST /v1/orgs/{org_id}/events`, `GET /v1/orgs/{org_id}/events`, `PATCH /v1/orgs/{org_id}/events/{event_id}`, `POST /v1/orgs/{org_id}/events/{event_id}/publish`
- Schedule: `POST/PATCH/DELETE /v1/orgs/{org_id}/events/{event_id}/sessions...`
- Ticketing: `POST/PATCH /v1/orgs/{org_id}/events/{event_id}/ticket-types...`
- Attendees: `GET /v1/orgs/{org_id}/events/{event_id}/attendees?limit=&cursor=`

Staff (P0)
- `POST /v1/staff/events/{event_id}/checkins` (idempotent), `GET /v1/staff/events/{event_id}/stats`

Auth (P0/P1 depending on chosen method)
- `POST /v1/auth/magic-link`, `POST /v1/auth/magic-link:consume`, `POST /v1/auth/logout`

Later (P2)
- `POST /v1/events/{event_id}/waitlist:accept`
- `POST /v1/payments/stripe/webhook`
- `POST /v1/orgs/{org_id}/events/{event_id}/emails:send`

## Frontend Checklist (Next.js App Router)

Pages (MVP)
- Public: `/e/[slug]`, `/e/[slug]/schedule`, `/e/[slug]/rsvp` (or inline), `/e/[slug]/tickets`
- Attendee: `/me`, `/me/rsvps/[id]`, `/me/orders/[id]`
- Organizer: `/org/[orgId]/events`, `/org/[orgId]/events/new`, `/org/[orgId]/events/[eventId]`, `/org/[orgId]/events/[eventId]/schedule`, `/org/[orgId]/events/[eventId]/ticketing`, `/org/[orgId]/events/[eventId]/attendees`
- Staff: `/staff/events/[eventId]/checkin`, `/staff/events/[eventId]/stats`

Components (MVP)
- Event: `EventHeader`, `EventMeta`, `VenueBlock`
- Schedule: `ScheduleGrid`, `SessionCard`
- Attendee: `RsvpForm`, `TicketCheckoutForm`, `QRCodeCard`, `AttendeeStatusBadge`
- Staff: `CheckInInput`, `RecentScans`, `CheckInResultToast`

## Testing + CI (Suggested)

Backend: unit tests for state transitions/capacity/idempotency; API happy-path tests; CI runs `alembic upgrade head` against ephemeral Postgres.
Frontend: smoke tests for key routes/forms; Playwright E2E for attendee + staff check-in flow (recommended).
CI (GitHub Actions): parallel python/node jobs; gates on backend lint/tests/migrations + frontend lint/typecheck/build (+ optional E2E on main).
