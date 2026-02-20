from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, JSON, Date, ForeignKey
from app.models.base import BaseModel
from app.models.enums import Species, Gender
from typing import Optional, List
from datetime import date


class Pet(BaseModel):
    __tablename__ = "pets"

    owner_id: Mapped[int] = mapped_column(ForeignKey("owners.id"))

    # 基础信息
    name: Mapped[str] = mapped_column(String(50))
    species: Mapped[Species] = mapped_column(String(20), index=True, default=Species.OTHER)
    breed: Mapped[str] = mapped_column(String(100))
    gender: Mapped[Gender] = mapped_column(String(20), default=Gender.UNKNOWN)
    birth_date: Mapped[Optional[date]] = mapped_column(Date)
    weight: Mapped[Optional[float]] = mapped_column()  # kg
    color: Mapped[Optional[str]] = mapped_column(String(50))
    microchip_id: Mapped[Optional[str]] = mapped_column(String(50), unique=True)

    # 健康档案 (JSONB)
    ehr_data: Mapped[dict] = mapped_column(JSON, default=dict)

    # AI分析字段
    risk_profile: Mapped[dict] = mapped_column(JSON, default=dict)  # {churn_risk, obesity, etc}

    # 关系
    owner: Mapped["Owner"] = relationship(back_populates="pets")
    medical_records: Mapped[List["MedicalRecord"]] = relationship(back_populates="pet")