# API (MVP)

Backend is a small REST API served by FastAPI.

- Base URL (local): `http://localhost:8000/api`
- OpenAPI UI: `http://localhost:8000/docs`
- Auth: none (MVP)
- Errors: FastAPI-style JSON, typically `{ "detail": "..." }`

Note: several endpoints require pre-existing `orgs` / `users` rows (no API for those yet).

---

## Health

### `GET /health`

Request:

```bash
curl -s http://localhost:8000/api/health | jq
```

Response:

```json
{ "status": "ok", "db": "up" }
```

---

## Events

### `GET /events?search=&from_date=&to_date=`

Lists public/published events only. Optional filters:
- `search` (case-insensitive, matches title/description)
- `from_date` (ISO date)
- `to_date` (ISO date)

Example:
```bash
curl -s 'http://localhost:8000/api/events?search=AI&from_date=2026-04-01' | jq '.[0] | {id,title,starts_at,is_public}'
```

### `POST /events`

Creates an event for an existing org.

Request:

```bash
curl -s -X POST http://localhost:8000/api/events \
  -H 'Content-Type: application/json' \
  -d '{
    "org_id": 1,
    "organizer_user_id": 2,
    "title": "Podcast Live",
    "description": "An evening recording + Q&A",
    "starts_at": "2026-04-01T18:00:00Z",
    "ends_at": "2026-04-01T20:00:00Z",
    "capacity": 150,
    "is_public": true
  }' | jq
```

Response (example):

```json
{
  "id": 10,
  "org_id": 1,
  "title": "Podcast Live",
  "description": "An evening recording + Q&A",
  "starts_at": "2026-04-01T18:00:00+00:00",
  "ends_at": "2026-04-01T20:00:00+00:00",
  "capacity": 150,
  "created_at": "2026-03-26T12:34:56+00:00"
}
```

Common errors:
- `404 org not found`

### `GET /events?skip=0&limit=50`

Lists events ordered by `starts_at`.

Request:

```bash
curl -s 'http://localhost:8000/api/events?skip=0&limit=50' | jq
```

Response:

```json
[
  {
    "id": 10,
    "org_id": 1,
    "title": "Podcast Live",
    "description": "An evening recording + Q&A",
    "starts_at": "2026-04-01T18:00:00+00:00",
    "ends_at": "2026-04-01T20:00:00+00:00",
    "capacity": 150,
    "created_at": "2026-03-26T12:34:56+00:00"
  }
]
```

---

## Sessions

### `POST /sessions`

Creates a session under an existing event.

Request:

```bash
curl -s -X POST http://localhost:8000/api/sessions \
  -H 'Content-Type: application/json' \
  -d '{
    "event_id": 10,
    "title": "Main Recording",
    "starts_at": "2026-04-01T18:15:00Z",
    "ends_at": "2026-04-01T19:30:00Z",
    "capacity": 150
  }' | jq
```

Response (example):

```json
{
  "id": 25,
  "event_id": 10,
  "title": "Main Recording",
  "starts_at": "2026-04-01T18:15:00+00:00",
  "ends_at": "2026-04-01T19:30:00+00:00",
  "capacity": 150,
  "created_at": "2026-03-26T12:40:00+00:00"
}
```

Common errors:
- `404 event not found`

---

## RSVPs

### `POST /rsvps`

Creates an RSVP for an existing user. If the event is at (or over) capacity, the RSVP becomes `waitlisted`.

Request:

```bash
curl -s -X POST http://localhost:8000/api/rsvps \
  -H 'Content-Type: application/json' \
  -d '{ "event_id": 10, "user_id": 1 }' | jq
```

Response (example):

```json
{
  "id": 50,
  "event_id": 10,
  "user_id": 1,
  "status": "confirmed",
  "created_at": "2026-03-26T12:45:00+00:00"
}
```

Common errors:
- `404 event not found`
- `404 user not found`
- `409 rsvp already exists`

---

## Orders (Free)

### `POST /orders/free`

Creates a completed free order (total `0`) and generates `quantity` tickets (each with a unique `code`).

Request:

```bash
curl -s -X POST http://localhost:8000/api/orders/free \
  -H 'Content-Type: application/json' \
  -d '{ "event_id": 10, "user_id": 1, "quantity": 2 }' | jq
```

Response (example):

```json
{
  "id": 99,
  "user_id": 1,
  "event_id": 10,
  "status": "completed",
  "total_cents": 0,
  "created_at": "2026-03-26T12:50:00+00:00",
  "tickets": [
    {
      "id": 200,
      "order_id": 99,
      "event_id": 10,
      "user_id": 1,
      "ticket_type_id": null,
      "code": "a1b2c3d4e5f6...",
      "status": "valid",
      "checked_in_at": null,
      "created_at": "2026-03-26T12:50:00+00:00"
    }
  ]
}
```

Common errors:
- `404 user not found`
- `404 event not found`
- If `ticket_type_id` is provided:
  - `404 ticket type not found`
  - `400 ticket type is not free`

---

## Check-ins

### `POST /checkins`

Marks a ticket (by `code`) as checked in and records a `checkins` row. Optionally associates the check-in with a session and/or staff user.

Request:

```bash
curl -s -X POST http://localhost:8000/api/checkins \
  -H 'Content-Type: application/json' \
  -d '{ "code": "a1b2c3d4e5f6...", "staff_user_id": 2 }' | jq
```

Response (example):

```json
{
  "id": 300,
  "ticket_id": 200,
  "session_id": null,
  "staff_user_id": 2,
  "notes": null,
  "checked_in_at": "2026-03-26T12:55:00+00:00"
}
```

Common errors:
- `404 ticket not found`
- `409 ticket already checked in`
- `404 session not found` (if `session_id` provided)
- `404 staff user not found` (if `staff_user_id` provided)
