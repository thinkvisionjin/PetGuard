import axios from 'axios';
import type { AISettings, AIProvider, PromptTemplate, AIUsageStats } from '@/types/ai';

export function getAISettings() {
  return axios.get<AISettings>('/api/ai/settings');
}

export function updateAIProvider(providerId: string, config: Partial<AIProvider>) {
  return axios.put<AIProvider>(`/api/ai/settings/providers/${providerId}`, config);
}

export function saveAPIKey(providerId: string, apiKey: string) {
  return axios.post(`/api/ai/settings/providers/${providerId}/apikey`, { apiKey });
}

export function testAIProvider(providerId: string) {
  return axios.post(`/api/ai/settings/providers/${providerId}/test`);
}

export function updatePromptTemplate(template: PromptTemplate) {
  return axios.put<PromptTemplate>(`/api/ai/settings/templates/${template.id}`, template);
}

export function resetPromptTemplate(templateId: string) {
  return axios.post<PromptTemplate>(`/api/ai/settings/templates/${templateId}/reset`);
}

export function getAIUsageStats(days?: number) {
  const params = days ? { days } : undefined;
  return axios.get<AIUsageStats[]>('/api/ai/settings/usage', { params });
}
