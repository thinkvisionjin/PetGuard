from pydantic import BaseModel
from typing import Optional, List
from datetime import date, datetime

class OwnerBase(BaseModel):
    name: str
    phone: str
    email: Optional[str] = None
    address: Optional[str] = None
    credit_level: int = 5

class OwnerCreate(OwnerBase):
    pass

class OwnerResponse(OwnerBase):
    id: int
    risk_profile: dict
    last_visit: Optional[date]
    created_at: datetime
    
    class Config:
        from_attributes = True

class OwnerWithPets(OwnerResponse):
    pets: List[dict] = []
