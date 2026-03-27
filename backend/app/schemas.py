from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class APIModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class EventCreate(BaseModel):
    org_id: int
    organizer_user_id: int
    title: str
    description: str | None = None
    starts_at: datetime
    ends_at: datetime
    capacity: int = Field(gt=0)
    is_public: bool = True
    cover_url: str | None = None


class EventRead(APIModel):
    id: int
    org_id: int
    title: str
    description: str | None
    starts_at: datetime
    ends_at: datetime
    capacity: int
    cover_url: str | None
    is_public: bool
    created_at: datetime


class SessionCreate(BaseModel):
    event_id: int
    title: str
    starts_at: datetime
    ends_at: datetime
    capacity: int | None = Field(default=None, gt=0)


class SessionRead(APIModel):
    id: int
    event_id: int
    title: str
    starts_at: datetime
    ends_at: datetime
    capacity: int | None
    created_at: datetime


class RSVPCreate(BaseModel):
    event_id: int
    user_id: int


class RSVPRead(APIModel):
    id: int
    event_id: int
    user_id: int
    status: str
    created_at: datetime


class WaitlistRead(APIModel):
    id: int
    event_id: int
    user_id: int
    position: int
    created_at: datetime


class OrderCreate(BaseModel):
    user_id: int | None = None
    event_id: int
    ticket_type_id: int | None = None
    quantity: int = Field(default=1, ge=1, le=10)
    first_name: str
    last_name: str
    email: str


class TicketRead(APIModel):
    id: int
    order_id: int
    event_id: int
    user_id: int
    ticket_type_id: int | None
    code: str
    status: str
    checked_in_at: datetime | None
    created_at: datetime


class OrderRead(APIModel):
    id: int
    user_id: int
    event_id: int
    status: str
    total_cents: int
    created_at: datetime
    tickets: list[TicketRead]


class CheckinCreate(BaseModel):
    code: str
    session_id: int | None = None
    staff_user_id: int | None = None
    notes: str | None = None


class CheckinRead(APIModel):
    id: int
    ticket_id: int
    session_id: int | None
    staff_user_id: int | None
    notes: str | None
    checked_in_at: datetime


class HealthRead(BaseModel):
    status: str
    db: str
