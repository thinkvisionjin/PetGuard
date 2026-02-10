from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, JSON, Date, ForeignKey
from app.db.base import Base
from typing import Optional, List
from datetime import date

class Pet(Base):
    __tablename__ = "pets"
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    owner_id: Mapped[int] = mapped_column(ForeignKey("owners.id"))
    
    # 基础信息
    name: Mapped[str] = mapped_column(String(50))
    species: Mapped[str] = mapped_column(String(50), index=True)  # 犬/猫/其他
    breed: Mapped[str] = mapped_column(String(100))
    gender: Mapped[str] = mapped_column(String(10))  # M/F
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