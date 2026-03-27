from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import Checkin, Session as EventSession, Ticket, User
from app.schemas import CheckinCreate, CheckinRead

router = APIRouter()


@router.post("", response_model=CheckinRead, status_code=status.HTTP_201_CREATED)
def staff_checkin(payload: CheckinCreate, db: Session = Depends(get_db)) -> Checkin:
    ticket = db.query(Ticket).filter(Ticket.code == payload.code).one_or_none()
    if ticket is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="ticket not found")
    if ticket.status == "checked_in":
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="ticket already checked in")

    if payload.staff_user_id is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="staff user is required")

    staff = db.get(User, payload.staff_user_id)
    if staff is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="staff user not found")
    if not staff.is_staff:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="staff user required")

    if payload.session_id is not None:
        session = db.get(EventSession, payload.session_id)
        if session is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="session not found")
        if session.event_id != ticket.event_id:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="session must match ticket event")

    ticket.status = "checked_in"
    ticket.checked_in_at = datetime.now(timezone.utc)

    checkin = Checkin(
        ticket_id=ticket.id,
        session_id=payload.session_id,
        staff_user_id=payload.staff_user_id,
        notes=payload.notes,
    )
    db.add(checkin)
    db.commit()
    db.refresh(checkin)
    return checkin
