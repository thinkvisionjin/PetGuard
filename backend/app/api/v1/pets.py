from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, func
from typing import List, Optional
from app.api.deps import get_db, get_current_user, check_role
from app.models.pet import Pet
from app.models.owner import Owner
from app.models.user import UserRole
from app.schemas.pet import PetCreate, PetResponse, PetListResponse

router = APIRouter()

@router.get("/", response_model=PetListResponse)
async def list_pets(
    skip: int = 0,
    limit: int = 100,
    owner_id: Optional[int] = None,
    search: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user)
):
    query = select(Pet)
    count_query = select(func.count(Pet.id))
    
    if owner_id:
        query = query.where(Pet.owner_id == owner_id)
        count_query = count_query.where(Pet.owner_id == owner_id)
    
    if search:
        search_filter = and_(
            Pet.name.ilike(f"%{search}%"),
            Pet.species.ilike(f"%{search}%")
        )
        query = query.where(search_filter)
        count_query = count_query.where(search_filter)
    
    result = await db.execute(query.offset(skip).limit(limit))
    count_result = await db.execute(count_query)
    
    return {
        "items": result.scalars().all(),
        "total": count_result.scalar()
    }

@router.post("/", response_model=PetResponse)
async def create_pet(
    pet_in: PetCreate,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(check_role([UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.DOCTOR]))
):
    result = await db.execute(
        select(Owner).where(Owner.id == pet_in.owner_id)
    )
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Owner not found")
    
    pet = Pet(**pet_in.model_dump())
    db.add(pet)
    await db.commit()
    await db.refresh(pet)
    return pet

@router.get("/{pet_id}", response_model=PetResponse)
async def get_pet(
    pet_id: int,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user)
):
    result = await db.execute(select(Pet).where(Pet.id == pet_id))
    pet = result.scalar_one_or_none()
    if not pet:
        raise HTTPException(status_code=404, detail="Pet not found")
    return pet
