from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import Event, RSVP, User, WaitlistEntry
from app.schemas import RSVPCreate, RSVPRead

router = APIRouter()


@router.post("", response_model=RSVPRead, status_code=status.HTTP_201_CREATED)
def create_rsvp(payload: RSVPCreate, db: Session = Depends(get_db)) -> RSVP:
    with db.begin():
        user = db.get(User, payload.user_id)
        if user is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="user not found")

        event = db.scalar(select(Event).where(Event.id == payload.event_id).with_for_update())
        if event is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="event not found")

        existing = db.scalar(select(RSVP).where(RSVP.event_id == payload.event_id, RSVP.user_id == payload.user_id))
        if existing is not None:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="rsvp already exists")

        confirmed_count = db.scalar(
            select(func.count(RSVP.id)).where(RSVP.event_id == payload.event_id, RSVP.status == "confirmed")
        )
        is_full = (confirmed_count or 0) >= event.capacity

        rsvp = RSVP(event_id=payload.event_id, user_id=payload.user_id, status="waitlisted" if is_full else "confirmed")
        db.add(rsvp)

        if is_full:
            next_position = (
                db.scalar(select(func.max(WaitlistEntry.position)).where(WaitlistEntry.event_id == payload.event_id))
                or 0
            ) + 1
            db.add(
                WaitlistEntry(
                    event_id=payload.event_id,
                    user_id=payload.user_id,
                    position=next_position,
                )
            )

    db.refresh(rsvp)
    return rsvp
