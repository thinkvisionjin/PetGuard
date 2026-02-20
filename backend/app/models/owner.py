from sqlalchemy import Column, String, Integer, Float
from sqlalchemy.orm import relationship
from app.models.base import BaseModel

class Owner(BaseModel):
    __tablename__ = "owners"
    
    name = Column(String(100), nullable=False)
    phone = Column(String(20), nullable=False)
    email = Column(String(100), nullable=True)
    address = Column(Text, nullable=True)
    credit_level = Column(Integer, default=5)
    total_visits = Column(Integer, default=0)
    total_spent = Column(Float, default=0.0)
    
    pets = relationship("Pet", back_populates="owner", cascade="all, delete-orphan")
