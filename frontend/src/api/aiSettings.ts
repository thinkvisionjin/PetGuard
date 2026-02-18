import type { AISettings, AIProvider, PromptTemplate } from '@/types/ai';
import { get, put, post } from './index';

export function getAISettings() {
  return get<{ data: AISettings }>('/ai/settings');
}

export function updateAIProvider(providerId: string, config: Partial<AIProvider>) {
  return put(`/ai/settings/providers/${providerId}`, config);
}

export function saveAPIKey(providerId: string, apiKey: string) {
  return post(`/ai/settings/providers/${providerId}/apikey`, { apiKey });
}

export function testAIProvider(providerId: string) {
  return post(`/ai/settings/providers/${providerId}/test`);
}

export function updatePromptTemplate(template: PromptTemplate) {
  return put(`/ai/settings/templates/${template.id}`, template);
}

export function resetPromptTemplate(templateId: string) {
  return post(`/ai/settings/templates/${templateId}/reset`);
}

export function getAIUsageStats(days: number = 30) {
  return get(`/ai/settings/usage`, { days });
}
