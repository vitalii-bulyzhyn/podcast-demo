# Event App (Podcast Demo) Docs

Minimal event MVP: create events/sessions, RSVP or claim free tickets, and staff check-in by ticket code.

For deeper context (requirements, architecture, agents notes, implementation plan), see:
- `../product.md`
- `../Architecture.md`
- `../Agnts.md`
- `../ImplementationPlan.md`

## Stack

- Frontend: Next.js (App Router) + React + TypeScript (`frontend/`)
- Backend: FastAPI + SQLAlchemy (`backend/`)
- DB: PostgreSQL

Public vs auth
- Unsigned users see only public/published events on the homepage.
- Organizer dashboard is behind auth (UI enforces organizer role); staff check-in is staff-only.

## Directory Layout (Top-Level)

- `backend/` FastAPI app (`backend/app/`), DB models/schemas, API routes
- `frontend/` Next.js app (`frontend/src/app/`), API client (`frontend/src/lib/api.ts`)
- `docs/` This folder

## Local Dev Quickstart

Prereqs:
- Python 3.12+
- Node.js 20+
- PostgreSQL running locally

### 1) Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -e .[dev]

# Configure DB (defaults shown)
export APP_DATABASE_URL="postgresql+psycopg://postgres:postgres@localhost:5432/podcast_demo"

uvicorn app.main:app --reload
```

- API base: `http://127.0.0.1:8000/api`
- OpenAPI UI: `http://127.0.0.1:8000/docs`

Note: tables are created automatically on startup for local dev (no migrations wired up yet).

### 2) Frontend

```bash
cd frontend
npm install

# Optional
export NEXT_PUBLIC_API_BASE_URL="http://localhost:8000/api"

npm run dev
```

- Web: `http://localhost:3000`

## Environment Variables

Backend (prefix `APP_`, loaded from env and optional `backend/.env`):
- `APP_DATABASE_URL` (default: `postgresql+psycopg://postgres:postgres@localhost:5432/podcast_demo`)
- `APP_DEBUG` (default: `true`)
- `APP_ENVIRONMENT` (default: `dev`)

Frontend:
- `NEXT_PUBLIC_API_BASE_URL` (default: `http://localhost:8000/api`)

## Dev Data (Important)

Some write endpoints require existing DB rows:
- Creating an event requires an existing `org_id`.
- Creating an RSVP / order requires an existing `user_id`.

Until org/user endpoints (or a seed script) exist, insert them directly via `psql`, e.g.:

```sql
INSERT INTO orgs (name) VALUES ('Demo Org') RETURNING id;
INSERT INTO users (org_id, email, full_name, is_staff)
VALUES (1, 'attendee@example.com', 'Attendee', false),
       (1, 'staff@example.com', 'Staff', true)
RETURNING id;

Sample events (seed)
- Seed file `backend/seed.sql` also inserts three public sample events for discovery tests.
```
