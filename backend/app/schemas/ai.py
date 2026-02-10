from pydantic import BaseModel
from typing import List, Optional

class PreDiagnosisRequest(BaseModel):
    species: str
    breed: str
    age: str
    symptoms: str

class PossibleCondition(BaseModel):
    name: str
    probability: float
    urgency: str
    description: str

class PreDiagnosisResponse(BaseModel):
    possible_conditions: List[PossibleCondition]
    recommended_department: str
    follow_up_questions: List[str]
    emergency_level: int
    suggested_exams: List[str]
    notes: str

class SoapGenerationRequest(BaseModel):
    voice_text: str

class SoapGenerationResponse(BaseModel):
    subjective: str
    objective: str
    assessment: str
    plan: str

class DrugInteractionRequest(BaseModel):
    drugs: List[dict]

class DrugInteractionResponse(BaseModel):
    has_conflict: bool
    conflicts: List[dict]

class AIProviderDetail(BaseModel):
    name: str
    model: str
    configured: bool

class AIProviderInfo(BaseModel):
    current_provider: str
    available_providers: List[AIProviderDetail]
    all_providers: List[str]

class AIProviderSwitchRequest(BaseModel):
    provider: str  # openai, deepseek, kimi, minimax
    temporary: bool = False  # True=仅本次请求, False=持久化切换
