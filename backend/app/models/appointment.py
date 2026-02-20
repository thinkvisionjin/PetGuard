from sqlalchemy import Column, String, DateTime, ForeignKey, Enum, Float, Boolean
from sqlalchemy.orm import relationship
from app.models.base import BaseModel
import enum

class AppointmentStatus(str, enum.Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    NO_SHOW = "no_show"

class Appointment(BaseModel):
    __tablename__ = "appointments"
    
    pet_id = Column(Integer, ForeignKey("pets.id"), nullable=False)
    owner_id = Column(Integer, ForeignKey("owners.id"), nullable=False)
    doctor_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    appointment_time = Column(DateTime, nullable=False)
    status = Column(Enum(AppointmentStatus), default=AppointmentStatus.PENDING)
    reason = Column(Text, nullable=True)
    notes = Column(Text, nullable=True)
    no_show_probability = Column(Float, default=0.0)
    is_confirmed = Column(Boolean, default=False)
    
    pet = relationship("Pet", back_populates="appointments")
    owner = relationship("Owner")
    doctor = relationship("User")
