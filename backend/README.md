# Backend

Minimal FastAPI + PostgreSQL backend for MVP event flows.

## Requirements

- Python 3.12+
- PostgreSQL

## Run

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -e .[dev]
export APP_DATABASE_URL="postgresql+psycopg://postgres:postgres@localhost:5432/event_app"
uvicorn app.main:app --reload
```

API docs: <http://127.0.0.1:8000/docs>

## Endpoints

- `GET /api/health`
- `POST /api/events`
- `GET /api/events`
- `POST /api/sessions`
- `POST /api/rsvps`
- `POST /api/orders/free`
- `POST /api/checkins`
