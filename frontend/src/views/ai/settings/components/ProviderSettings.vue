<template>
  <div class="provider-settings">
    <h2>AI提供商设置</h2>

    <!-- Section 1: Current AI Config -->
    <a-card title="当前AI配置" class="config-card">
      <a-form layout="vertical">
        <a-form-item label="提供商">
          <a-select
            v-model:value="selectedProvider"
            placeholder="选择提供商"
            @change="onProviderChange"
          >
            <a-select-option
              v-for="provider in configuredProviders"
              :key="provider.id"
              :value="provider.id"
            >
              {{ provider.name }}
            </a-select-option>
          </a-select>
        </a-form-item>

        <a-form-item label="模型">
          <a-select
            v-model:value="selectedModel"
            placeholder="选择模型"
            :disabled="!selectedProvider"
          >
            <a-select-option
              v-for="model in availableModels"
              :key="model"
              :value="model"
            >
              {{ model }}
            </a-select-option>
          </a-select>
        </a-form-item>

        <a-form-item>
          <a-button
            type="primary"
            @click="saveConfig"
            :loading="store.saving"
            :disabled="!selectedProvider || !selectedModel"
          >
            <template #icon><SaveOutlined /></template>
            保存配置
          </a-button>
        </a-form-item>
      </a-form>
    </a-card>

    <!-- Section 2: Provider Management -->
    <a-card title="提供商管理" class="management-card">
      <a-list :data-source="settings?.providers || []" bordered>
        <template #renderItem="{ item }">
          <a-list-item>
            <a-list-item-meta
              :title="item.name"
              :description="item.description || '暂无描述'"
            >
              <template #avatar>
                <a-avatar :style="{ backgroundColor: item.configured ? '#52c41a' : '#ff4d4f' }">
                  <CheckCircleOutlined v-if="item.configured" />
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
                配置
              </a-button>
              <a-switch
                :checked="item.configured"
                @change="(checked) => toggleProvider(item.id, checked)"
                :loading="store.saving"
              />
            </template>
          </a-list-item>
        </template>
      </a-list>
    </a-card>

    <!-- Section 3: Config Modal -->
    <a-modal
      v-model:open="configModalVisible"
      :title="`配置 ${editingProvider?.name}`"
      @ok="saveProviderConfig"
      @cancel="closeConfigModal"
      :confirmLoading="savingConfig"
    >
      <a-form layout="vertical">
        <a-form-item label="API Key">
          <a-input-password
            v-model:value="providerConfig.apiKey"
            placeholder="输入API密钥"
          />
        </a-form-item>
        <a-form-item label="Base URL (可选)">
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
import { ref, computed, watch, onMounted } from 'vue';
import { useAISettingsStore } from '@/store/aiSettings';
import type { AIProvider } from '@/types/ai';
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
const configModalVisible = ref(false);
const savingConfig = ref(false);
const editingProvider = ref<AIProvider | null>(null);
const providerConfig = ref({
  apiKey: '',
  baseUrl: '',
});

// Computed properties using correct store interface
const settings = computed(() => store.settings);
const currentProvider = computed(() => store.currentProvider);
const configuredProviders = computed(() => store.configuredProviders);
const availableModels = computed(() => store.availableModels);

// Watch for store changes to sync local state
watch(
  () => currentProvider.value,
  (provider) => {
    if (provider) {
      selectedProvider.value = provider.id || '';
      selectedModel.value = provider.currentModel || '';
    }
  },
  { immediate: true }
);

// Watch for settings changes to update selected provider/model
watch(
  () => settings.value,
  (newSettings) => {
    if (newSettings) {
      selectedProvider.value = newSettings.currentProvider || '';
      selectedModel.value = newSettings.currentModel || '';
    }
  },
  { immediate: true }
);

// Handlers
const onProviderChange = (providerId: string) => {
  selectedModel.value = '';
  const provider = settings.value?.providers.find(p => p.id === providerId);
  if (provider?.models?.length === 1) {
    selectedModel.value = provider.models[0];
  }
};

const saveConfig = async () => {
  if (!selectedProvider.value || !selectedModel.value) {
    message.error('请选择提供商和模型');
    return;
  }

  try {
    await store.setActiveProvider(selectedProvider.value, selectedModel.value);
    message.success('配置保存成功');
  } catch (error) {
    message.error('保存配置失败');
    console.error('Save config error:', error);
  }
};

const toggleProvider = async (providerId: string, configured: boolean) => {
  try {
    await store.updateProvider(providerId, { configured });
    message.success(`提供商已${configured ? '配置' : '取消配置'}`);
  } catch (error) {
    message.error('更新提供商状态失败');
    console.error('Toggle provider error:', error);
  }
};

const openConfigModal = (provider: AIProvider) => {
  editingProvider.value = provider;
  providerConfig.value = {
    apiKey: '',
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
    // Update provider base URL
    await store.updateProvider(editingProvider.value.id, {
      baseUrl: providerConfig.value.baseUrl,
    });
    
    // Save API key if provided
    if (providerConfig.value.apiKey) {
      await store.saveProviderAPIKey(editingProvider.value.id, providerConfig.value.apiKey);
    }
    
    message.success('提供商配置保存成功');
    closeConfigModal();
  } catch (error) {
    message.error('保存提供商配置失败');
    console.error('Save provider config error:', error);
  } finally {
    savingConfig.value = false;
  }
};

// Initialize store on mount
onMounted(() => {
  store.fetchSettings();
});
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
