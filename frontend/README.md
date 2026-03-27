# Frontend (Next.js)

Minimal App Router frontend for the podcast demo.

## Requirements

- Node.js 20+
- Backend API running on `http://localhost:8000/api` (or set env var below)

## Setup

```bash
cd frontend
npm install
```

Optional API base URL override:

```bash
export NEXT_PUBLIC_API_BASE_URL="http://localhost:8000/api"
```

## Scripts

- `npm run dev` - start dev server
- `npm run build` - production build
- `npm run start` - run built app
- `npm run lint` - run Next.js ESLint checks
- `npm run typecheck` - run TypeScript checks

## Routes

- `/` landing page
- `/e/[eventId]` event detail + RSVP / free ticket forms
- `/org/events` organizer events list + create form
- `/staff/checkin` staff check-in form
