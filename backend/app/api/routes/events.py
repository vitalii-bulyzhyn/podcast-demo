from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import Event, Org, User
from app.schemas import EventCreate, EventRead

router = APIRouter()


@router.post("", response_model=EventRead, status_code=status.HTTP_201_CREATED)
def create_event(payload: EventCreate, db: Session = Depends(get_db)) -> Event:
    org = db.get(Org, payload.org_id)
    if org is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="org not found")

    organizer = db.get(User, payload.organizer_user_id)
    if organizer is None or organizer.org_id != payload.org_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="organizer not allowed")
    if not organizer.is_staff:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="organizer role required")

    event = Event(
        org_id=payload.org_id,
        title=payload.title,
        description=payload.description,
        starts_at=payload.starts_at,
        ends_at=payload.ends_at,
        capacity=payload.capacity,
        is_public=payload.is_public,
        cover_url=payload.cover_url,
    )
    db.add(event)
    db.commit()
    db.refresh(event)
    return event


@router.get("", response_model=list[EventRead])
def list_events(
    skip: int = 0,
    limit: int = 50,
    search: str | None = None,
    from_date: str | None = None,
    to_date: str | None = None,
    db: Session = Depends(get_db),
) -> list[Event]:
    stmt = select(Event).where(Event.is_public.is_(True)).order_by(Event.starts_at)
    if search:
        like = f"%{search.lower()}%"
        stmt = stmt.where(func.lower(Event.title).like(like) | func.lower(Event.description).like(like))
    if from_date:
        stmt = stmt.where(Event.starts_at >= from_date)
    if to_date:
        stmt = stmt.where(Event.starts_at <= to_date)
    stmt = stmt.offset(skip).limit(limit)
    return list(db.scalars(stmt).all())
