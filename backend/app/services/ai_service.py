import json
import openai
from typing import Dict, Optional, List
from app.core.config import settings
from app.core.ai_prompts import PRE_DIAGNOSIS_PROMPT, SOAP_GENERATION_PROMPT


class AIService:
    def __init__(self):
        openai.api_key = settings.OPENAI_API_KEY
        self.model = settings.LLM_MODEL

    async def pre_diagnosis(
        self,
        species: str,
        breed: str,
        age: str,
        symptoms: str
    ) -> Dict:
        """AI pre-diagnosis based on symptoms"""
        if not settings.OPENAI_API_KEY:
            return {
                "possible_conditions": [],
                "recommended_department": "内科",
                "follow_up_questions": [],
                "emergency_level": 5,
                "suggested_exams": [],
                "notes": "AI服务未配置，请直接面诊"
            }

        prompt = PRE_DIAGNOSIS_PROMPT.format(
            species=species,
            breed=breed,
            age=age,
            symptoms=symptoms
        )

        try:
            response = await openai.ChatCompletion.acreate(
                model=self.model,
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

            content = response.choices[0].message.content
            return json.loads(content)
        except Exception as e:
            return {
                "error": str(e),
                "possible_conditions": [],
                "emergency_level": 5,
                "notes": "AI分析失败，请直接面诊"
            }

    async def generate_soap_note(
        self,
        voice_transcript: str
    ) -> Dict:
        """Generate SOAP format medical record from voice"""
        if not settings.OPENAI_API_KEY:
            return {
                "subjective": voice_transcript,
                "objective": "",
                "assessment": "",
                "plan": ""
            }

        prompt = SOAP_GENERATION_PROMPT.format(voice_transcript=voice_transcript)

        try:
            response = await openai.ChatCompletion.acreate(
                model=self.model,
                messages=[
                    {"role": "user", "content": prompt}
                ],
                temperature=0.2
            )

            return json.loads(response.choices[0].message.content)
        except Exception as e:
            return {
                "error": str(e),
                "raw_text": voice_transcript
            }

    async def check_drug_interaction(
        self,
        drugs: List[Dict]
    ) -> Dict:
        """Check drug interactions"""
        # TODO: Implement drug interaction checking
        return {
            "has_conflict": False,
            "conflicts": []
        }


ai_service = AIService()
