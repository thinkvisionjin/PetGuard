from fastapi import APIRouter, Depends
from app.services.ai_service import ai_service
from app.schemas.ai import (
    PreDiagnosisRequest, 
    PreDiagnosisResponse,
    SoapGenerationRequest,
    SoapGenerationResponse,
    DrugInteractionRequest,
    DrugInteractionResponse
)

router = APIRouter()

@router.post("/pre-diagnosis", response_model=PreDiagnosisResponse)
async def ai_pre_diagnosis(request: PreDiagnosisRequest):
    """
    AI pre-diagnosis endpoint.
    
    Takes pet information and symptoms, returns possible conditions,
    recommended department, and follow-up questions.
    """
    result = await ai_service.pre_diagnosis(
        species=request.species,
        breed=request.breed,
        age=request.age,
        symptoms=request.symptoms
    )
    
    return PreDiagnosisResponse(
        possible_conditions=result.get("possible_conditions", []),
        recommended_department=result.get("recommended_department", "内科"),
        follow_up_questions=result.get("follow_up_questions", []),
        emergency_level=result.get("emergency_level", 5),
        suggested_exams=result.get("suggested_exams", []),
        notes=result.get("notes", "")
    )

@router.post("/generate-soap", response_model=SoapGenerationResponse)
async def generate_soap_from_voice(request: SoapGenerationRequest):
    """
    Generate SOAP format medical record from voice transcript.
    
    Converts doctor's voice notes into structured SOAP format.
    """
    result = await ai_service.generate_soap_note(request.voice_text)
    
    return SoapGenerationResponse(
        subjective=result.get("subjective", ""),
        objective=result.get("objective", ""),
        assessment=result.get("assessment", ""),
        plan=result.get("plan", "")
    )

@router.post("/check-drug-interaction", response_model=DrugInteractionResponse)
async def check_drug_interaction(request: DrugInteractionRequest):
    """
    Check for drug interactions in a prescription.
    
    Analyzes drug combinations for potential conflicts.
    """
    result = await ai_service.check_drug_interaction(request.drugs)
    
    return DrugInteractionResponse(
        has_conflict=result.get("has_conflict", False),
        conflicts=result.get("conflicts", [])
    )

@router.get("/health")
async def ai_health_check():
    """Check AI service health"""
    from app.core.config import settings
    return {
        "status": "available" if settings.OPENAI_API_KEY else "not_configured",
        "model": settings.LLM_MODEL if settings.OPENAI_API_KEY else None
    }
