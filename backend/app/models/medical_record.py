from sqlalchemy import Column, String, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from app.models.base import BaseModel

class MedicalRecord(BaseModel):
    __tablename__ = "medical_records"
    
    pet_id = Column(Integer, ForeignKey("pets.id"), nullable=False)
    appointment_id = Column(Integer, ForeignKey("appointments.id"), nullable=True)
    doctor_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    subjective = Column(Text, nullable=True)
    objective = Column(Text, nullable=True)
    assessment = Column(Text, nullable=True)
    plan = Column(Text, nullable=True)
    
    diagnosis = Column(String(200), nullable=True)
    treatment = Column(Text, nullable=True)
    prescriptions = Column(JSON, default=list)
    
    ai_summary = Column(Text, nullable=True)
    ai_confidence = Column(Float, nullable=True)
    
    pet = relationship("Pet", back_populates="medical_records")
    doctor = relationship("User")
    appointment = relationship("Appointment")
