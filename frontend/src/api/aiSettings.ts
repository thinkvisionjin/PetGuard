import { get, post, put } from '@/api';
import type { AISettings, AIProvider, PromptTemplate, AIUsageStats } from '@/types/ai';

export function getAISettings(): Promise<AISettings> {
  return get<AISettings>('/ai/settings');
}

export function updateAIProvider(providerId: string, config: Partial<AIProvider>): Promise<AIProvider> {
  return put<AIProvider>(`/ai/settings/providers/${providerId}`, config);
}

export function saveAPIKey(providerId: string, apiKey: string): Promise<void> {
  return post(`/ai/settings/providers/${providerId}/apikey`, { apiKey });
}

export function testAIProvider(providerId: string): Promise<void> {
  return post(`/ai/settings/providers/${providerId}/test`);
}

export function updatePromptTemplate(template: PromptTemplate): Promise<PromptTemplate> {
  return put<PromptTemplate>(`/ai/settings/templates/${template.id}`, template);
}

export function resetPromptTemplate(templateId: string): Promise<PromptTemplate> {
  return post<PromptTemplate>(`/ai/settings/templates/${templateId}/reset`);
}

export function getAIUsageStats(days?: number): Promise<AIUsageStats[]> {
  return get<AIUsageStats[]>('/ai/settings/usage', { days });
}
