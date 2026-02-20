from typing import List

from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import BaseModel


class Department(BaseModel):
    __tablename__ = "departments"

    name: Mapped[str] = mapped_column(unique=True, index=True)
    specialty: Mapped[str] = mapped_column(nullable=True)  # 内科/外科/皮肤科

    doctors: Mapped[List["Doctor"]] = relationship(back_populates="department")
