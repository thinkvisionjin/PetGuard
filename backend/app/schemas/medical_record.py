from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class MedicalRecordBase(BaseModel):
    pet_id: int
    doctor_id: int
    appointment_id: Optional[int] = None
    symptoms_raw: Optional[str] = None
    diagnosis: Optional[str] = None
    treatment_plan: Optional[str] = None


class MedicalRecordCreate(MedicalRecordBase):
    pass


class MedicalRecordUpdate(BaseModel):
    symptoms_raw: Optional[str] = None
    diagnosis: Optional[str] = None
    treatment_plan: Optional[str] = None
    prescriptions: Optional[dict] = None


class MedicalRecordResponse(MedicalRecordBase):
    id: int
    ai_summary: Optional[str]
    ai_image_analysis: Optional[dict]
    prescriptions: Optional[dict]
    image_urls: Optional[List[str]]
    created_by: int
    created_at: datetime
    
    class Config:
        from_attributes = True


class MedicalRecordListResponse(BaseModel):
    items: list
    total: int
