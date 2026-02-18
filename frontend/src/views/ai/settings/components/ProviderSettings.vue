<template>
  <div class="provider-settings">
    <a-row :gutter="[24, 24]">
      <a-col :span="24">
        <a-card title="当前AI配置" :bordered="false">
          <a-form layout="vertical">
            <a-form-item label="默认AI提供商">
              <a-select
                v-model:value="selectedProvider"
                style="width: 300px"
                @change="handleProviderChange"
              >
                <a-select-option
                  v-for="provider in configuredProviders"
                  :key="provider.id"
                  :value="provider.id"
                >
                  <span class="flex items-center gap-2">
                    {{ provider.displayName }}
                    <a-tag v-if="provider.id === settings?.currentProvider" color="blue">
                      当前使用
                    </a-tag>
                  </span>
                </a-select-option>
              </a-select>
            </a-form-item>
            
            <a-form-item label="默认模型">
              <a-select
                v-model:value="selectedModel"
                style="width: 300px"
                :disabled="!selectedProvider"
              >
                <a-select-option
                  v-for="model in currentProvider?.models || []"
                  :key="model"
                  :value="model"
                >
                  {{ model }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-form>
          
          <a-button
            type="primary"
            :loading="saving"
            @click="handleSaveActiveProvider"
            :disabled="!selectedProvider || !selectedModel"
          >
            保存配置
          </a-button>
        </a-card>
      </a-col>
      
      <a-col :span="24">
        <a-card title="AI提供商管理" :bordered="false">
          <a-list :data-source="settings?.providers || []" :loading="loading">
            <template #renderItem="{ item: provider }">
              <a-list-item>
                <a-list-item-meta>
                  <template #title>
                    <div class="flex items-center justify-between">
                      <span class="text-lg font-medium">{{ provider.displayName }}</span>
                      <a-space>
                        <a-tag :color="provider.configured ? 'success' : 'default'">
                          {{ provider.configured ? '已配置' : '未配置' }}
                        </a-tag>
                        <a-button
                          type="link"
                          @click="handleEditProvider(provider)"
                        >
                          {{ provider.configured ? '编辑' : '配置' }}
                        </a-button>
                      </a-space>
                    </div>
                  </template>
                  <template #description>
                    <div class="text-gray-500 mt-2">
                      {{ provider.description }}
                    </div>
                    <div class="mt-2">
                      <a-tag v-for="model in provider.models" :key="model" class="mr-2">
                        {{ model }}
                      </a-tag>
                    </div>
                  </template>
                </a-list-item-meta>
              </a-list-item>
            </template>
          </a-list>
        </a-card>
      </a-col>
    </a-row>
    
    <!-- Provider Config Modal -->
    <a-modal
      v-model:visible="configModalVisible"
      :title="`配置 ${editingProvider?.displayName}`"
      @ok="handleSaveProviderConfig"
      :confirm-loading="saving"
    >
      <a-form layout="vertical">
        <a-form-item label="API Key" required>
          <a-input-password
            v-model:value="providerForm.apiKey"
            placeholder="输入您的API Key"
          />
        </a-form-item>
        <a-form-item label="Base URL (可选)">
          <a-input
            v-model:value="providerForm.baseUrl"
            placeholder="自定义API地址"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { message } from 'ant-design-vue';
import { useAISettingsStore } from '@/store/aiSettings';
import type { AIProvider } from '@/types/ai';

const store = useAISettingsStore();

const loading = computed(() => store.loading);
const saving = computed(() => store.saving);
const settings = computed(() => store.settings);
const configuredProviders = computed(() => store.configuredProviders);
const currentProvider = computed(() => store.currentProvider);

const selectedProvider = ref('');
const selectedModel = ref('');
const configModalVisible = ref(false);
const editingProvider = ref<AIProvider | null>(null);
const providerForm = ref({
  apiKey: '',
  baseUrl: '',
});

watch(() => store.settings, (newSettings) => {
  if (newSettings) {
    selectedProvider.value = newSettings.currentProvider;
    selectedModel.value = newSettings.currentModel;
  }
}, { immediate: true });

function handleProviderChange(providerId: string) {
  const provider = settings.value?.providers.find(p => p.id === providerId);
  if (provider && provider.models.length > 0) {
    selectedModel.value = provider.models[0];
  }
}

async function handleSaveActiveProvider() {
  await store.setActiveProvider(selectedProvider.value, selectedModel.value);
  message.success('AI配置已更新');
}

function handleEditProvider(provider: AIProvider) {
  editingProvider.value = provider;
  providerForm.value = {
    apiKey: provider.apiKey || '',
    baseUrl: provider.baseUrl || '',
  };
  configModalVisible.value = true;
}

async function handleSaveProviderConfig() {
  if (!editingProvider.value || !providerForm.value.apiKey) {
    message.error('请填写API Key');
    return;
  }
  
  await store.saveProviderAPIKey(editingProvider.value.id, providerForm.value.apiKey);
  await store.updateProvider(editingProvider.value.id, {
    baseUrl: providerForm.value.baseUrl || undefined,
  });
  
  configModalVisible.value = false;
  message.success('提供商配置已保存');
}
</script>

<style scoped lang="less">
.provider-settings {
  padding: 24px;
}
</style>
