from abc import ABC, abstractmethod
from typing import Dict, List, Optional, Any
from app.core.config import settings


class BaseAIProvider(ABC):
    """AI Provider抽象基类"""
    
    def __init__(self):
        self.config = self._get_config()
    
    @abstractmethod
    def _get_config(self) -> Dict[str, Any]:
        """获取提供商配置"""
        pass
    
    @abstractmethod
    async def chat_completion(
        self,
        messages: List[Dict[str, str]],
        model: Optional[str] = None,
        temperature: float = 0.3,
        max_tokens: int = 1000
    ) -> str:
        """调用聊天补全API"""
        pass
    
    def is_configured(self) -> bool:
        """检查是否已配置"""
        return bool(self.config.get('api_key'))


class OpenAIProvider(BaseAIProvider):
    """OpenAI提供商"""
    
    def __init__(self):
        super().__init__()
        from openai import AsyncOpenAI
        self.client = AsyncOpenAI(
            api_key=self.config['api_key'],
            base_url=self.config['base_url']
        )
    
    def _get_config(self) -> Dict[str, Any]:
        return {
            'api_key': settings.OPENAI_API_KEY,
            'model': settings.OPENAI_MODEL,
            'base_url': settings.OPENAI_BASE_URL
        }
    
    async def chat_completion(
        self,
        messages: List[Dict[str, str]],
        model: Optional[str] = None,
        temperature: float = 0.3,
        max_tokens: int = 1000
    ) -> str:
        response = await self.client.chat.completions.create(
            model=model or self.config['model'],
            messages=messages,
            temperature=temperature,
            max_tokens=max_tokens
        )
        
        return response.choices[0].message.content


class DeepSeekProvider(BaseAIProvider):
    """DeepSeek提供商"""
    
    def __init__(self):
        super().__init__()
        from openai import AsyncOpenAI
        self.client = AsyncOpenAI(
            api_key=self.config['api_key'],
            base_url=self.config['base_url']
        )
    
    def _get_config(self) -> Dict[str, Any]:
        return {
            'api_key': settings.DEEPSEEK_API_KEY,
            'model': settings.DEEPSEEK_MODEL,
            'base_url': settings.DEEPSEEK_BASE_URL
        }
    
    async def chat_completion(
        self,
        messages: List[Dict[str, str]],
        model: Optional[str] = None,
        temperature: float = 0.3,
        max_tokens: int = 1000
    ) -> str:
        # DeepSeek使用OpenAI兼容的API格式
        response = await self.client.chat.completions.create(
            model=model or self.config['model'],
            messages=messages,
            temperature=temperature,
            max_tokens=max_tokens
        )
        
        return response.choices[0].message.content


class KimiProvider(BaseAIProvider):
    """Kimi (Moonshot)提供商"""
    
    def __init__(self):
        super().__init__()
        from openai import AsyncOpenAI
        self.client = AsyncOpenAI(
            api_key=self.config['api_key'],
            base_url=self.config['base_url']
        )
    
    def _get_config(self) -> Dict[str, Any]:
        return {
            'api_key': settings.KIMI_API_KEY,
            'model': settings.KIMI_MODEL,
            'base_url': settings.KIMI_BASE_URL
        }
    
    async def chat_completion(
        self,
        messages: List[Dict[str, str]],
        model: Optional[str] = None,
        temperature: float = 0.3,
        max_tokens: int = 1000
    ) -> str:
        # Kimi使用OpenAI兼容的API格式
        response = await self.client.chat.completions.create(
            model=model or self.config['model'],
            messages=messages,
            temperature=temperature,
            max_tokens=max_tokens
        )
        
        return response.choices[0].message.content


class MiniMaxProvider(BaseAIProvider):
    """MiniMax提供商"""
    
    def _get_config(self) -> Dict[str, Any]:
        return {
            'api_key': settings.MINIMAX_API_KEY,
            'group_id': settings.MINIMAX_GROUP_ID,
            'model': settings.MINIMAX_MODEL,
            'base_url': settings.MINIMAX_BASE_URL
        }
    
    def is_configured(self) -> bool:
        return bool(self.config.get('api_key') and self.config.get('group_id'))
    
    async def chat_completion(
        self,
        messages: List[Dict[str, str]],
        model: Optional[str] = None,
        temperature: float = 0.3,
        max_tokens: int = 1000
    ) -> str:
        import aiohttp
        
        url = f"{self.config['base_url']}/text/chatcompletion_v2"
        
        headers = {
            "Authorization": f"Bearer {self.config['api_key']}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "model": model or self.config['model'],
            "messages": messages,
            "temperature": temperature,
            "max_tokens": max_tokens
        }
        
        async with aiohttp.ClientSession() as session:
            async with session.post(url, headers=headers, json=payload) as response:
                result = await response.json()
                if response.status == 200:
                    return result['choices'][0]['message']['content']
                else:
                    raise Exception(f"MiniMax API error: {result}")


class AIProviderFactory:
    """AI提供商工厂"""
    
    _providers = {
        'openai': OpenAIProvider,
        'deepseek': DeepSeekProvider,
        'kimi': KimiProvider,
        'minimax': MiniMaxProvider
    }
    
    @classmethod
    def get_provider(cls, provider_name: Optional[str] = None) -> BaseAIProvider:
        """获取AI提供商实例"""
        provider_name = provider_name or settings.AI_PROVIDER
        
        if provider_name not in cls._providers:
            raise ValueError(f"Unknown AI provider: {provider_name}")
        
        return cls._providers[provider_name]()
    
    @classmethod
    def list_providers(cls) -> List[str]:
        """列出所有支持的提供商"""
        return list(cls._providers.keys())
    
    @classmethod
    def get_available_providers(cls) -> List[Dict[str, str]]:
        """获取已配置的提供商列表"""
        available = []
        for name, provider_class in cls._providers.items():
            provider = provider_class()
            if provider.is_configured():
                available.append({
                    'name': name,
                    'model': provider.config.get('model', ''),
                    'configured': True
                })
        return available
