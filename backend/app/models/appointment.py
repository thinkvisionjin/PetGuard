from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import ForeignKey, DateTime, Float, Boolean, String
from app.db.base import Base
from app.models.enums import AppointmentStatus
from typing import Optional
from datetime import datetime

class Appointment(Base):
    __tablename__ = "appointments"
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    owner_id: Mapped[int] = mapped_column(ForeignKey("owners.id"))
    pet_id: Mapped[int] = mapped_column(ForeignKey("pets.id"))
    doctor_id: Mapped[Optional[int]] = mapped_column(ForeignKey("doctors.id"))
    
    appoint_time: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    status: Mapped[AppointmentStatus] = mapped_column(
        default=AppointmentStatus.PENDING
    )
    
    # AI预测字段
    no_show_probability: Mapped[Optional[float]] = mapped_column(
        Float, 
        nullable=True
    )  # 0.0 - 1.0
    is_confirmed: Mapped[bool] = mapped_column(default=False)
    
    # 关系
    owner: Mapped["Owner"] = relationship(back_populates="appointments")
    pet: Mapped["Pet"] = relationship(back_populates="appointments")
