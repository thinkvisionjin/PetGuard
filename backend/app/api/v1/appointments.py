from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, func
from datetime import datetime, timedelta
from typing import List, Optional
from app.api.deps import get_db, get_current_user, check_role
from app.models.appointment import Appointment
from app.models.enums import AppointmentStatus
from app.models.user import UserRole
from app.schemas.appointment import (
    AppointmentCreate, 
    AppointmentUpdate, 
    AppointmentResponse,
    AppointmentListResponse
)

router = APIRouter()

@router.get("/", response_model=AppointmentListResponse)
async def list_appointments(
    date_from: Optional[datetime] = None,
    date_to: Optional[datetime] = None,
    doctor_id: Optional[int] = None,
    status: Optional[AppointmentStatus] = None,
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user)
):
    query = select(Appointment)
    count_query = select(func.count(Appointment.id))
    
    if date_from:
        query = query.where(Appointment.appoint_time >= date_from)
        count_query = count_query.where(Appointment.appoint_time >= date_from)
    if date_to:
        query = query.where(Appointment.appoint_time <= date_to)
        count_query = count_query.where(Appointment.appoint_time <= date_to)
    if doctor_id:
        query = query.where(Appointment.doctor_id == doctor_id)
        count_query = count_query.where(Appointment.doctor_id == doctor_id)
    if status:
        query = query.where(Appointment.status == status)
        count_query = count_query.where(Appointment.status == status)
    
    query = query.order_by(Appointment.appoint_time)
    
    result = await db.execute(query.offset(skip).limit(limit))
    count_result = await db.execute(count_query)
    
    return {
        "items": result.scalars().all(),
        "total": count_result.scalar()
    }

@router.post("/", response_model=AppointmentResponse)
async def create_appointment(
    appointment_in: AppointmentCreate,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(check_role([UserRole.RECEPTIONIST, UserRole.ADMIN]))
):
    appointment = Appointment(**appointment_in.model_dump())
    db.add(appointment)
    await db.commit()
    await db.refresh(appointment)
    return appointment

@router.get("/today", response_model=List[AppointmentResponse])
async def get_today_appointments(
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user)
):
    today = datetime.now().date()
    tomorrow = today + timedelta(days=1)
    
    result = await db.execute(
        select(Appointment).where(
            and_(
                Appointment.appoint_time >= today,
                Appointment.appoint_time < tomorrow
            )
        ).order_by(Appointment.appoint_time)
    )
    return result.scalars().all()

@router.patch("/{appointment_id}", response_model=AppointmentResponse)
async def update_appointment(
    appointment_id: int,
    update_in: AppointmentUpdate,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user)
):
    result = await db.execute(
        select(Appointment).where(Appointment.id == appointment_id)
    )
    appointment = result.scalar_one_or_none()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
    
    if update_in.status:
        appointment.status = update_in.status
    if update_in.doctor_id:
        appointment.doctor_id = update_in.doctor_id
    
    await db.commit()
    await db.refresh(appointment)
    return appointment

@router.get("/{appointment_id}", response_model=AppointmentResponse)
async def get_appointment(
    appointment_id: int,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user)
):
    result = await db.execute(
        select(Appointment).where(Appointment.id == appointment_id)
    )
    appointment = result.scalar_one_or_none()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return appointment
