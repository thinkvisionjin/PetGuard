from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.models.enums import AppointmentStatus

class AppointmentBase(BaseModel):
    owner_id: int
    pet_id: int
    doctor_id: Optional[int] = None
    appoint_time: datetime

class AppointmentCreate(AppointmentBase):
    pass

class AppointmentUpdate(BaseModel):
    status: Optional[AppointmentStatus] = None
    doctor_id: Optional[int] = None

class AppointmentResponse(AppointmentBase):
    id: int
    status: AppointmentStatus
    no_show_probability: Optional[float]
    is_confirmed: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

class AppointmentListResponse(BaseModel):
    items: list
    total: int
