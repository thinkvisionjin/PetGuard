from fastapi import APIRouter, Depends, Query
from typing import Optional
from app.services.ai_service import AIService, ai_service
from app.schemas.ai import (
    PreDiagnosisRequest, 
    PreDiagnosisResponse,
    SoapGenerationRequest,
    SoapGenerationResponse,
    DrugInteractionRequest,
    DrugInteractionResponse,
    AIProviderInfo,
    AIProviderSwitchRequest
)

router = APIRouter()


@router.post("/pre-diagnosis", response_model=PreDiagnosisResponse)
async def ai_pre_diagnosis(
    request: PreDiagnosisRequest,
    provider: Optional[str] = Query(None, description="AI提供商 (openai/deepseek/kimi/minimax)")
):
    """
    AI预问诊接口
    
    接收宠物信息和症状描述，返回可能的疾病、推荐科室和后续问题
    支持通过provider参数切换AI模型
    """
    service = AIService(provider) if provider else ai_service
    
    result = await service.pre_diagnosis(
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
async def generate_soap_from_voice(
    request: SoapGenerationRequest,
    provider: Optional[str] = Query(None, description="AI提供商 (openai/deepseek/kimi/minimax)")
):
    """
    从语音生成SOAP格式病历
    
    将医生的口述内容转换为结构化的SOAP病历格式
    支持通过provider参数切换AI模型
    """
    service = AIService(provider) if provider else ai_service
    result = await service.generate_soap_note(request.voice_text)
    
    return SoapGenerationResponse(
        subjective=result.get("subjective", ""),
        objective=result.get("objective", ""),
        assessment=result.get("assessment", ""),
        plan=result.get("plan", "")
    )


@router.post("/check-drug-interaction", response_model=DrugInteractionResponse)
async def check_drug_interaction(
    request: DrugInteractionRequest,
    provider: Optional[str] = Query(None, description="AI提供商 (openai/deepseek/kimi/minimax)")
):
    """
    检查药物相互作用
    
    分析处方中的药物组合是否存在配伍禁忌
    支持通过provider参数切换AI模型
    """
    service = AIService(provider) if provider else ai_service
    result = await service.check_drug_interaction(request.drugs)
    
    return DrugInteractionResponse(
        has_conflict=result.get("has_conflict", False),
        conflicts=result.get("conflicts", [])
    )


@router.get("/providers", response_model=AIProviderInfo)
async def list_ai_providers():
    """
    获取AI提供商信息
    
    返回当前配置的提供商和所有可用的提供商列表
    """
    return AIService.get_provider_info()


@router.get("/health")
async def ai_health_check():
    """检查AI服务健康状态"""
    info = AIService.get_provider_info()
    available = info["available_providers"]
    current = info["current_provider"]
    
    current_configured = any(
        p["name"] == current for p in available
    )
    
    return {
        "status": "available" if available else "not_configured",
        "current_provider": current,
        "configured_providers": [p["name"] for p in available],
        "all_supported_providers": info["all_providers"],
        "current_provider_configured": current_configured
    }
