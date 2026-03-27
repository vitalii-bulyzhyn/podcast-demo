# Agnts (Actors + Operational "Agents")

This file defines the key actors (human roles) and the internal operational agents (system processes)
that keep invariants true (capacity, waitlists, check-ins) as the product grows.

## Human Actors (Authorization Lens)
- Organizer
  - Owns org configuration and event lifecycle; can manage staff access.
- Staff
  - Operates check-in; limited read access to attendee/ticket status for assigned events.
- Attendee
  - Views public info; creates/manages own RSVPs/tickets.

## System Agents (Background / Internal Responsibilities)
- CapacityAgent
  - Enforces atomic capacity updates for RSVPs/tickets; prevents oversell.
  - Runs inside API transactions (not a separate worker).
- WaitlistAgent
  - Promotes waitlist entries when capacity frees; issues time-bounded offers.
  - Requires replay-safe jobs (at-least-once) and deterministic state transitions.
- ExpiryAgent
  - Expires unpaid reservations and unaccepted waitlist offers; returns capacity.
- NotificationAgent (later)
  - Sends emails (confirmations, promotions, schedule changes); deduplicates sends.
- AuditAgent
  - Persists staff-sensitive actions (check-in, overrides) to an append-only log.

## Ownership / Boundaries (Code Organization)
- `app/auth/*`: identity, sessions, RBAC checks, org/event scoping
- `app/events/*`: event lifecycle, public read model, publishing
- `app/schedule/*`: sessions, agenda queries, conflict rules
- `app/ticketing/*`: ticket types, orders, tickets, seat map (optional)
- `app/waitlist/*`: promotion engine, offer windows, expiry
- `app/checkin/*`: code verification, idempotent check-in, staff tools

## Guardrails
- All writes are idempotent where user retries are likely (create RSVP/order, check-in).
- Every state transition is explicit:
  - RSVP: `confirmed -> canceled`, `waitlisted -> confirmed|canceled`
  - Order: `reserved -> confirmed|expired|canceled`
  - Waitlist: `waiting -> offered -> accepted|expired|canceled`
- No "silent" capacity changes: every increment/decrement is traceable to a row change.
- Public-only browsing: unsigned users only see events with `is_public=true` and status published; organizer/staff-only surfaces require auth.
