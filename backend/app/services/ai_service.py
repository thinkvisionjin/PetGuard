import json
from typing import Dict, Optional, List
from app.core.config import settings
from app.core.ai_prompts import PRE_DIAGNOSIS_PROMPT, SOAP_GENERATION_PROMPT
from app.services.ai_providers import AIProviderFactory, BaseAIProvider


class AIService:
    """AI服务 - 支持多模型提供商"""
    
    def __init__(self, provider_name: Optional[str] = None):
        self.provider_name = provider_name or settings.AI_PROVIDER
        self.provider: BaseAIProvider = AIProviderFactory.get_provider(self.provider_name)
    
    def _is_configured(self) -> bool:
        """检查AI服务是否已配置"""
        return self.provider.is_configured()
    
    def _get_fallback_response(self) -> Dict:
        """获取默认回退响应"""
        return {
            "possible_conditions": [],
            "recommended_department": "内科",
            "follow_up_questions": [],
            "emergency_level": 5,
            "suggested_exams": [],
            "notes": f"AI服务未配置 (当前提供商: {self.provider_name})，请直接面诊"
        }
    
    async def pre_diagnosis(
        self, 
        species: str, 
        breed: str, 
        age: str, 
        symptoms: str
    ) -> Dict:
        """AI预问诊分析"""
        if not self._is_configured():
            return self._get_fallback_response()
        
        prompt = PRE_DIAGNOSIS_PROMPT.format(
            species=species,
            breed=breed,
            age=age,
            symptoms=symptoms
        )
        
        try:
            content = await self.provider.chat_completion(
                messages=[
                    {
                        "role": "system", 
                        "content": "你是一个专业的兽医助手，帮助进行预诊分析。"
                    },
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3,
                max_tokens=1000
            )
            
            return json.loads(content)
        except Exception as e:
            return {
                "error": str(e),
                "possible_conditions": [],
                "emergency_level": 5,
                "notes": f"AI分析失败 (提供商: {self.provider_name})，请直接面诊"
            }
    
    async def generate_soap_note(
        self,
        voice_transcript: str
    ) -> Dict:
        """从语音生成SOAP格式病历"""
        if not self._is_configured():
            return {
                "subjective": voice_transcript,
                "objective": "",
                "assessment": "",
                "plan": ""
            }
        
        prompt = SOAP_GENERATION_PROMPT.format(voice_transcript=voice_transcript)
        
        try:
            content = await self.provider.chat_completion(
                messages=[{"role": "user", "content": prompt}],
                temperature=0.2
            )
            
            return json.loads(content)
        except Exception as e:
            return {
                "error": str(e),
                "raw_text": voice_transcript
            }
    
    async def check_drug_interaction(
        self,
        drugs: List[Dict]
    ) -> Dict:
        """检查药物相互作用"""
        if not self._is_configured():
            return {
                "has_conflict": False,
                "conflicts": [],
                "notes": f"AI服务未配置 (提供商: {self.provider_name})"
            }
        
        from app.core.ai_prompts import DRUG_INTERACTION_CHECK_PROMPT
        
        prompt = DRUG_INTERACTION_CHECK_PROMPT.format(
            drug_list=json.dumps(drugs, ensure_ascii=False)
        )
        
        try:
            content = await self.provider.chat_completion(
                messages=[{"role": "user", "content": prompt}],
                temperature=0.1
            )
            
            return json.loads(content)
        except Exception as e:
            return {
                "has_conflict": False,
                "conflicts": [],
                "error": str(e)
            }
    
    @staticmethod
    def list_available_providers() -> List[Dict[str, str]]:
        """列出所有可用的AI提供商"""
        return AIProviderFactory.get_available_providers()
    
    @staticmethod
    def get_provider_info() -> Dict:
        """获取当前提供商信息"""
        providers = AIService.list_available_providers()
        current = settings.AI_PROVIDER
        
        return {
            "current_provider": current,
            "available_providers": providers,
            "all_providers": AIProviderFactory.list_providers()
        }


# 默认AI服务实例（使用配置中的默认提供商）
ai_service = AIService()
