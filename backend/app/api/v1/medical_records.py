from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import List, Optional
from app.api.deps import get_db, get_current_user, check_role
from app.models.medical_record import MedicalRecord
from app.models.user import UserRole
from app.schemas.medical_record import (
    MedicalRecordCreate,
    MedicalRecordUpdate,
    MedicalRecordResponse,
    MedicalRecordListResponse
)

router = APIRouter()


@router.get("/pet/{pet_id}", response_model=MedicalRecordListResponse)
async def get_pet_records(
    pet_id: int,
    skip: int = 0,
    limit: int = 20,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user)
):
    query = select(MedicalRecord).where(MedicalRecord.pet_id == pet_id)
    count_query = select(func.count(MedicalRecord.id)).where(MedicalRecord.pet_id == pet_id)
    
    query = query.order_by(MedicalRecord.created_at.desc())
    
    result = await db.execute(query.offset(skip).limit(limit))
    count_result = await db.execute(count_query)
    
    return {
        "items": result.scalars().all(),
        "total": count_result.scalar()
    }


@router.post("/", response_model=MedicalRecordResponse)
async def create_record(
    record_in: MedicalRecordCreate,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(check_role([UserRole.DOCTOR, UserRole.ADMIN]))
):
    record = MedicalRecord(
        **record_in.model_dump(),
        created_by=current_user.id
    )
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return record


@router.get("/{record_id}", response_model=MedicalRecordResponse)
async def get_record(
    record_id: int,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user)
):
    result = await db.execute(
        select(MedicalRecord).where(MedicalRecord.id == record_id)
    )
    record = result.scalar_one_or_none()
    if not record:
        raise HTTPException(status_code=404, detail="Medical record not found")
    return record


@router.patch("/{record_id}", response_model=MedicalRecordResponse)
async def update_record(
    record_id: int,
    update_in: MedicalRecordUpdate,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(check_role([UserRole.DOCTOR]))
):
    result = await db.execute(
        select(MedicalRecord).where(MedicalRecord.id == record_id)
    )
    record = result.scalar_one_or_none()
    if not record:
        raise HTTPException(status_code=404, detail="Medical record not found")
    
    update_data = update_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(record, field, value)
    
    await db.commit()
    await db.refresh(record)
    return record


@router.post("/{record_id}/upload-image")
async def upload_image(
    record_id: int,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    current_user = Depends(check_role([UserRole.DOCTOR]))
):
    # TODO: Implement file storage logic
    return {"message": "Image upload endpoint - implementation pending", "record_id": record_id}
