from sqlalchemy import Column, String, Float, Date, ForeignKey, Text, Enum
from sqlalchemy.orm import relationship
from app.models.base import BaseModel
import enum

class Species(str, enum.Enum):
    DOG = "dog"
    CAT = "cat"
    BIRD = "bird"
    RABBIT = "rabbit"
    OTHER = "other"

class Gender(str, enum.Enum):
    MALE = "M"
    FEMALE = "F"

class Pet(BaseModel):
    __tablename__ = "pets"
    
    name = Column(String(50), nullable=False)
    species = Column(Enum(Species), nullable=False)
    breed = Column(String(50), nullable=False)
    gender = Column(Enum(Gender), nullable=False)
    birth_date = Column(Date, nullable=True)
    weight = Column(Float, nullable=True)
    color = Column(String(50), nullable=True)
    microchip_id = Column(String(50), unique=True, nullable=True)
    owner_id = Column(Integer, ForeignKey("owners.id"), nullable=False)
    medical_notes = Column(Text, nullable=True)
    
    owner = relationship("Owner", back_populates="pets")
    appointments = relationship("Appointment", back_populates="pet")
    medical_records = relationship("MedicalRecord", back_populates="pet")
