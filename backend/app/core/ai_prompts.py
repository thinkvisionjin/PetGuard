PRE_DIAGNOSIS_PROMPT = """
你是一位专业的兽医助手。请根据以下信息生成预诊报告。

## 输入信息
- 宠物种类：{species}
- 品种：{breed}
- 年龄：{age}
- 症状描述：{symptoms}

## 输出格式（必须严格JSON）
{{
    "possible_conditions": [
        {{
            "name": "疾病名称",
            "probability": 0.8,
            "urgency": "high/medium/low",
            "description": "简要说明"
        }}
    ],
    "recommended_department": "内科/外科/皮肤科/急诊科",
    "follow_up_questions": ["需要进一步询问的问题1", "问题2"],
    "emergency_level": 1-10,
    "suggested_exams": ["建议检查项目1", "项目2"],
    "notes": "给医生的补充说明"
}}

## 注意事项
- 如果紧急程度≥8，必须建议去急诊科
- 不要给出确诊，仅提供可能性分析
- 对不确定的情况标注"需面诊"
- 输出必须是合法的JSON格式
"""

SOAP_GENERATION_PROMPT = """
请将以下医生的口述内容转换为SOAP格式的病历：

口述内容：
{voice_transcript}

请输出JSON格式：
{{
    "subjective": "主观描述",
    "objective": "客观检查",
    "assessment": "诊断评估",
    "plan": "治疗计划"
}}
"""

DRUG_INTERACTION_CHECK_PROMPT = """
请检查以下药品组合是否存在配伍禁忌：

药品列表：
{drug_list}

请输出JSON格式：
{{
    "has_conflict": true/false,
    "conflicts": [
        {{
            "drug1": "药品1",
            "drug2": "药品2",
            "severity": "high/medium/low",
            "description": "相互作用说明",
            "recommendation": "建议"
        }}
    ]
}}
"""
