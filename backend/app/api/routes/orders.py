from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import Event, Order, Ticket, TicketType, User
from app.schemas import OrderCreate, OrderRead

router = APIRouter()


@router.post("/free", response_model=OrderRead, status_code=status.HTTP_201_CREATED)
def create_free_order(payload: OrderCreate, db: Session = Depends(get_db)) -> Order:
    user = None
    if payload.user_id is not None:
        user = db.get(User, payload.user_id)
        if user is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="user not found")

    event = db.get(Event, payload.event_id)
    if event is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="event not found")

    current_ticket_count = db.scalar(select(func.count(Ticket.id)).where(Ticket.event_id == payload.event_id)) or 0
    if current_ticket_count + payload.quantity > event.capacity:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="event capacity exceeded")

    ticket_type = None
    if payload.ticket_type_id is not None:
        ticket_type = db.get(TicketType, payload.ticket_type_id)
        if ticket_type is None or ticket_type.event_id != payload.event_id:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="ticket type not found")
        if ticket_type.price_cents != 0:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="ticket type is not free")

    order = Order(user_id=payload.user_id, event_id=payload.event_id, status="completed", total_cents=0)
    db.add(order)
    db.flush()

    attendee_name = f"{payload.first_name.strip()} {payload.last_name.strip()}".strip()

    for _ in range(payload.quantity):
        db.add(
            Ticket(
                order_id=order.id,
                event_id=payload.event_id,
                user_id=payload.user_id,
                attendee_name=attendee_name or None,
                attendee_email=payload.email.strip() or None,
                ticket_type_id=ticket_type.id if ticket_type else None,
                status="valid",
            )
        )

    db.commit()
    db.refresh(order)
    return order
