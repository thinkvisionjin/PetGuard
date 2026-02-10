from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import ForeignKey, DateTime, Text, String, JSON, ARRAY
from app.db.base import Base
from typing import Optional, List
from datetime import datetime

class MedicalRecord(Base):
    __tablename__ = "medical_records"
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    pet_id: Mapped[int] = mapped_column(ForeignKey("pets.id"))
    doctor_id: Mapped[int] = mapped_column(ForeignKey("doctors.id"))
    appointment_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("appointments.id"),
        nullable=True
    )
    created_by: Mapped[int] = mapped_column(ForeignKey("users.id"))
    
    # 原始数据
    symptoms_raw: Mapped[Optional[str]] = mapped_column(Text)
    voice_transcript: Mapped[Optional[str]] = mapped_column(Text)  # 语音转文字
    
    # AI生成内容
    ai_summary: Mapped[Optional[str]] = mapped_column(Text)
    ai_image_analysis: Mapped[Optional[dict]] = mapped_column(JSON)
    
    # 确诊信息
    diagnosis: Mapped[Optional[str]] = mapped_column(Text)
    treatment_plan: Mapped[Optional[str]] = mapped_column(Text)
    prescriptions: Mapped[Optional[dict]] = mapped_column(JSON)
    
    # 影像资料
    image_urls: Mapped[Optional[List[str]]] = mapped_column(ARRAY(String))
    
    # 审计
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    
    # 关系
    pet: Mapped["Pet"] = relationship(back_populates="medical_records")
    creator: Mapped["User"] = relationship(foreign_keys=[created_by])
