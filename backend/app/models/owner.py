from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, JSON, Date
from app.models.base import BaseModel
from typing import Optional, List
from datetime import date


class Owner(BaseModel):
    __tablename__ = "owners"

    name: Mapped[str] = mapped_column(String(100))
    phone: Mapped[str] = mapped_column(String(20), index=True)
    email: Mapped[Optional[str]] = mapped_column(String(255))
    address: Mapped[Optional[str]] = mapped_column(String(255))
    id_card_encrypted: Mapped[Optional[str]] = mapped_column(String(255))  # 加密存储
    credit_level: Mapped[int] = mapped_column(default=5)  # 1-10信用等级

    # AI分析字段
    risk_profile: Mapped[Optional[dict]] = mapped_column(JSON, default=dict)
    last_visit: Mapped[Optional[date]] = mapped_column(Date)

    pets: Mapped[List["Pet"]] = relationship(back_populates="owner")
    appointments: Mapped[List["Appointment"]] = relationship(back_populates="owner")