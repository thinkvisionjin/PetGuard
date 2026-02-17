import { defineStore } from 'pinia';
import type { AISettings, AIProvider, PromptTemplate } from '@/types/ai';
import {
  getAISettings,
  updateAIProvider,
  updatePromptTemplate,
  saveAPIKey,
} from '@/api/aiSettings';

interface AISettingsState {
  settings: AISettings | null;
  loading: boolean;
  saving: boolean;
}

export const useAISettingsStore = defineStore({
  id: 'aiSettings',
  state: (): AISettingsState => ({
    settings: null,
    loading: false,
    saving: false,
  }),
  getters: {
    currentProvider(): AIProvider | undefined {
      if (!this.settings) return undefined;
      return this.settings.providers.find(
        (p) => p.id === this.settings?.currentProvider
      );
    },
    configuredProviders(): AIProvider[] {
      if (!this.settings) return [];
      return this.settings.providers.filter((p) => p.configured);
    },
    availableModels(): string[] {
      return this.currentProvider?.models || [];
    },
    promptTemplates(): PromptTemplate[] {
      return this.settings?.templates || [];
    },
    totalUsage(): number {
      if (!this.settings?.usageStats) return 0;
      return this.settings.usageStats.reduce(
        (sum, stat) => sum + (stat.totalCalls || 0),
        0
      );
    },
    totalCost(): number {
      if (!this.settings?.usageStats) return 0;
      return this.settings.usageStats.reduce(
        (sum, stat) => sum + (stat.cost || 0),
        0
      );
    },
  },
  actions: {
    setLoading(value: boolean) {
      this.loading = value;
    },
    setSaving(value: boolean) {
      this.saving = value;
    },
    setSettings(data: AISettings | null) {
      this.settings = data;
    },

    async fetchSettings(): Promise<void> {
      this.setLoading(true);
      try {
        const data = await getAISettings();
        this.setSettings(data);
      } catch (error) {
        console.error('Failed to fetch AI settings:', error);
        throw error;
      } finally {
        this.setLoading(false);
      }
    },

    async updateProvider(
      providerId: string,
      config: Partial<AIProvider>
    ): Promise<void> {
      this.setSaving(true);
      try {
        const updatedProvider = await updateAIProvider(providerId, config);
        if (this.settings) {
          const index = this.settings.providers.findIndex((p) => p.id === providerId);
          if (index !== -1) {
            this.settings.providers[index] = {
              ...this.settings.providers[index],
              ...updatedProvider,
            };
          }
        }
      } catch (error) {
        console.error('Failed to update provider:', error);
        throw error;
      } finally {
        this.setSaving(false);
      }
    },

    async setActiveProvider(providerId: string, model: string): Promise<void> {
      this.setSaving(true);
      try {
        await updateAIProvider(providerId, { currentModel: model });
        if (this.settings) {
          this.settings.currentProvider = providerId;
          this.settings.currentModel = model;
        }
      } catch (error) {
        console.error('Failed to set active provider:', error);
        throw error;
      } finally {
        this.setSaving(false);
      }
    },

    async saveProviderAPIKey(providerId: string, apiKey: string): Promise<void> {
      this.setSaving(true);
      try {
        await saveAPIKey(providerId, apiKey);
        if (this.settings) {
          const provider = this.settings.providers.find((p) => p.id === providerId);
          if (provider) {
            provider.configured = true;
          }
        }
      } catch (error) {
        console.error('Failed to save API key:', error);
        throw error;
      } finally {
        this.setSaving(false);
      }
    },

    async updateTemplate(template: PromptTemplate): Promise<void> {
      this.setSaving(true);
      try {
        const updatedTemplate = await updatePromptTemplate(template);
        if (this.settings) {
          const index = this.settings.templates.findIndex((t) => t.id === template.id);
          if (index !== -1) {
            this.settings.templates[index] = updatedTemplate;
          } else {
            this.settings.templates.push(updatedTemplate);
          }
        }
      } catch (error) {
        console.error('Failed to update template:', error);
        throw error;
      } finally {
        this.setSaving(false);
      }
    },
  },
  persist: true,
});
