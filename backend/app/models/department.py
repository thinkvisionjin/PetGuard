from typing import List

from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class Department(Base):
    __tablename__ = "departments"
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(unique=True, index=True)
    specialty: Mapped[str] = mapped_column(nullable=True)  # 内科/外科/皮肤科
    
    doctors: Mapped[List["Doctor"]] = relationship(back_populates="department")
