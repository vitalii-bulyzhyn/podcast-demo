# Event Management App (Product)

## Goal
- Help organizers create events, publish schedules, and manage attendance (RSVP/tickets/waitlists).
- Provide attendees a fast path to discover an event, reserve/buy a ticket, and receive updates.
- Support on-site staff with lightweight check-in and capacity visibility.

## Roles
- Organizer
  - Creates and configures events; manages schedule, ticketing, and attendee comms.
  - Views analytics (sales/RSVPs, attendance, capacity utilization).
- Attendee
  - Browses event info, RSVPs or buys tickets, manages their order/RSVP, receives updates.
- Staff
  - Checks in attendees, validates tickets, handles basic support (reprint/resend, manual check-in).

## Core Features (MVP)
- Event creation & publishing
  - Draft -> published lifecycle; only published/public events are visible to unsigned users; timezone-aware dates.
- Scheduling
  - Sessions/tracks (simple agenda); conflicts prevented for a single room/track.
- Ticketing (basic)
  - Ticket types (free/paid later), capacity, sales window, basic promo codes (optional).
- RSVPs
  - RSVP vs ticketed attendance per event or per session (configurable per event).
- Waitlists
  - Automatic promotion when capacity frees; configurable hold time for promoted spots.
- Attendee comms (lightweight)
  - Email notifications for RSVP confirmed/canceled, waitlist promoted, schedule change (later).
- Seat map (optional)
  - If enabled: create a seat map and assign seats to tickets; otherwise GA capacity only.
- Payments (later)
  - Integrate with Stripe (or equivalent) for paid tickets, refunds, and payouts.
- Discovery & filters
  - Meetup-like homepage with event cards, keyword/date filters, and “featured” sample events.
- AuthN / Roles
  - Unsigned users can only browse public events.
  - Organizer area (create/edit events) requires organizer auth; staff area requires staff auth.

## User Journeys
- Organizer: Create event -> add schedule -> configure capacity/tickets -> publish -> monitor -> staff check-in.
- Attendee: Open event link -> view details -> RSVP/ticket -> receive QR/code -> check in.
- Staff: Open staff view -> scan/enter code -> see status -> mark checked-in -> resolve duplicates.

## Scope / Not In MVP
- Complex venue layouts, multi-day seat selection, group seating, resales, barcode hardware integrations.
- Marketing site builder, CRM, sponsor management, in-app chat.

## Success Metrics
- Activation: % of organizers who publish their first event within 30 minutes.
- Conversion: RSVP/ticket conversion rate per event page visit.
- Reliability: check-in success rate; scan-to-verify latency p95.
- Retention: organizers who create a second event within 30 days.
- Support load: % of check-ins requiring manual override.

## Non-Functional Requirements (Product-Level)
- Fast: event page TTFB < 300ms (cached) and p95 API latency < 250ms for core reads.
- Correct: no overselling capacity; idempotent check-in; consistent state under retries.
- Secure: PII protected; least-privilege roles; audit trail for staff actions.
- Operable: clear metrics, logs, and replayable background jobs (waitlist promotions).

## Roadmap (High-Level)
- MVP: events, schedules, RSVPs/tickets (free), waitlists, staff check-in, basic admin.
- V1: payments, refunds, email comms, seat maps, exports (CSV), basic promo codes.
- V2: multi-org support, advanced reporting, integrations (calendar, webhooks), theming.
