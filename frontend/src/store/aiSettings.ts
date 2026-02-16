import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { AISettings, AIProvider, PromptTemplate } from '@/types/ai';
import {
  getAISettings,
  updateAIProvider,
  updatePromptTemplate,
  saveAPIKey,
} from '@/api/aiSettings';

export const useAISettingsStore = defineStore('aiSettings', () => {
  // State
  const settings = ref<AISettings | null>(null);
  const loading = ref(false);
  const saving = ref(false);

  // Getters (computed)
  const currentProvider = computed<AIProvider | undefined>(() => {
    if (!settings.value) return undefined;
    return settings.value.providers.find(
      (p) => p.id === settings.value?.currentProvider
    );
  });

  const configuredProviders = computed<AIProvider[]>(() => {
    if (!settings.value) return [];
    return settings.value.providers.filter((p) => p.configured);
  });

  const availableModels = computed<string[]>(() => {
    return currentProvider.value?.models || [];
  });

  const promptTemplates = computed<PromptTemplate[]>(() => {
    return settings.value?.templates || [];
  });

  const totalUsage = computed<number>(() => {
    if (!settings.value?.usageStats) return 0;
    return settings.value.usageStats.reduce(
      (sum, stat) => sum + (stat.totalCalls || 0),
      0
    );
  });

  const totalCost = computed<number>(() => {
    if (!settings.value?.usageStats) return 0;
    return settings.value.usageStats.reduce((sum, stat) => sum + (stat.cost || 0), 0);
  });

  // Actions
  async function fetchSettings(): Promise<void> {
    loading.value = true;
    try {
      const data = await getAISettings();
      settings.value = data;
    } catch (error) {
      console.error('Failed to fetch AI settings:', error);
      throw error;
    } finally {
      loading.value = false;
    }
  }

  async function updateProvider(
    providerId: string,
    config: Partial<AIProvider>
  ): Promise<void> {
    saving.value = true;
    try {
      const updatedProvider = await updateAIProvider(providerId, config);
      if (settings.value) {
        const index = settings.value.providers.findIndex((p) => p.id === providerId);
        if (index !== -1) {
          settings.value.providers[index] = {
            ...settings.value.providers[index],
            ...updatedProvider,
          };
        }
      }
    } catch (error) {
      console.error('Failed to update provider:', error);
      throw error;
    } finally {
      saving.value = false;
    }
  }

  async function setActiveProvider(providerId: string, model: string): Promise<void> {
    saving.value = true;
    try {
      await updateAIProvider(providerId, { currentModel: model });
      if (settings.value) {
        settings.value.currentProvider = providerId;
        settings.value.currentModel = model;
      }
    } catch (error) {
      console.error('Failed to set active provider:', error);
      throw error;
    } finally {
      saving.value = false;
    }
  }

  async function saveProviderAPIKey(providerId: string, apiKey: string): Promise<void> {
    saving.value = true;
    try {
      await saveAPIKey(providerId, apiKey);
      if (settings.value) {
        const provider = settings.value.providers.find((p) => p.id === providerId);
        if (provider) {
          provider.configured = true;
        }
      }
    } catch (error) {
      console.error('Failed to save API key:', error);
      throw error;
    } finally {
      saving.value = false;
    }
  }

  async function updateTemplate(template: PromptTemplate): Promise<void> {
    saving.value = true;
    try {
      const updatedTemplate = await updatePromptTemplate(template);
      if (settings.value) {
        const index = settings.value.templates.findIndex((t) => t.id === template.id);
        if (index !== -1) {
          settings.value.templates[index] = updatedTemplate;
        } else {
          settings.value.templates.push(updatedTemplate);
        }
      }
    } catch (error) {
      console.error('Failed to update template:', error);
      throw error;
    } finally {
      saving.value = false;
    }
  }

  return {
    // State
    settings,
    loading,
    saving,
    // Getters
    currentProvider,
    configuredProviders,
    availableModels,
    promptTemplates,
    totalUsage,
    totalCost,
    // Actions
    fetchSettings,
    updateProvider,
    setActiveProvider,
    saveProviderAPIKey,
    updateTemplate,
  };
});
