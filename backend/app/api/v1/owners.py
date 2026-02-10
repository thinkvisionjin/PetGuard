from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import List, Optional
from app.api.deps import get_db, get_current_user, check_role
from app.models.owner import Owner
from app.models.user import UserRole
from app.schemas.owner import OwnerCreate, OwnerResponse

router = APIRouter()

@router.get("/", response_model=List[OwnerResponse])
async def list_owners(
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user)
):
    query = select(Owner)
    
    if search:
        query = query.where(
            Owner.name.ilike(f"%{search}%") | 
            Owner.phone.ilike(f"%{search}%")
        )
    
    result = await db.execute(query.offset(skip).limit(limit))
    return result.scalars().all()

@router.post("/", response_model=OwnerResponse)
async def create_owner(
    owner_in: OwnerCreate,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(check_role([UserRole.ADMIN, UserRole.RECEPTIONIST]))
):
    owner = Owner(**owner_in.model_dump())
    db.add(owner)
    await db.commit()
    await db.refresh(owner)
    return owner

@router.get("/{owner_id}", response_model=OwnerResponse)
async def get_owner(
    owner_id: int,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user)
):
    result = await db.execute(select(Owner).where(Owner.id == owner_id))
    owner = result.scalar_one_or_none()
    if not owner:
        raise HTTPException(status_code=404, detail="Owner not found")
    return owner
