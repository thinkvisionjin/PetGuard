import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { AIProvider, AIModel, AIUsageStats, PromptTemplate, AISettings } from '@/types/ai';
import { getAISettings, updateAIProvider, updatePromptTemplate, saveAPIKey } from '@/api/aiSettings';

export const useAISettingsStore = defineStore('aiSettings', () => {
  // State
  const settings = ref<AISettings | null>(null);
  const loading = ref(false);
  const saving = ref(false);
  
  // Getters
  const currentProvider = computed(() => {
    return settings.value?.providers.find(p => p.id === settings.value?.currentProvider);
  });
  
  const configuredProviders = computed(() => {
    return settings.value?.providers.filter(p => p.configured) || [];
  });
  
  const availableModels = computed(() => {
    const provider = currentProvider.value;
    return provider?.models || [];
  });
  
  const promptTemplates = computed(() => {
    return settings.value?.templates || [];
  });
  
  const totalUsage = computed(() => {
    return settings.value?.usageStats.reduce((acc, day) => acc + day.totalCalls, 0) || 0;
  });
  
  const totalCost = computed(() => {
    return settings.value?.usageStats.reduce((acc, day) => acc + day.cost, 0) || 0;
  });
  
  // Actions
  async function fetchSettings() {
    loading.value = true;
    try {
      const response = await getAISettings();
      settings.value = response.data;
    } finally {
      loading.value = false;
    }
  }
  
  async function updateProvider(providerId: string, config: Partial<AIProvider>) {
    saving.value = true;
    try {
      await updateAIProvider(providerId, config);
      await fetchSettings();
    } finally {
      saving.value = false;
    }
  }
  
  async function setActiveProvider(providerId: string, model: string) {
    saving.value = true;
    try {
      await updateAIProvider('current', { currentProvider: providerId, currentModel: model });
      await fetchSettings();
    } finally {
      saving.value = false;
    }
  }
  
  async function saveProviderAPIKey(providerId: string, apiKey: string) {
    saving.value = true;
    try {
      await saveAPIKey(providerId, apiKey);
      await fetchSettings();
    } finally {
      saving.value = false;
    }
  }
  
  async function updateTemplate(template: PromptTemplate) {
    saving.value = true;
    try {
      await updatePromptTemplate(template);
      await fetchSettings();
    } finally {
      saving.value = false;
    }
  }
  
  return {
    settings,
    loading,
    saving,
    currentProvider,
    configuredProviders,
    availableModels,
    promptTemplates,
    totalUsage,
    totalCost,
    fetchSettings,
    updateProvider,
    setActiveProvider,
    saveProviderAPIKey,
    updateTemplate,
  };
});
