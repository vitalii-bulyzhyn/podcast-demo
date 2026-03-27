from fastapi import APIRouter

from app.api.routes import checkins, events, health, orders, rsvps, sessions

api_router = APIRouter()
api_router.include_router(health.router, tags=["health"])
api_router.include_router(events.router, prefix="/events", tags=["events"])
api_router.include_router(sessions.router, prefix="/sessions", tags=["sessions"])
api_router.include_router(rsvps.router, prefix="/rsvps", tags=["rsvps"])
api_router.include_router(orders.router, prefix="/orders", tags=["orders"])
api_router.include_router(checkins.router, prefix="/checkins", tags=["checkins"])
