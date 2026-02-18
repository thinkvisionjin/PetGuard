<template>
  <div class="provider-settings">
    <h2>Provider Settings</h2>

    <!-- Section 1: Current AI Config -->
    <a-card title="Current AI Configuration" class="config-card">
      <a-form layout="vertical">
        <a-form-item label="Provider">
          <a-select
            v-model:value="selectedProvider"
            placeholder="Select a provider"
            @change="onProviderChange"
          >
            <a-select-option
              v-for="provider in enabledProviders"
              :key="provider.id"
              :value="provider.id"
            >
              {{ provider.name }}
            </a-select-option>
          </a-select>
        </a-form-item>

        <a-form-item label="Model">
          <a-select
            v-model:value="selectedModel"
            placeholder="Select a model"
            :disabled="!selectedProvider"
          >
            <a-select-option
              v-for="model in availableModels"
              :key="model.id"
              :value="model.id"
            >
              {{ model.name }}
            </a-select-option>
          </a-select>
        </a-form-item>

        <a-form-item>
          <a-button
            type="primary"
            @click="saveConfig"
            :loading="saving"
            :disabled="!selectedProvider || !selectedModel"
          >
            <template #icon><SaveOutlined /></template>
            Save Configuration
          </a-button>
        </a-form-item>
      </a-form>
    </a-card>

    <!-- Section 2: Provider Management -->
    <a-card title="Provider Management" class="management-card">
      <a-list :data-source="providers" bordered>
        <template #renderItem="{ item }">
          <a-list-item>
            <a-list-item-meta
              :title="item.name"
              :description="item.description || 'No description'"
            >
              <template #avatar>
                <a-avatar :style="{ backgroundColor: item.enabled ? '#52c41a' : '#ff4d4f' }">
                  <CheckCircleOutlined v-if="item.enabled" />
                  <CloseCircleOutlined v-else />
                </a-avatar>
              </template>
            </a-list-item-meta>
            <template #actions>
              <a-button
                type="link"
                @click="openConfigModal(item)"
              >
                <SettingOutlined />
                Configure
              </a-button>
              <a-switch
                :checked="item.enabled"
                @change="(checked) => toggleProvider(item.id, checked)"
                :loading="item.loading"
              />
            </template>
          </a-list-item>
        </template>
      </a-list>
    </a-card>

    <!-- Section 3: Config Modal -->
    <a-modal
      v-model:open="configModalVisible"
      :title="`Configure ${editingProvider?.name}`"
      @ok="saveProviderConfig"
      @cancel="closeConfigModal"
      :confirmLoading="savingConfig"
    >
      <a-form layout="vertical">
        <a-form-item label="API Key">
          <a-input-password
            v-model:value="providerConfig.apiKey"
            placeholder="Enter API key"
          />
        </a-form-item>
        <a-form-item label="Base URL (Optional)">
          <a-input
            v-model:value="providerConfig.baseUrl"
            placeholder="https://api.example.com/v1"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useAISettingsStore } from '@/store/aiSettings';
import {
  SaveOutlined,
  SettingOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons-vue';
import { message } from 'ant-design-vue';

const store = useAISettingsStore();

// Local state
const selectedProvider = ref<string>('');
const selectedModel = ref<string>('');
const saving = ref(false);
const configModalVisible = ref(false);
const savingConfig = ref(false);
const editingProvider = ref<any>(null);
const providerConfig = ref({
  apiKey: '',
  baseUrl: '',
});

// Computed properties
const providers = computed(() => store.providers);
const enabledProviders = computed(() => store.enabledProviders);
const availableModels = computed(() => {
  if (!selectedProvider.value) return [];
  const provider = store.getProviderById(selectedProvider.value);
  return provider?.models || [];
});

// Watch for store changes to sync local state
watch(
  () => store.currentConfig,
  (config) => {
    if (config) {
      selectedProvider.value = config.providerId || '';
      selectedModel.value = config.modelId || '';
    }
  },
  { immediate: true }
);

// Handlers
const onProviderChange = (providerId: string) => {
  selectedModel.value = '';
  const provider = store.getProviderById(providerId);
  if (provider?.models?.length === 1) {
    selectedModel.value = provider.models[0].id;
  }
};

const saveConfig = async () => {
  if (!selectedProvider.value || !selectedModel.value) {
    message.error('Please select both provider and model');
    return;
  }

  saving.value = true;
  try {
    await store.saveCurrentConfig({
      providerId: selectedProvider.value,
      modelId: selectedModel.value,
    });
    message.success('Configuration saved successfully');
  } catch (error) {
    message.error('Failed to save configuration');
    console.error('Save config error:', error);
  } finally {
    saving.value = false;
  }
};

const toggleProvider = async (providerId: string, enabled: boolean) => {
  try {
    await store.updateProviderStatus(providerId, enabled);
    message.success(`Provider ${enabled ? 'enabled' : 'disabled'} successfully`);
  } catch (error) {
    message.error('Failed to update provider status');
    console.error('Toggle provider error:', error);
  }
};

const openConfigModal = (provider: any) => {
  editingProvider.value = provider;
  providerConfig.value = {
    apiKey: provider.apiKey || '',
    baseUrl: provider.baseUrl || '',
  };
  configModalVisible.value = true;
};

const closeConfigModal = () => {
  configModalVisible.value = false;
  editingProvider.value = null;
  providerConfig.value = { apiKey: '', baseUrl: '' };
};

const saveProviderConfig = async () => {
  if (!editingProvider.value) return;

  savingConfig.value = true;
  try {
    await store.updateProviderConfig(editingProvider.value.id, {
      apiKey: providerConfig.value.apiKey,
      baseUrl: providerConfig.value.baseUrl,
    });
    message.success('Provider configuration saved successfully');
    closeConfigModal();
  } catch (error) {
    message.error('Failed to save provider configuration');
    console.error('Save provider config error:', error);
  } finally {
    savingConfig.value = false;
  }
};

// Initialize store on mount
store.fetchProviders();
store.fetchCurrentConfig();
</script>

<style scoped lang="less">
.provider-settings {
  padding: 24px;

  h2 {
    margin-bottom: 24px;
    font-size: 24px;
    font-weight: 600;
  }

  .config-card {
    margin-bottom: 24px;
  }

  .management-card {
    margin-bottom: 24px;
  }
}
</style>
