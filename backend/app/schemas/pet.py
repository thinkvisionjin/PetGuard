from pydantic import BaseModel
from typing import Optional, List
from datetime import date, datetime

class PetBase(BaseModel):
    name: str
    species: str
    breed: str
    gender: str
    birth_date: Optional[date] = None
    weight: Optional[float] = None
    color: Optional[str] = None

class PetCreate(PetBase):
    owner_id: int

class PetResponse(PetBase):
    id: int
    owner_id: int
    ehr_data: dict
    risk_profile: dict
    created_at: datetime
    
    class Config:
        from_attributes = True

class PetListResponse(BaseModel):
    items: List[PetResponse]
    total: int
