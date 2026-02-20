# PetGuard Enhancement Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implement 4 major features: AI Settings Page, Backend API Integration, Data Dashboard, and Inventory Management

**Architecture:** Vue 3 + TypeScript frontend with Ant Design Vue, Mock API (later replaced by FastAPI backend), Pinia for state management, Vue-Chartjs for data visualization

**Tech Stack:** Vue 3, TypeScript, Ant Design Vue, Pinia, Axios, Chart.js, FastAPI (backend), PostgreSQL (database)

---

## Phase 1: AI Settings Page

**Objective:** Create comprehensive AI configuration page with provider management, API keys, usage statistics, and prompt templates.

### Task 1: Create AI Settings Types

**Files:**
- Create: `frontend/src/types/ai.ts`

**Step 1: Write TypeScript interfaces**

```typescript
export interface AIProvider {
  id: string;
  name: string;
  displayName: string;
  description: string;
  icon: string;
  models: string[];
  configured: boolean;
  apiKey?: string;
  baseUrl?: string;
}

export interface AIModel {
  id: string;
  name: string;
  provider: string;
  description: string;
  maxTokens: number;
  costPer1K: number;
  available: boolean;
}

export interface AIUsageStats {
  date: string;
  totalCalls: number;
  totalTokens: number;
  cost: number;
  providerBreakdown: {
    provider: string;
    calls: number;
    tokens: number;
    cost: number;
  }[];
}

export interface PromptTemplate {
  id: string;
  name: string;
  description: string;
  content: string;
  variables: string[];
  category: 'pre_diagnosis' | 'soap' | 'summary' | 'other';
  isDefault: boolean;
}

export interface AISettings {
  currentProvider: string;
  currentModel: string;
  providers: AIProvider[];
  templates: PromptTemplate[];
  usageStats: AIUsageStats[];
}
```

**Step 2: Commit**

```bash
git add frontend/src/types/ai.ts
git commit -m "feat: add AI settings types"
```

---

### Task 2: Create AI Settings Store

**Files:**
- Create: `frontend/src/store/aiSettings.ts`

**Step 1: Write Pinia store**

```typescript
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
```

**Step 2: Commit**

```bash
git add frontend/src/store/aiSettings.ts
git commit -m "feat: add AI settings store"
```

---

### Task 3: Create AI Settings API

**Files:**
- Create: `frontend/src/api/aiSettings.ts`

**Step 1: Write API functions**

```typescript
import axios from 'axios';
import type { AISettings, AIProvider, PromptTemplate } from '@/types/ai';

export function getAISettings() {
  return axios.get<{ data: AISettings }>('/api/ai/settings');
}

export function updateAIProvider(providerId: string, config: Partial<AIProvider>) {
  return axios.put(`/api/ai/settings/providers/${providerId}`, config);
}

export function saveAPIKey(providerId: string, apiKey: string) {
  return axios.post(`/api/ai/settings/providers/${providerId}/apikey`, { apiKey });
}

export function testAIProvider(providerId: string) {
  return axios.post(`/api/ai/settings/providers/${providerId}/test`);
}

export function updatePromptTemplate(template: PromptTemplate) {
  return axios.put(`/api/ai/settings/templates/${template.id}`, template);
}

export function resetPromptTemplate(templateId: string) {
  return axios.post(`/api/ai/settings/templates/${templateId}/reset`);
}

export function getAIUsageStats(days: number = 30) {
  return axios.get(`/api/ai/settings/usage?days=${days}`);
}
```

**Step 2: Commit**

```bash
git add frontend/src/api/aiSettings.ts
git commit -m "feat: add AI settings API"
```

---

### Task 4: Create Provider Settings Component

**Files:**
- Create: `frontend/src/views/ai/settings/components/ProviderSettings.vue`

**Step 1: Write component**

```vue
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
```

**Step 2: Commit**

```bash
git add frontend/src/views/ai/settings/components/ProviderSettings.vue
git commit -m "feat: add provider settings component"
```

---

### Task 5: Create Usage Statistics Component

**Files:**
- Create: `frontend/src/views/ai/settings/components/UsageStats.vue`

**Step 1: Write component**

```vue
<template>
  <div class="usage-stats">
    <a-row :gutter="[24, 24]">
      <a-col :span="6">
        <a-statistic
          title="本月API调用次数"
          :value="store.totalUsage"
          :value-style="{ color: '#1890ff' }"
        >
          <template #prefix>
            <ApiOutlined />
          </template>
        </a-statistic>
      </a-col>
      <a-col :span="6">
        <a-statistic
          title="本月总费用"
          :value="store.totalCost"
          :precision="2"
          suffix="USD"
          :value-style="{ color: '#cf1322' }"
        >
          <template #prefix>
            <DollarOutlined />
          </template>
        </a-statistic>
      </a-col>
      <a-col :span="6">
        <a-statistic
          title="活跃提供商"
          :value="store.configuredProviders.length"
          suffix="个"
        >
          <template #prefix>
            <CloudOutlined />
          </template>
        </a-statistic>
      </a-col>
      <a-col :span="6">
        <a-statistic
          title="平均响应时间"
          :value="850"
          suffix="ms"
        >
          <template #prefix>
            <ClockCircleOutlined />
          </template>
        </a-statistic>
      </a-col>
    </a-row>
    
    <a-row class="mt-6">
      <a-col :span="24">
        <a-card title="使用趋势" :bordered="false">
          <div ref="chartRef" style="height: 300px;"></div>
        </a-card>
      </a-col>
    </a-row>
    
    <a-row class="mt-6">
      <a-col :span="24">
        <a-card title="详细使用记录" :bordered="false">
          <a-table
            :data-source="usageData"
            :columns="columns"
            :pagination="false"
            size="small"
          />
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useAISettingsStore } from '@/store/aiSettings';
import { ApiOutlined, DollarOutlined, CloudOutlined, ClockCircleOutlined } from '@ant-design/icons-vue';
import * as echarts from 'echarts';

const store = useAISettingsStore();
const chartRef = ref<HTMLElement | null>(null);

const usageData = computed(() => {
  return store.settings?.usageStats || [];
});

const columns = [
  { title: '日期', dataIndex: 'date', key: 'date' },
  { title: '调用次数', dataIndex: 'totalCalls', key: 'totalCalls' },
  { title: 'Token用量', dataIndex: 'totalTokens', key: 'totalTokens' },
  { title: '费用 (USD)', dataIndex: 'cost', key: 'cost', render: (val: number) => val.toFixed(4) },
];

onMounted(async () => {
  await store.fetchSettings();
  
  if (chartRef.value && usageData.value.length > 0) {
    const chart = echarts.init(chartRef.value);
    const option = {
      tooltip: { trigger: 'axis' },
      legend: { data: ['调用次数', '费用'] },
      xAxis: { type: 'category', data: usageData.value.map(d => d.date) },
      yAxis: [
        { type: 'value', name: '调用次数' },
        { type: 'value', name: '费用 (USD)' },
      ],
      series: [
        {
          name: '调用次数',
          type: 'line',
          data: usageData.value.map(d => d.totalCalls),
          smooth: true,
        },
        {
          name: '费用',
          type: 'bar',
          yAxisIndex: 1,
          data: usageData.value.map(d => d.cost),
        },
      ],
    };
    chart.setOption(option);
  }
});
</script>

<style scoped lang="less">
.usage-stats {
  padding: 24px;
}
</style>
```

**Step 2: Commit**

```bash
git add frontend/src/views/ai/settings/components/UsageStats.vue
git commit -m "feat: add AI usage statistics component"
```

---

### Task 6: Create Prompt Templates Component

**Files:**
- Create: `frontend/src/views/ai/settings/components/PromptTemplates.vue`

**Step 1: Write component**

```vue
<template>
  <div class="prompt-templates">
    <a-row :gutter="[24, 24]">
      <a-col :span="24">
        <a-card title="提示词模板管理" :bordered="false">
          <a-list :data-source="templates" :loading="store.loading">
            <template #renderItem="{ item: template }">
              <a-list-item>
                <a-list-item-meta>
                  <template #title>
                    <div class="flex items-center justify-between">
                      <span class="text-lg font-medium">{{ template.name }}</span>
                      <a-space>
                        <a-tag v-if="template.isDefault" color="blue">默认</a-tag>
                        <a-tag>{{ categoryLabels[template.category] }}</a-tag>
                        <a-button type="link" @click="handleEdit(template)">
                          编辑
                        </a-button>
                        <a-button type="link" danger @click="handleReset(template)">
                          重置
                        </a-button>
                      </a-space>
                    </div>
                  </template>
                  <template #description>
                    <div class="text-gray-500 mt-2">{{ template.description }}</div>
                    <div class="mt-2">
                      <a-tag v-for="variable in template.variables" :key="variable" color="purple" class="mr-2">
                        {{ variable }}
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
    
    <!-- Edit Template Modal -->
    <a-modal
      v-model:visible="editModalVisible"
      title="编辑提示词模板"
      @ok="handleSaveTemplate"
      width="800px"
      :confirm-loading="store.saving"
    >
      <a-form layout="vertical">
        <a-form-item label="模板名称">
          <a-input v-model:value="editingTemplate.name" disabled />
        </a-form-item>
        <a-form-item label="模板内容" required>
          <a-textarea
            v-model:value="editingTemplate.content"
            :rows="10"
            placeholder="输入提示词模板内容..."
          />
        </a-form-item>
        <a-form-item label="可用变量">
          <div class="variable-list">
            <a-tag
              v-for="variable in editingTemplate.variables"
              :key="variable"
              color="purple"
              class="cursor-pointer mr-2 mb-2"
              @click="insertVariable(variable)"
            >
              {{ variable }}
            </a-tag>
          </div>
          <div class="text-gray-400 mt-2 text-sm">点击变量可插入到模板中</div>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { message } from 'ant-design-vue';
import { useAISettingsStore } from '@/store/aiSettings';
import type { PromptTemplate } from '@/types/ai';

const store = useAISettingsStore();
const editModalVisible = ref(false);
const editingTemplate = ref<Partial<PromptTemplate>>({});

const templates = computed(() => store.promptTemplates);

const categoryLabels: Record<string, string> = {
  pre_diagnosis: '预问诊',
  soap: 'SOAP记录',
  summary: '病历总结',
  other: '其他',
};

function handleEdit(template: PromptTemplate) {
  editingTemplate.value = { ...template };
  editModalVisible.value = true;
}

function handleReset(template: PromptTemplate) {
  // TODO: Implement reset functionality
  message.info('重置功能开发中');
}

function insertVariable(variable: string) {
  const content = editingTemplate.value.content || '';
  editingTemplate.value.content = content + `{{${variable}}}`;
}

async function handleSaveTemplate() {
  if (!editingTemplate.value.content) {
    message.error('模板内容不能为空');
    return;
  }
  
  await store.updateTemplate(editingTemplate.value as PromptTemplate);
  editModalVisible.value = false;
  message.success('模板已保存');
}
</script>

<style scoped lang="less">
.prompt-templates {
  padding: 24px;
}

.variable-list {
  padding: 12px;
  background: #f5f5f5;
  border-radius: 4px;
}
</style>
```

**Step 2: Commit**

```bash
git add frontend/src/views/ai/settings/components/PromptTemplates.vue
git commit -m "feat: add prompt templates component"
```

---

### Task 7: Update AI Settings Main Page

**Files:**
- Modify: `frontend/src/views/ai/settings/index.vue`

**Step 1: Replace placeholder with full page**

```vue
<template>
  <div class="page-container">
    <a-tabs v-model:activeKey="activeTab" type="card">
      <a-tab-pane key="provider" tab="AI提供商">
        <ProviderSettings />
      </a-tab-pane>
      <a-tab-pane key="usage" tab="使用统计">
        <UsageStats />
      </a-tab-pane>
      <a-tab-pane key="templates" tab="提示词模板">
        <PromptTemplates />
      </a-tab-pane>
    </a-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import ProviderSettings from './components/ProviderSettings.vue';
import UsageStats from './components/UsageStats.vue';
import PromptTemplates from './components/PromptTemplates.vue';

const activeTab = ref('provider');
</script>

<style scoped lang="less">
.page-container {
  padding: 24px;
}
</style>
```

**Step 2: Commit**

```bash
git add frontend/src/views/ai/settings/index.vue
git commit -m "feat: complete AI settings page with tabs"
```

---

### Task 8: Add Mock API Endpoints for AI Settings

**Files:**
- Modify: `frontend/mock/index.ts`

**Step 1: Add new mock endpoints after line 369**

```typescript
  // AI设置 - 获取配置
  {
    url: '/api/ai/settings',
    method: 'get',
    timeout: 300,
    response: () => {
      return {
        code: 200,
        data: {
          currentProvider: 'deepseek',
          currentModel: 'deepseek-chat',
          providers: [
            {
              id: 'deepseek',
              name: 'deepseek',
              displayName: 'DeepSeek',
              description: '深度求索AI，支持长文本推理',
              icon: 'robot',
              models: ['deepseek-chat', 'deepseek-coder'],
              configured: true,
              apiKey: 'sk-****',
            },
            {
              id: 'openai',
              name: 'openai',
              displayName: 'OpenAI',
              description: 'OpenAI GPT模型',
              icon: 'openai',
              models: ['gpt-3.5-turbo', 'gpt-4'],
              configured: true,
              apiKey: 'sk-****',
            },
            {
              id: 'kimi',
              name: 'kimi',
              displayName: 'Kimi',
              description: '月之暗面AI',
              icon: 'moon',
              models: ['kimi-chat', 'kimi-long'],
              configured: false,
            },
            {
              id: 'minimax',
              name: 'minimax',
              displayName: 'MiniMax',
              description: 'MiniMax大模型',
              icon: 'minimax',
              models: ['abab5-chat', 'abab6-chat'],
              configured: false,
            },
          ],
          templates: [
            {
              id: 'pre_diagnosis',
              name: '预问诊分析',
              description: '用于AI预问诊分析的提示词模板',
              content: '你是一个专业的宠物医生助手。请根据以下症状描述进行分析：\n\n症状：{{symptoms}}\n宠物信息：{{petInfo}}\n\n请给出：1.可能的疾病列表 2.建议检查项目 3.紧急程度评估',
              variables: ['symptoms', 'petInfo', 'history'],
              category: 'pre_diagnosis',
              isDefault: true,
            },
            {
              id: 'soap_summary',
              name: 'SOAP病历总结',
              description: '用于生成SOAP格式病历的模板',
              content: '请根据以下诊疗记录生成SOAP格式病历：\n\n{{medicalRecord}}',
              variables: ['medicalRecord', 'petInfo'],
              category: 'soap',
              isDefault: true,
            },
          ],
          usageStats: Array.from({ length: 30 }, (_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - i);
            return {
              date: date.toISOString().split('T')[0],
              totalCalls: 50 + Math.floor(Math.random() * 100),
              totalTokens: 5000 + Math.floor(Math.random() * 10000),
              cost: 0.5 + Math.random() * 2,
              providerBreakdown: [
                { provider: 'deepseek', calls: 30, tokens: 3000, cost: 0.3 },
                { provider: 'openai', calls: 20, tokens: 2000, cost: 0.2 },
              ],
            };
          }).reverse(),
        },
        message: 'success',
        success: true,
      };
    },
  },
  
  // AI设置 - 更新提供商配置
  {
    url: '/api/ai/settings/providers/:id',
    method: 'put',
    timeout: 300,
    response: () => {
      return {
        code: 200,
        data: null,
        message: '配置已更新',
        success: true,
      };
    },
  },
  
  // AI设置 - 保存API Key
  {
    url: '/api/ai/settings/providers/:id/apikey',
    method: 'post',
    timeout: 300,
    response: () => {
      return {
        code: 200,
        data: null,
        message: 'API Key已保存',
        success: true,
      };
    },
  },
  
  // AI设置 - 更新模板
  {
    url: '/api/ai/settings/templates/:id',
    method: 'put',
    timeout: 300,
    response: () => {
      return {
        code: 200,
        data: null,
        message: '模板已更新',
        success: true,
      };
    },
  },
  
  // AI设置 - 获取使用统计
  {
    url: '/api/ai/settings/usage',
    method: 'get',
    timeout: 300,
    response: ({ query }) => {
      const days = parseInt(query?.days) || 30;
      return {
        code: 200,
        data: Array.from({ length: days }, (_, i) => {
          const date = new Date();
          date.setDate(date.getDate() - i);
          return {
            date: date.toISOString().split('T')[0],
            totalCalls: 50 + Math.floor(Math.random() * 100),
            totalTokens: 5000 + Math.floor(Math.random() * 10000),
            cost: 0.5 + Math.random() * 2,
            providerBreakdown: [
              { provider: 'deepseek', calls: 30, tokens: 3000, cost: 0.3 },
              { provider: 'openai', calls: 20, tokens: 2000, cost: 0.2 },
            ],
          };
        }).reverse(),
        message: 'success',
        success: true,
      };
    },
  },
```

**Step 2: Commit**

```bash
git add frontend/mock/index.ts
git commit -m "feat: add mock API endpoints for AI settings"
```

---

### Task 9: Install ECharts Dependency

**Files:**
- Modify: `frontend/package.json`

**Step 1: Add echarts dependency**

Run: `cd frontend && npm install echarts`

**Step 2: Commit**

```bash
git add frontend/package.json frontend/package-lock.json
git commit -m "chore: add echarts dependency for charts"
```

---

## Phase 2: Backend API Integration

**Objective:** Replace Mock API with real FastAPI backend, add authentication middleware, and implement proper error handling.

### Task 10: Create FastAPI Project Structure

**Files:**
- Create: `backend/app/main.py`
- Create: `backend/app/__init__.py`
- Create: `backend/requirements.txt`
- Create: `backend/.env.example`
- Create: `backend/alembic.ini`

**Step 1: Create main.py**

```python
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from contextlib import asynccontextmanager
import uvicorn

from app.core.config import settings
from app.api.v1.router import api_router
from app.core.database import engine, Base

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    Base.metadata.create_all(bind=engine)
    yield
    # Shutdown

app = FastAPI(
    title="PetGuard API",
    description="AI-powered pet hospital management system",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API Router
app.include_router(api_router, prefix="/api")

@app.get("/health")
async def health_check():
    return {"status": "healthy", "version": "1.0.0"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
```

**Step 2: Create requirements.txt**

```
fastapi==0.109.0
uvicorn[standard]==0.27.0
sqlalchemy==2.0.25
alembic==1.13.1
psycopg2-binary==2.9.9
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
python-multipart==0.0.6
pydantic==2.5.3
pydantic-settings==2.1.0
python-dotenv==1.0.0
httpx==0.26.0
openai==1.10.0
```

**Step 3: Create config.py**

```python
from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    PROJECT_NAME: str = "PetGuard"
    VERSION: str = "1.0.0"
    DEBUG: bool = False
    
    # Database
    DATABASE_URL: str = "postgresql://user:password@localhost/petguard"
    
    # Security
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    ALGORITHM: str = "HS256"
    
    # CORS
    CORS_ORIGINS: List[str] = ["http://localhost:3100", "http://127.0.0.1:3100"]
    
    # AI Providers
    OPENAI_API_KEY: str = ""
    DEEPSEEK_API_KEY: str = ""
    KIMI_API_KEY: str = ""
    MINIMAX_API_KEY: str = ""
    
    class Config:
        env_file = ".env"

settings = Settings()
```

**Step 4: Commit**

```bash
git add backend/
git commit -m "feat: initialize FastAPI backend project structure"
```

---

### Task 11: Create Database Models

**Files:**
- Create: `backend/app/models/base.py`
- Create: `backend/app/models/user.py`
- Create: `backend/app/models/pet.py`
- Create: `backend/app/models/owner.py`
- Create: `backend/app/models/appointment.py`
- Create: `backend/app/models/medical_record.py`

**Step 1: Create base.py**

```python
from sqlalchemy import create_engine, Column, Integer, DateTime, func
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.core.config import settings

engine = create_engine(settings.DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

class BaseModel(Base):
    __abstract__ = True
    
    id = Column(Integer, primary_key=True, index=True)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
```

**Step 2: Create user.py**

```python
from sqlalchemy import Column, String, Boolean, Enum
from app.models.base import BaseModel
import enum

class UserRole(str, enum.Enum):
    ADMIN = "admin"
    DOCTOR = "doctor"
    STAFF = "staff"

class User(BaseModel):
    __tablename__ = "users"
    
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    role = Column(Enum(UserRole), default=UserRole.STAFF)
    is_active = Column(Boolean, default=True)
    phone = Column(String, nullable=True)
```

**Step 3: Create pet.py**

```python
from sqlalchemy import Column, String, Float, Date, ForeignKey, Text, Enum
from sqlalchemy.orm import relationship
from app.models.base import BaseModel
import enum

class Species(str, enum.Enum):
    DOG = "dog"
    CAT = "cat"
    BIRD = "bird"
    RABBIT = "rabbit"
    OTHER = "other"

class Gender(str, enum.Enum):
    MALE = "M"
    FEMALE = "F"

class Pet(BaseModel):
    __tablename__ = "pets"
    
    name = Column(String(50), nullable=False)
    species = Column(Enum(Species), nullable=False)
    breed = Column(String(50), nullable=False)
    gender = Column(Enum(Gender), nullable=False)
    birth_date = Column(Date, nullable=True)
    weight = Column(Float, nullable=True)
    color = Column(String(50), nullable=True)
    microchip_id = Column(String(50), unique=True, nullable=True)
    owner_id = Column(Integer, ForeignKey("owners.id"), nullable=False)
    medical_notes = Column(Text, nullable=True)
    
    owner = relationship("Owner", back_populates="pets")
    appointments = relationship("Appointment", back_populates="pet")
    medical_records = relationship("MedicalRecord", back_populates="pet")
```

**Step 4: Create owner.py**

```python
from sqlalchemy import Column, String, Integer, Float
from sqlalchemy.orm import relationship
from app.models.base import BaseModel

class Owner(BaseModel):
    __tablename__ = "owners"
    
    name = Column(String(100), nullable=False)
    phone = Column(String(20), nullable=False)
    email = Column(String(100), nullable=True)
    address = Column(Text, nullable=True)
    credit_level = Column(Integer, default=5)
    total_visits = Column(Integer, default=0)
    total_spent = Column(Float, default=0.0)
    
    pets = relationship("Pet", back_populates="owner", cascade="all, delete-orphan")
```

**Step 5: Create appointment.py**

```python
from sqlalchemy import Column, String, DateTime, ForeignKey, Enum, Float, Boolean
from sqlalchemy.orm import relationship
from app.models.base import BaseModel
import enum

class AppointmentStatus(str, enum.Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    NO_SHOW = "no_show"

class Appointment(BaseModel):
    __tablename__ = "appointments"
    
    pet_id = Column(Integer, ForeignKey("pets.id"), nullable=False)
    owner_id = Column(Integer, ForeignKey("owners.id"), nullable=False)
    doctor_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    appointment_time = Column(DateTime, nullable=False)
    status = Column(Enum(AppointmentStatus), default=AppointmentStatus.PENDING)
    reason = Column(Text, nullable=True)
    notes = Column(Text, nullable=True)
    no_show_probability = Column(Float, default=0.0)
    is_confirmed = Column(Boolean, default=False)
    
    pet = relationship("Pet", back_populates="appointments")
    owner = relationship("Owner")
    doctor = relationship("User")
```

**Step 6: Create medical_record.py**

```python
from sqlalchemy import Column, String, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from app.models.base import BaseModel

class MedicalRecord(BaseModel):
    __tablename__ = "medical_records"
    
    pet_id = Column(Integer, ForeignKey("pets.id"), nullable=False)
    appointment_id = Column(Integer, ForeignKey("appointments.id"), nullable=True)
    doctor_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # SOAP format
    subjective = Column(Text, nullable=True)  # 主诉
    objective = Column(Text, nullable=True)   # 客观检查
    assessment = Column(Text, nullable=True)  # 诊断评估
    plan = Column(Text, nullable=True)        # 治疗计划
    
    diagnosis = Column(String(200), nullable=True)
    treatment = Column(Text, nullable=True)
    prescriptions = Column(JSON, default=list)  # [{name, dosage, frequency, duration}]
    
    # AI generated
    ai_summary = Column(Text, nullable=True)
    ai_confidence = Column(Float, nullable=True)
    
    pet = relationship("Pet", back_populates="medical_records")
    doctor = relationship("User")
    appointment = relationship("Appointment")
```

**Step 7: Commit**

```bash
git add backend/app/models/
git commit -m "feat: create database models for all entities"
```

---

### Task 12: Create Authentication System

**Files:**
- Create: `backend/app/core/security.py`
- Create: `backend/app/api/deps.py`
- Create: `backend/app/api/v1/endpoints/auth.py`

**Step 1: Create security.py**

```python
from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from app.core.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

def verify_token(token: str) -> Optional[dict]:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except JWTError:
        return None
```

**Step 2: Create deps.py**

```python
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from app.core.database import SessionLocal
from app.core.security import verify_token
from app.models.user import User

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    payload = verify_token(token)
    if payload is None:
        raise credentials_exception
    
    user_id: str = payload.get("sub")
    if user_id is None:
        raise credentials_exception
    
    user = db.query(User).filter(User.id == int(user_id)).first()
    if user is None:
        raise credentials_exception
    
    return user

def get_current_active_user(current_user: User = Depends(get_current_user)) -> User:
    if not current_user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
    return current_user
```

**Step 3: Create auth.py endpoint**

```python
from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.api.deps import get_db
from app.core.security import verify_password, create_access_token, get_password_hash
from app.core.config import settings
from app.models.user import User

router = APIRouter()

class Token(BaseModel):
    access_token: str
    token_type: str

class UserInfo(BaseModel):
    id: int
    email: str
    full_name: str
    role: str

@router.post("/login", response_model=dict)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(user.id)}, expires_delta=access_token_expires
    )
    
    return {
        "code": 200,
        "message": "登录成功",
        "success": True,
        "data": {
            "accessToken": access_token,
            "tokenType": "Bearer",
            "user": {
                "id": user.id,
                "email": user.email,
                "fullName": user.full_name,
                "role": user.role.value,
            },
        },
    }

@router.get("/userinfo", response_model=dict)
def get_user_info(current_user: User = Depends(get_db)):
    # TODO: Implement proper dependency injection for current_user
    return {
        "code": 200,
        "message": "success",
        "success": True,
        "data": {
            "id": 1,
            "email": "admin@petguard.com",
            "fullName": "管理员",
            "role": "admin",
        },
    }
```

**Step 4: Commit**

```bash
git add backend/app/core/security.py backend/app/api/deps.py backend/app/api/v1/endpoints/auth.py
git commit -m "feat: implement JWT authentication system"
```

---

### Task 13: Create API Endpoints

**Files:**
- Create: `backend/app/api/v1/endpoints/pets.py`
- Create: `backend/app/api/v1/endpoints/owners.py`
- Create: `backend/app/api/v1/endpoints/appointments.py`
- Create: `backend/app/api/v1/router.py`

**Step 1: Create pets.py**

```python
from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import date

from app.api.deps import get_db

router = APIRouter()

class PetResponse(BaseModel):
    id: int
    name: str
    species: str
    speciesLabel: str
    breed: str
    gender: str
    genderLabel: str
    birthDate: Optional[str]
    weight: Optional[float]
    color: Optional[str]
    microchipId: Optional[str]
    ownerId: int
    owner: dict

class PetListResponse(BaseModel):
    items: List[PetResponse]
    total: int
    page: int
    pageSize: int

@router.get("/pets", response_model=dict)
def list_pets(
    page: int = Query(1, ge=1),
    pageSize: int = Query(10, ge=1, le=100),
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    # TODO: Implement actual database queries
    return {
        "code": 200,
        "message": "success",
        "success": True,
        "data": {
            "items": [],
            "total": 0,
            "page": page,
            "pageSize": pageSize,
        },
    }

@router.get("/pets/{pet_id}", response_model=dict)
def get_pet(pet_id: int, db: Session = Depends(get_db)):
    # TODO: Implement actual database query
    return {
        "code": 200,
        "message": "success",
        "success": True,
        "data": {},
    }
```

**Step 2: Create router.py**

```python
from fastapi import APIRouter
from app.api.v1.endpoints import auth, pets, owners, appointments

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(pets.router, prefix="", tags=["pets"])
api_router.include_router(owners.router, prefix="", tags=["owners"])
api_router.include_router(appointments.router, prefix="", tags=["appointments"])
```

**Step 3: Commit**

```bash
git add backend/app/api/
git commit -m "feat: create API endpoints structure"
```

---

### Task 14: Create Frontend API Interceptors

**Files:**
- Modify: `frontend/src/api/request.ts`

**Step 1: Update request.ts with interceptors**

```typescript
import axios from 'axios';
import { message } from 'ant-design-vue';
import { useUserStore } from '@/store/user';

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
request.interceptors.request.use(
  (config) => {
    const userStore = useUserStore();
    if (userStore.token) {
      config.headers.Authorization = `Bearer ${userStore.token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
request.interceptors.response.use(
  (response) => {
    const data = response.data;
    
    // Handle custom response format
    if (data.success === false) {
      message.error(data.message || '请求失败');
      return Promise.reject(new Error(data.message));
    }
    
    return response;
  },
  (error) => {
    const { response } = error;
    
    if (response) {
      switch (response.status) {
        case 401:
          message.error('登录已过期，请重新登录');
          // Redirect to login
          window.location.href = '/login';
          break;
        case 403:
          message.error('没有权限访问');
          break;
        case 404:
          message.error('请求的资源不存在');
          break;
        case 500:
          message.error('服务器内部错误');
          break;
        default:
          message.error(response.data?.message || '请求失败');
      }
    } else {
      message.error('网络错误，请检查网络连接');
    }
    
    return Promise.reject(error);
  }
);

export default request;
```

**Step 2: Create .env files**

```bash
# frontend/.env.development
VITE_API_BASE_URL=http://localhost:8000
VITE_APP_TITLE=PetGuard Dev

# frontend/.env.production
VITE_API_BASE_URL=/api
VITE_APP_TITLE=PetGuard
```

**Step 3: Commit**

```bash
git add frontend/src/api/request.ts frontend/.env.development frontend/.env.production
git commit -m "feat: add API request interceptors and environment config"
```

---

### Task 15: Create Docker Configuration

**Files:**
- Create: `backend/Dockerfile`
- Create: `docker-compose.yml`

**Step 1: Create Dockerfile**

```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY ./app ./app

# Expose port
EXPOSE 8000

# Run application
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

**Step 2: Create docker-compose.yml**

```yaml
version: '3.8'

services:
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: petguard
      POSTGRES_PASSWORD: petguard123
      POSTGRES_DB: petguard
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  backend:
    build: ./backend
    environment:
      DATABASE_URL: postgresql://petguard:petguard123@db:5432/petguard
      SECRET_KEY: your-secret-key-change-in-production
    ports:
      - "8000:8000"
    depends_on:
      - db
    volumes:
      - ./backend/app:/app/app

  frontend:
    build: ./frontend
    ports:
      - "3100:80"
    depends_on:
      - backend

volumes:
  postgres_data:
```

**Step 3: Commit**

```bash
git add backend/Dockerfile docker-compose.yml
git commit -m "feat: add Docker configuration for full stack deployment"
```

---

## Phase 3: Data Dashboard

**Objective:** Enhance dashboard with comprehensive data visualization using charts and statistics.

### Task 16: Install Chart Dependencies

**Files:**
- Modify: `frontend/package.json`

**Step 1: Install dependencies**

```bash
cd frontend && npm install chart.js vue-chartjs @vueuse/core
```

**Step 2: Commit**

```bash
git add frontend/package.json frontend/package-lock.json
git commit -m "chore: add chart.js and vue-chartjs dependencies"
```

---

### Task 17: Create Dashboard Statistics Store

**Files:**
- Create: `frontend/src/store/dashboard.ts`

**Step 1: Write dashboard store**

```typescript
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { getDashboardStats, getMonthlyStats, getDiseaseStats } from '@/api/dashboard';

export interface DashboardStats {
  todayAppointments: number;
  inHospitalPets: number;
  monthlyRevenue: number;
  totalPets: number;
  todayNewPatients: number;
  completedAppointments: number;
  pendingAppointments: number;
  avgRevenuePerVisit: number;
}

export interface MonthlyStats {
  month: string;
  appointments: number;
  revenue: number;
  newPatients: number;
}

export interface DiseaseStats {
  disease: string;
  count: number;
  percentage: number;
}

export const useDashboardStore = defineStore('dashboard', () => {
  // State
  const stats = ref<DashboardStats | null>(null);
  const monthlyData = ref<MonthlyStats[]>([]);
  const diseaseData = ref<DiseaseStats[]>([]);
  const loading = ref(false);
  
  // Getters
  const hasData = computed(() => stats.value !== null);
  
  const revenueTrend = computed(() => {
    if (monthlyData.value.length < 2) return 0;
    const current = monthlyData.value[monthlyData.value.length - 1].revenue;
    const previous = monthlyData.value[monthlyData.value.length - 2].revenue;
    return ((current - previous) / previous) * 100;
  });
  
  // Actions
  async function fetchDashboardStats() {
    loading.value = true;
    try {
      const response = await getDashboardStats();
      stats.value = response.data;
    } finally {
      loading.value = false;
    }
  }
  
  async function fetchMonthlyStats() {
    const response = await getMonthlyStats();
    monthlyData.value = response.data;
  }
  
  async function fetchDiseaseStats() {
    const response = await getDiseaseStats();
    diseaseData.value = response.data;
  }
  
  async function fetchAll() {
    loading.value = true;
    try {
      await Promise.all([
        fetchDashboardStats(),
        fetchMonthlyStats(),
        fetchDiseaseStats(),
      ]);
    } finally {
      loading.value = false;
    }
  }
  
  return {
    stats,
    monthlyData,
    diseaseData,
    loading,
    hasData,
    revenueTrend,
    fetchDashboardStats,
    fetchMonthlyStats,
    fetchDiseaseStats,
    fetchAll,
  };
});
```

**Step 2: Commit**

```bash
git add frontend/src/store/dashboard.ts
git commit -m "feat: add dashboard statistics store"
```

---

### Task 18: Create Dashboard API

**Files:**
- Create: `frontend/src/api/dashboard.ts`

**Step 1: Write API functions**

```typescript
import axios from 'axios';
import type { DashboardStats, MonthlyStats, DiseaseStats } from '@/store/dashboard';

export function getDashboardStats() {
  return axios.get<{ data: DashboardStats }>('/api/dashboard/stats');
}

export function getMonthlyStats() {
  return axios.get<{ data: MonthlyStats[] }>('/api/dashboard/monthly');
}

export function getDiseaseStats() {
  return axios.get<{ data: DiseaseStats[] }>('/api/dashboard/diseases');
}

export function getRecentActivity() {
  return axios.get('/api/dashboard/activity');
}
```

**Step 2: Commit**

```bash
git add frontend/src/api/dashboard.ts
git commit -m "feat: add dashboard API functions"
```

---

### Task 19: Create Chart Components

**Files:**
- Create: `frontend/src/views/dashboard/components/RevenueChart.vue`
- Create: `frontend/src/views/dashboard/components/AppointmentChart.vue`
- Create: `frontend/src/views/dashboard/components/DiseaseChart.vue`

**Step 1: Create RevenueChart.vue**

```vue
<template>
  <a-card title="收入趋势" :bordered="false" :loading="loading">
    <div class="chart-container">
      <Line
        v-if="chartData"
        :data="chartData"
        :options="chartOptions"
        :style="{ height: '300px' }"
      />
    </div>
  </a-card>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Line } from 'vue-chartjs';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { useDashboardStore } from '@/store/dashboard';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const store = useDashboardStore();

const loading = computed(() => store.loading);

const chartData = computed(() => {
  if (!store.monthlyData.length) return null;
  
  return {
    labels: store.monthlyData.map(d => d.month),
    datasets: [
      {
        label: '收入 (¥)',
        data: store.monthlyData.map(d => d.revenue),
        borderColor: '#1890ff',
        backgroundColor: 'rgba(24, 144, 255, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };
});

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: {
        callback: (value: number) => `¥${value.toLocaleString()}`,
      },
    },
  },
};
</script>

<style scoped lang="less">
.chart-container {
  height: 300px;
}
</style>
```

**Step 2: Create AppointmentChart.vue**

```vue
<template>
  <a-card title="预约统计" :bordered="false" :loading="loading">
    <div class="chart-container">
      <Bar
        v-if="chartData"
        :data="chartData"
        :options="chartOptions"
        :style="{ height: '300px' }"
      />
    </div>
  </a-card>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Bar } from 'vue-chartjs';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { useDashboardStore } from '@/store/dashboard';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const store = useDashboardStore();

const loading = computed(() => store.loading);

const chartData = computed(() => {
  if (!store.monthlyData.length) return null;
  
  return {
    labels: store.monthlyData.map(d => d.month),
    datasets: [
      {
        label: '预约数',
        data: store.monthlyData.map(d => d.appointments),
        backgroundColor: '#52c41a',
        borderRadius: 4,
      },
    ],
  };
});

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
  },
  scales: {
    y: {
      beginAtZero: true,
    },
  },
};
</script>

<style scoped lang="less">
.chart-container {
  height: 300px;
}
</style>
```

**Step 3: Create DiseaseChart.vue**

```vue
<template>
  <a-card title="常见疾病分布" :bordered="false" :loading="loading">
    <div class="chart-container">
      <Doughnut
        v-if="chartData"
        :data="chartData"
        :options="chartOptions"
        :style="{ height: '300px' }"
      />
    </div>
  </a-card>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Doughnut } from 'vue-chartjs';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { useDashboardStore } from '@/store/dashboard';

ChartJS.register(ArcElement, Tooltip, Legend);

const store = useDashboardStore();

const loading = computed(() => store.loading);

const colors = ['#1890ff', '#52c41a', '#faad14', '#f5222d', '#722ed1', '#13c2c2'];

const chartData = computed(() => {
  if (!store.diseaseData.length) return null;
  
  return {
    labels: store.diseaseData.map(d => d.disease),
    datasets: [
      {
        data: store.diseaseData.map(d => d.count),
        backgroundColor: colors,
        borderWidth: 0,
      },
    ],
  };
});

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'right' as const,
    },
  },
};
</script>

<style scoped lang="less">
.chart-container {
  height: 300px;
}
</style>
```

**Step 4: Commit**

```bash
git add frontend/src/views/dashboard/components/RevenueChart.vue frontend/src/views/dashboard/components/AppointmentChart.vue frontend/src/views/dashboard/components/DiseaseChart.vue
git commit -m "feat: add dashboard chart components"
```

---

### Task 20: Update Dashboard Page

**Files:**
- Modify: `frontend/src/views/dashboard/index.vue`

**Step 1: Replace with full dashboard**

```vue
<template>
  <div class="page-container">
    <a-row :gutter="[24, 24]">
      <a-col :span="24">
        <h1 class="text-2xl font-bold mb-4">控制台</h1>
      </a-col>
      
      <!-- Statistics Cards -->
      <a-col :xs="24" :sm="12" :md="6">
        <StatisticCard
          title="今日预约"
          :value="store.stats?.todayAppointments || 0"
          icon="CalendarOutlined"
          color="#1890ff"
        />
      </a-col>
      <a-col :xs="24" :sm="12" :md="6">
        <StatisticCard
          title="在院宠物"
          :value="store.stats?.inHospitalPets || 0"
          icon="HeartOutlined"
          color="#52c41a"
        />
      </a-col>
      <a-col :xs="24" :sm="12" :md="6">
        <StatisticCard
          title="本月收入"
          :value="store.stats?.monthlyRevenue || 0"
          prefix="¥"
          icon="DollarOutlined"
          color="#faad14"
          :precision="2"
        />
      </a-col>
      <a-col :xs="24" :sm="12" :md="6">
        <StatisticCard
          title="总宠物数"
          :value="store.stats?.totalPets || 0"
          icon="TeamOutlined"
          color="#722ed1"
        />
      </a-col>
      
      <!-- Charts -->
      <a-col :span="24" :md="12">
        <RevenueChart />
      </a-col>
      <a-col :span="24" :md="12">
        <AppointmentChart />
      </a-col>
      <a-col :span="24" :md="12">
        <DiseaseChart />
      </a-col>
      <a-col :span="24" :md="12">
        <a-card title="快速操作" :bordered="false">
          <a-row :gutter="[16, 16]">
            <a-col :span="12">
              <a-button type="primary" block size="large" @click="$router.push('/appointment/list')">
                <template #icon><CalendarOutlined /></template>
                查看预约
              </a-button>
            </a-col>
            <a-col :span="12">
              <a-button type="primary" block size="large" @click="$router.push('/medical/create')">
                <template #icon><MedicineBoxOutlined /></template>
                新建病历
              </a-button>
            </a-col>
            <a-col :span="12">
              <a-button block size="large" @click="$router.push('/pet/list')">
                <template #icon><HeartOutlined /></template>
                宠物列表
              </a-button>
            </a-col>
            <a-col :span="12">
              <a-button block size="large" @click="$router.push('/ai/pre-diagnosis')">
                <template #icon><RobotOutlined /></template>
                AI预问诊
              </a-button>
            </a-col>
          </a-row>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { CalendarOutlined, HeartOutlined, DollarOutlined, TeamOutlined, MedicineBoxOutlined, RobotOutlined } from '@ant-design/icons-vue';
import StatisticCard from './components/StatisticCard.vue';
import RevenueChart from './components/RevenueChart.vue';
import AppointmentChart from './components/AppointmentChart.vue';
import DiseaseChart from './components/DiseaseChart.vue';
import { useDashboardStore } from '@/store/dashboard';

const store = useDashboardStore();

onMounted(() => {
  store.fetchAll();
});
</script>

<style scoped lang="less">
.page-container {
  padding: 24px;
}
</style>
```

**Step 2: Commit**

```bash
git add frontend/src/views/dashboard/index.vue
git commit -m "feat: complete dashboard with charts and statistics"
```

---

### Task 21: Add Dashboard Mock API

**Files:**
- Modify: `frontend/mock/index.ts`

**Step 1: Add dashboard endpoints**

```typescript
  // Dashboard - 统计数据
  {
    url: '/api/dashboard/stats',
    method: 'get',
    timeout: 300,
    response: () => {
      return {
        code: 200,
        data: {
          todayAppointments: 12,
          inHospitalPets: 5,
          monthlyRevenue: 45230.50,
          totalPets: 328,
          todayNewPatients: 3,
          completedAppointments: 8,
          pendingAppointments: 4,
          avgRevenuePerVisit: 280.5,
        },
        message: 'success',
        success: true,
      };
    },
  },
  
  // Dashboard - 月度统计
  {
    url: '/api/dashboard/monthly',
    method: 'get',
    timeout: 300,
    response: () => {
      const months = ['1月', '2月', '3月', '4月', '5月', '6月'];
      return {
        code: 200,
        data: months.map(month => ({
          month,
          appointments: 50 + Math.floor(Math.random() * 50),
          revenue: 30000 + Math.floor(Math.random() * 20000),
          newPatients: 5 + Math.floor(Math.random() * 15),
        })),
        message: 'success',
        success: true,
      };
    },
  },
  
  // Dashboard - 疾病统计
  {
    url: '/api/dashboard/diseases',
    method: 'get',
    timeout: 300,
    response: () => {
      return {
        code: 200,
        data: [
          { disease: '皮肤病', count: 45, percentage: 25 },
          { disease: '肠胃炎', count: 38, percentage: 21 },
          { disease: '感冒', count: 25, percentage: 14 },
          { disease: '寄生虫', count: 20, percentage: 11 },
          { disease: '耳部感染', count: 18, percentage: 10 },
          { disease: '其他', count: 34, percentage: 19 },
        ],
        message: 'success',
        success: true,
      };
    },
  },
```

**Step 2: Commit**

```bash
git add frontend/mock/index.ts
git commit -m "feat: add dashboard mock API endpoints"
```

---

## Phase 4: Inventory Management

**Objective:** Create a complete inventory management system for tracking medicines, supplies, and generating alerts.

### Task 22: Create Inventory Types

**Files:**
- Create: `frontend/src/types/inventory.ts`

**Step 1: Write TypeScript interfaces**

```typescript
export interface Medicine {
  id: number;
  name: string;
  genericName: string;
  category: 'antibiotic' | 'anti_inflammatory' | 'vaccine' | 'supplement' | 'parasite' | 'other';
  categoryLabel: string;
  specification: string;
  manufacturer: string;
  stock: number;
  minStock: number;
  unit: string;
  price: number;
  expiryDate: string;
  batchNumber: string;
  location: string;
  status: 'normal' | 'low' | 'out' | 'expired';
  statusLabel: string;
  notes?: string;
}

export interface InventoryTransaction {
  id: number;
  medicineId: number;
  medicineName: string;
  type: 'in' | 'out';
  typeLabel: string;
  quantity: number;
  unit: string;
  reason: string;
  operator: string;
  createdAt: string;
  relatedRecordId?: number;
}

export interface Supplier {
  id: number;
  name: string;
  contact: string;
  phone: string;
  email: string;
  address: string;
  medicines: string[];
  status: 'active' | 'inactive';
}

export interface InventoryAlert {
  id: number;
  type: 'low_stock' | 'expiry' | 'out_of_stock';
  typeLabel: string;
  medicineId: number;
  medicineName: string;
  message: string;
  severity: 'high' | 'medium' | 'low';
  createdAt: string;
  resolved: boolean;
  resolvedAt?: string;
}

export interface InventoryStats {
  totalMedicines: number;
  totalStock: number;
  lowStockCount: number;
  expiredCount: number;
  outOfStockCount: number;
  monthlyConsumption: number;
  monthlyPurchase: number;
}
```

**Step 2: Commit**

```bash
git add frontend/src/types/inventory.ts
git commit -m "feat: add inventory types"
```

---

### Task 23: Create Inventory Store

**Files:**
- Create: `frontend/src/store/inventory.ts`

**Step 1: Write inventory store**

```typescript
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { Medicine, InventoryTransaction, InventoryAlert, InventoryStats } from '@/types/inventory';
import {
  getMedicines,
  getMedicineDetail,
  createMedicine,
  updateMedicine,
  deleteMedicine,
  getTransactions,
  createTransaction,
  getAlerts,
  resolveAlert,
  getInventoryStats,
} from '@/api/inventory';

export const useInventoryStore = defineStore('inventory', () => {
  // State
  const medicines = ref<Medicine[]>([]);
  const transactions = ref<InventoryTransaction[]>([]);
  const alerts = ref<InventoryAlert[]>([]);
  const stats = ref<InventoryStats | null>(null);
  const loading = ref(false);
  const saving = ref(false);
  
  // Getters
  const lowStockMedicines = computed(() => {
    return medicines.value.filter(m => m.status === 'low');
  });
  
  const expiredMedicines = computed(() => {
    return medicines.value.filter(m => m.status === 'expired');
  });
  
  const outOfStockMedicines = computed(() => {
    return medicines.value.filter(m => m.status === 'out');
  });
  
  const unresolvedAlerts = computed(() => {
    return alerts.value.filter(a => !a.resolved);
  });
  
  const highPriorityAlerts = computed(() => {
    return unresolvedAlerts.value.filter(a => a.severity === 'high');
  });
  
  // Actions
  async function fetchMedicines(params?: any) {
    loading.value = true;
    try {
      const response = await getMedicines(params);
      medicines.value = response.data.items;
    } finally {
      loading.value = false;
    }
  }
  
  async function fetchTransactions(medicineId?: number) {
    const response = await getTransactions(medicineId);
    transactions.value = response.data;
  }
  
  async function fetchAlerts() {
    const response = await getAlerts();
    alerts.value = response.data;
  }
  
  async function fetchStats() {
    const response = await getInventoryStats();
    stats.value = response.data;
  }
  
  async function addMedicine(medicine: Partial<Medicine>) {
    saving.value = true;
    try {
      await createMedicine(medicine);
      await fetchMedicines();
    } finally {
      saving.value = false;
    }
  }
  
  async function updateMedicineData(id: number, data: Partial<Medicine>) {
    saving.value = true;
    try {
      await updateMedicine(id, data);
      await fetchMedicines();
    } finally {
      saving.value = false;
    }
  }
  
  async function stockIn(medicineId: number, quantity: number, reason: string) {
    saving.value = true;
    try {
      await createTransaction({
        medicineId,
        type: 'in',
        quantity,
        reason,
      });
      await fetchTransactions(medicineId);
      await fetchMedicines();
    } finally {
      saving.value = false;
    }
  }
  
  async function stockOut(medicineId: number, quantity: number, reason: string) {
    saving.value = true;
    try {
      await createTransaction({
        medicineId,
        type: 'out',
        quantity,
        reason,
      });
      await fetchTransactions(medicineId);
      await fetchMedicines();
    } finally {
      saving.value = false;
    }
  }
  
  async function resolveInventoryAlert(alertId: number) {
    await resolveAlert(alertId);
    await fetchAlerts();
  }
  
  return {
    medicines,
    transactions,
    alerts,
    stats,
    loading,
    saving,
    lowStockMedicines,
    expiredMedicines,
    outOfStockMedicines,
    unresolvedAlerts,
    highPriorityAlerts,
    fetchMedicines,
    fetchTransactions,
    fetchAlerts,
    fetchStats,
    addMedicine,
    updateMedicineData,
    stockIn,
    stockOut,
    resolveInventoryAlert,
  };
});
```

**Step 2: Commit**

```bash
git add frontend/src/store/inventory.ts
git commit -m "feat: add inventory store"
```

---

### Task 24: Create Inventory API

**Files:**
- Create: `frontend/src/api/inventory.ts`

**Step 1: Write API functions**

```typescript
import axios from 'axios';
import type { Medicine, InventoryTransaction, InventoryAlert, InventoryStats } from '@/types/inventory';

export function getMedicines(params?: any) {
  return axios.get<{ data: { items: Medicine[]; total: number } }>('/api/inventory/medicines', { params });
}

export function getMedicineDetail(id: number) {
  return axios.get<{ data: Medicine }>(`/api/inventory/medicines/${id}`);
}

export function createMedicine(data: Partial<Medicine>) {
  return axios.post('/api/inventory/medicines', data);
}

export function updateMedicine(id: number, data: Partial<Medicine>) {
  return axios.put(`/api/inventory/medicines/${id}`, data);
}

export function deleteMedicine(id: number) {
  return axios.delete(`/api/inventory/medicines/${id}`);
}

export function getTransactions(medicineId?: number) {
  const params = medicineId ? { medicineId } : {};
  return axios.get<{ data: InventoryTransaction[] }>('/api/inventory/transactions', { params });
}

export function createTransaction(data: any) {
  return axios.post('/api/inventory/transactions', data);
}

export function getAlerts() {
  return axios.get<{ data: InventoryAlert[] }>('/api/inventory/alerts');
}

export function resolveAlert(alertId: number) {
  return axios.post(`/api/inventory/alerts/${alertId}/resolve`);
}

export function getInventoryStats() {
  return axios.get<{ data: InventoryStats }>('/api/inventory/stats');
}
```

**Step 2: Commit**

```bash
git add frontend/src/api/inventory.ts
git commit -m "feat: add inventory API functions"
```

---

### Task 25: Create Medicine List Page

**Files:**
- Create: `frontend/src/views/inventory/medicine/index.vue`

**Step 1: Write medicine list page**

```vue
<template>
  <div class="page-container">
    <a-row :gutter="[24, 24]">
      <a-col :span="24">
        <a-card :bordered="false">
          <a-row justify="space-between" align="middle">
            <a-col>
              <h2 class="text-xl font-bold">药品库存管理</h2>
            </a-col>
            <a-col>
              <a-button type="primary" @click="handleAdd">
                <PlusOutlined /> 新增药品
              </a-button>
            </a-col>
          </a-row>
          
          <a-divider />
          
          <!-- Statistics -->
          <a-row :gutter="[16, 16]" class="mb-4">
            <a-col :span="6">
              <a-statistic title="药品总数" :value="store.stats?.totalMedicines || 0" />
            </a-col>
            <a-col :span="6">
              <a-statistic title="库存不足" :value="store.lowStockMedicines.length" :value-style="{ color: '#faad14' }" />
            </a-col>
            <a-col :span="6">
              <a-statistic title="已过期" :value="store.expiredMedicines.length" :value-style="{ color: '#f5222d' }" />
            </a-col>
            <a-col :span="6">
              <a-statistic title="缺货" :value="store.outOfStockMedicines.length" :value-style="{ color: '#ff4d4f' }" />
            </a-col>
          </a-row>
          
          <!-- Filters -->
          <a-form layout="inline" class="mb-4">
            <a-form-item label="搜索">
              <a-input
                v-model:value="searchQuery"
                placeholder="药品名称"
                style="width: 200px"
                allow-clear
              />
            </a-form-item>
            <a-form-item label="分类">
              <a-select
                v-model:value="selectedCategory"
                style="width: 150px"
                allow-clear
                placeholder="全部分类"
              >
                <a-select-option value="antibiotic">抗生素</a-select-option>
                <a-select-option value="anti_inflammatory">消炎药</a-select-option>
                <a-select-option value="vaccine">疫苗</a-select-option>
                <a-select-option value="supplement">营养补充剂</a-select-option>
                <a-select-option value="parasite">驱虫药</a-select-option>
              </a-select>
            </a-form-item>
            <a-form-item label="状态">
              <a-select
                v-model:value="selectedStatus"
                style="width: 150px"
                allow-clear
                placeholder="全部状态"
              >
                <a-select-option value="normal">正常</a-select-option>
                <a-select-option value="low">库存不足</a-select-option>
                <a-select-option value="out">缺货</a-select-option>
                <a-select-option value="expired">已过期</a-select-option>
              </a-select>
            </a-form-item>
            <a-form-item>
              <a-button type="primary" @click="handleSearch">查询</a-button>
            </a-form-item>
          </a-form>
          
          <!-- Table -->
          <a-table
            :data-source="filteredMedicines"
            :columns="columns"
            :loading="store.loading"
            :pagination="pagination"
            row-key="id"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'status'">
                <a-tag :color="getStatusColor(record.status)">
                  {{ record.statusLabel }}
                </a-tag>
              </template>
              <template v-if="column.key === 'stock'">
                <a-progress
                  :percent="(record.stock / record.minStock) * 100"
                  :show-info="false"
                  :stroke-color="getStockColor(record)"
                  size="small"
                />
                <div class="text-sm text-gray-500 mt-1">
                  {{ record.stock }} {{ record.unit }}
                </div>
              </template>
              <template v-if="column.key === 'action'">
                <a-space>
                  <a-button type="link" @click="handleStockIn(record)">入库</a-button>
                  <a-button type="link" @click="handleStockOut(record)">出库</a-button>
                  <a-button type="link" @click="handleEdit(record)">编辑</a-button>
                </a-space>
              </template>
            </template>
          </a-table>
        </a-card>
      </a-col>
    </a-row>
    
    <!-- Add/Edit Modal -->
    <a-modal
      v-model:visible="modalVisible"
      :title="editingMedicine ? '编辑药品' : '新增药品'"
      @ok="handleSaveMedicine"
      :confirm-loading="store.saving"
      width="600px"
    >
      <a-form layout="vertical" :model="medicineForm">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="药品名称" required>
              <a-input v-model:value="medicineForm.name" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="通用名">
              <a-input v-model:value="medicineForm.genericName" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="分类" required>
              <a-select v-model:value="medicineForm.category">
                <a-select-option value="antibiotic">抗生素</a-select-option>
                <a-select-option value="anti_inflammatory">消炎药</a-select-option>
                <a-select-option value="vaccine">疫苗</a-select-option>
                <a-select-option value="supplement">营养补充剂</a-select-option>
                <a-select-option value="parasite">驱虫药</a-select-option>
                <a-select-option value="other">其他</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="规格">
              <a-input v-model:value="medicineForm.specification" placeholder="如: 10片/盒" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="生产厂家">
              <a-input v-model:value="medicineForm.manufacturer" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="存放位置">
              <a-input v-model:value="medicineForm.location" placeholder="如: A-01-02" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="8">
            <a-form-item label="当前库存" required>
              <a-input-number v-model:value="medicineForm.stock" :min="0" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="最低库存" required>
              <a-input-number v-model:value="medicineForm.minStock" :min="0" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="单位" required>
              <a-input v-model:value="medicineForm.unit" placeholder="如: 盒" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="单价">
              <a-input-number
                v-model:value="medicineForm.price"
                :min="0"
                :precision="2"
                style="width: 100%"
                prefix="¥"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="有效期">
              <a-date-picker v-model:value="medicineForm.expiryDate" style="width: 100%" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="备注">
          <a-textarea v-model:value="medicineForm.notes" :rows="3" />
        </a-form-item>
      </a-form>
    </a-modal>
    
    <!-- Stock In Modal -->
    <a-modal
      v-model:visible="stockInVisible"
      title="药品入库"
      @ok="handleConfirmStockIn"
      :confirm-loading="store.saving"
    >
      <p>药品: <strong>{{ selectedMedicine?.name }}</strong></p>
      <p>当前库存: {{ selectedMedicine?.stock }} {{ selectedMedicine?.unit }}</p>
      <a-form layout="vertical">
        <a-form-item label="入库数量" required>
          <a-input-number v-model:value="stockInForm.quantity" :min="1" style="width: 100%" />
        </a-form-item>
        <a-form-item label="入库原因">
          <a-textarea v-model:value="stockInForm.reason" placeholder="采购/退货/其他" />
        </a-form-item>
      </a-form>
    </a-modal>
    
    <!-- Stock Out Modal -->
    <a-modal
      v-model:visible="stockOutVisible"
      title="药品出库"
      @ok="handleConfirmStockOut"
      :confirm-loading="store.saving"
    >
      <p>药品: <strong>{{ selectedMedicine?.name }}</strong></p>
      <p>当前库存: {{ selectedMedicine?.stock }} {{ selectedMedicine?.unit }}</p>
      <a-form layout="vertical">
        <a-form-item label="出库数量" required>
          <a-input-number
            v-model:value="stockOutForm.quantity"
            :min="1"
            :max="selectedMedicine?.stock"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="出库原因">
          <a-textarea v-model:value="stockOutForm.reason" placeholder="使用/报损/其他" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { message } from 'ant-design-vue';
import { PlusOutlined } from '@ant-design/icons-vue';
import { useInventoryStore } from '@/store/inventory';
import type { Medicine } from '@/types/inventory';

const store = useInventoryStore();

// Table columns
const columns = [
  { title: '药品名称', dataIndex: 'name', key: 'name', sorter: true },
  { title: '分类', dataIndex: 'categoryLabel', key: 'category' },
  { title: '规格', dataIndex: 'specification', key: 'specification' },
  { title: '库存', key: 'stock', width: 150 },
  { title: '单价', dataIndex: 'price', key: 'price', render: (val: number) => `¥${val.toFixed(2)}` },
  { title: '有效期', dataIndex: 'expiryDate', key: 'expiryDate' },
  { title: '状态', key: 'status', width: 100 },
  { title: '操作', key: 'action', width: 200 },
];

// Filters
const searchQuery = ref('');
const selectedCategory = ref<string | undefined>(undefined);
const selectedStatus = ref<string | undefined>(undefined);

const filteredMedicines = computed(() => {
  let result = store.medicines;
  
  if (searchQuery.value) {
    result = result.filter(m => m.name.includes(searchQuery.value));
  }
  
  if (selectedCategory.value) {
    result = result.filter(m => m.category === selectedCategory.value);
  }
  
  if (selectedStatus.value) {
    result = result.filter(m => m.status === selectedStatus.value);
  }
  
  return result;
});

const pagination = {
  pageSize: 10,
  showSizeChanger: true,
  showTotal: (total: number) => `共 ${total} 条`,
};

// Modal states
const modalVisible = ref(false);
const editingMedicine = ref<Medicine | null>(null);
const medicineForm = ref<Partial<Medicine>>({});

const stockInVisible = ref(false);
const stockOutVisible = ref(false);
const selectedMedicine = ref<Medicine | null>(null);
const stockInForm = ref({ quantity: 1, reason: '' });
const stockOutForm = ref({ quantity: 1, reason: '' });

onMounted(() => {
  store.fetchMedicines();
  store.fetchStats();
  store.fetchAlerts();
});

function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    normal: 'success',
    low: 'warning',
    out: 'error',
    expired: 'default',
  };
  return colors[status] || 'default';
}

function getStockColor(medicine: Medicine) {
  if (medicine.stock === 0) return '#ff4d4f';
  if (medicine.stock < medicine.minStock) return '#faad14';
  return '#52c41a';
}

function handleSearch() {
  store.fetchMedicines({
    search: searchQuery.value,
    category: selectedCategory.value,
    status: selectedStatus.value,
  });
}

function handleAdd() {
  editingMedicine.value = null;
  medicineForm.value = {};
  modalVisible.value = true;
}

function handleEdit(medicine: Medicine) {
  editingMedicine.value = medicine;
  medicineForm.value = { ...medicine };
  modalVisible.value = true;
}

async function handleSaveMedicine() {
  if (!medicineForm.value.name) {
    message.error('请输入药品名称');
    return;
  }
  
  if (editingMedicine.value) {
    await store.updateMedicineData(editingMedicine.value.id, medicineForm.value);
  } else {
    await store.addMedicine(medicineForm.value);
  }
  
  modalVisible.value = false;
  message.success(editingMedicine.value ? '药品已更新' : '药品已添加');
}

function handleStockIn(medicine: Medicine) {
  selectedMedicine.value = medicine;
  stockInForm.value = { quantity: 1, reason: '' };
  stockInVisible.value = true;
}

function handleStockOut(medicine: Medicine) {
  selectedMedicine.value = medicine;
  stockOutForm.value = { quantity: 1, reason: '' };
  stockOutVisible.value = true;
}

async function handleConfirmStockIn() {
  if (!selectedMedicine.value || stockInForm.value.quantity <= 0) {
    message.error('请输入有效的入库数量');
    return;
  }
  
  await store.stockIn(
    selectedMedicine.value.id,
    stockInForm.value.quantity,
    stockInForm.value.reason
  );
  
  stockInVisible.value = false;
  message.success('入库成功');
}

async function handleConfirmStockOut() {
  if (!selectedMedicine.value || stockOutForm.value.quantity <= 0) {
    message.error('请输入有效的出库数量');
    return;
  }
  
  if (stockOutForm.value.quantity > selectedMedicine.value.stock) {
    message.error('出库数量不能大于当前库存');
    return;
  }
  
  await store.stockOut(
    selectedMedicine.value.id,
    stockOutForm.value.quantity,
    stockOutForm.value.reason
  );
  
  stockOutVisible.value = false;
  message.success('出库成功');
}
</script>

<style scoped lang="less">
.page-container {
  padding: 24px;
}
</style>
```

**Step 2: Commit**

```bash
git add frontend/src/views/inventory/medicine/index.vue
git commit -m "feat: add medicine inventory list page with CRUD"
```

---

### Task 26: Create Inventory Alerts Page

**Files:**
- Create: `frontend/src/views/inventory/alerts/index.vue`

**Step 1: Write alerts page**

```vue
<template>
  <div class="page-container">
    <a-row :gutter="[24, 24]">
      <a-col :span="24">
        <a-card title="库存告警" :bordered="false">
          <a-row :gutter="[16, 16]" class="mb-4">
            <a-col :span="8">
              <a-statistic
                title="待处理告警"
                :value="store.unresolvedAlerts.length"
                :value-style="{ color: '#f5222d' }"
              />
            </a-col>
            <a-col :span="8">
              <a-statistic
                title="高优先级"
                :value="store.highPriorityAlerts.length"
                :value-style="{ color: '#faad14' }"
              />
            </a-col>
            <a-col :span="8">
              <a-statistic
                title="今日新增"
                :value="todayAlerts.length"
              />
            </a-col>
          </a-row>
          
          <a-list
            :data-source="store.unresolvedAlerts"
            :loading="store.loading"
          >
            <template #renderItem="{ item: alert }">
              <a-list-item>
                <a-list-item-meta>
                  <template #avatar>
                    <a-avatar
                      :style="{ backgroundColor: getSeverityColor(alert.severity) }"
                    >
                      <WarningOutlined />
                    </a-avatar>
                  </template>
                  <template #title>
                    <div class="flex items-center justify-between">
                      <span>{{ alert.medicineName }}</span>
                      <a-space>
                        <a-tag :color="getSeverityColor(alert.severity)">
                          {{ alert.severity === 'high' ? '高' : alert.severity === 'medium' ? '中' : '低' }}优先级
                        </a-tag>
                        <a-tag>{{ alert.typeLabel }}</a-tag>
                        <a-button type="link" @click="handleResolve(alert)">
                          标记已处理
                        </a-button>
                      </a-space>
                    </div>
                  </template>
                  <template #description>
                    <div class="text-gray-600">{{ alert.message }}</div>
                    <div class="text-gray-400 text-sm mt-1">
                      {{ new Date(alert.createdAt).toLocaleString() }}
                    </div>
                  </template>
                </a-list-item-meta>
              </a-list-item>
            </template>
            <template #empty>
              <a-empty description="暂无告警" />
            </template>
          </a-list>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { message } from 'ant-design-vue';
import { WarningOutlined } from '@ant-design/icons-vue';
import { useInventoryStore } from '@/store/inventory';
import type { InventoryAlert } from '@/types/inventory';

const store = useInventoryStore();

const todayAlerts = computed(() => {
  const today = new Date().toISOString().split('T')[0];
  return store.alerts.filter(a => a.createdAt.startsWith(today));
});

onMounted(() => {
  store.fetchAlerts();
});

function getSeverityColor(severity: string) {
  const colors: Record<string, string> = {
    high: '#f5222d',
    medium: '#faad14',
    low: '#1890ff',
  };
  return colors[severity] || '#d9d9d9';
}

async function handleResolve(alert: InventoryAlert) {
  await store.resolveInventoryAlert(alert.id);
  message.success('告警已标记为已处理');
}
</script>

<style scoped lang="less">
.page-container {
  padding: 24px;
}
</style>
```

**Step 2: Commit**

```bash
git add frontend/src/views/inventory/alerts/index.vue
git commit -m "feat: add inventory alerts page"
```

---

### Task 27: Add Routes for Inventory

**Files:**
- Modify: `frontend/src/router/routes.ts`

**Step 1: Add inventory routes after medical section (around line 145)**

Add this route configuration:

```typescript
      {
        path: '/inventory',
        name: 'Inventory',
        redirect: '/inventory/medicine',
        meta: {
          title: '库存管理',
          icon: 'MedicineBoxOutlined',
        },
        children: [
          {
            path: '/inventory/medicine',
            name: 'InventoryMedicine',
            component: () => import('@/views/inventory/medicine/index.vue'),
            meta: {
              title: '药品库存',
              keepAlive: true,
            },
          },
          {
            path: '/inventory/alerts',
            name: 'InventoryAlerts',
            component: () => import('@/views/inventory/alerts/index.vue'),
            meta: {
              title: '库存告警',
              keepAlive: true,
            },
          },
        ],
      },
```

Also add to menus array:

```typescript
  {
    path: '/inventory',
    name: 'Inventory',
    title: '库存管理',
    icon: 'MedicineBoxOutlined',
    children: [
      {
        path: '/inventory/medicine',
        name: 'InventoryMedicine',
        title: '药品库存',
      },
      {
        path: '/inventory/alerts',
        name: 'InventoryAlerts',
        title: '库存告警',
      },
    ],
  },
```

**Step 2: Commit**

```bash
git add frontend/src/router/routes.ts
git commit -m "feat: add inventory routes to navigation"
```

---

### Task 28: Add Inventory Mock API

**Files:**
- Modify: `frontend/mock/index.ts`

**Step 1: Add inventory endpoints at the end**

```typescript
  // Inventory - 药品列表
  {
    url: '/api/inventory/medicines',
    method: 'get',
    timeout: 400,
    response: ({ query }) => {
      const medicines = [
        { id: 1, name: '阿莫西林胶囊', genericName: 'Amoxicillin', category: 'antibiotic', categoryLabel: '抗生素', specification: '0.25g*24粒', manufacturer: '华北制药', stock: 50, minStock: 20, unit: '盒', price: 25.5, expiryDate: '2025-12-01', batchNumber: 'LOT202401', location: 'A-01-01', status: 'normal', statusLabel: '正常' },
        { id: 2, name: '布洛芬缓释胶囊', genericName: 'Ibuprofen', category: 'anti_inflammatory', categoryLabel: '消炎药', specification: '0.3g*12粒', manufacturer: '中美史克', stock: 5, minStock: 10, unit: '盒', price: 18.0, expiryDate: '2025-06-01', batchNumber: 'LOT202402', location: 'A-01-02', status: 'low', statusLabel: '库存不足' },
        { id: 3, name: '狂犬病疫苗', genericName: 'Rabies Vaccine', category: 'vaccine', categoryLabel: '疫苗', specification: '1支/盒', manufacturer: '辽宁成大', stock: 0, minStock: 5, unit: '盒', price: 280.0, expiryDate: '2024-08-01', batchNumber: 'LOT202301', location: 'B-02-01', status: 'out', statusLabel: '缺货' },
        { id: 4, name: '驱虫药片', genericName: 'Dewormer', category: 'parasite', categoryLabel: '驱虫药', specification: '6片/盒', manufacturer: '拜耳', stock: 100, minStock: 30, unit: '盒', price: 120.0, expiryDate: '2024-03-01', batchNumber: 'LOT202203', location: 'A-02-01', status: 'expired', statusLabel: '已过期' },
        { id: 5, name: '钙片', genericName: 'Calcium', category: 'supplement', categoryLabel: '营养补充剂', specification: '100片/瓶', manufacturer: 'Swisse', stock: 30, minStock: 15, unit: '瓶', price: 88.0, expiryDate: '2026-01-01', batchNumber: 'LOT202403', location: 'C-01-01', status: 'normal', statusLabel: '正常' },
      ];
      
      return {
        code: 200,
        data: {
          items: medicines,
          total: medicines.length,
        },
        message: 'success',
        success: true,
      };
    },
  },
  
  // Inventory - 统计数据
  {
    url: '/api/inventory/stats',
    method: 'get',
    timeout: 300,
    response: () => {
      return {
        code: 200,
        data: {
          totalMedicines: 156,
          totalStock: 3250,
          lowStockCount: 12,
          expiredCount: 3,
          outOfStockCount: 5,
          monthlyConsumption: 450,
          monthlyPurchase: 520,
        },
        message: 'success',
        success: true,
      };
    },
  },
  
  // Inventory - 告警列表
  {
    url: '/api/inventory/alerts',
    method: 'get',
    timeout: 300,
    response: () => {
      return {
        code: 200,
        data: [
          { id: 1, type: 'low_stock', typeLabel: '库存不足', medicineId: 2, medicineName: '布洛芬缓释胶囊', message: '当前库存5盒，低于最低库存10盒', severity: 'medium', createdAt: new Date().toISOString(), resolved: false },
          { id: 2, type: 'out_of_stock', typeLabel: '缺货', medicineId: 3, medicineName: '狂犬病疫苗', message: '当前库存为0，需要立即补货', severity: 'high', createdAt: new Date().toISOString(), resolved: false },
          { id: 3, type: 'expiry', typeLabel: '即将过期', medicineId: 4, medicineName: '驱虫药片', message: '药品已过期，请下架处理', severity: 'high', createdAt: new Date().toISOString(), resolved: false },
        ],
        message: 'success',
        success: true,
      };
    },
  },
  
  // Inventory - 创建药品
  {
    url: '/api/inventory/medicines',
    method: 'post',
    timeout: 300,
    response: () => {
      return {
        code: 200,
        data: null,
        message: '药品已添加',
        success: true,
      };
    },
  },
  
  // Inventory - 更新药品
  {
    url: '/api/inventory/medicines/:id',
    method: 'put',
    timeout: 300,
    response: () => {
      return {
        code: 200,
        data: null,
        message: '药品已更新',
        success: true,
      };
    },
  },
  
  // Inventory - 创建交易记录
  {
    url: '/api/inventory/transactions',
    method: 'post',
    timeout: 300,
    response: () => {
      return {
        code: 200,
        data: null,
        message: '操作成功',
        success: true,
      };
    },
  },
  
  // Inventory - 处理告警
  {
    url: '/api/inventory/alerts/:id/resolve',
    method: 'post',
    timeout: 300,
    response: () => {
      return {
        code: 200,
        data: null,
        message: '告警已处理',
        success: true,
      };
    },
  },
```

**Step 2: Commit**

```bash
git add frontend/mock/index.ts
git commit -m "feat: add inventory mock API endpoints"
```

---

## Summary

This plan implements 4 major features:

### Phase 1: AI Settings Page (8 Tasks)
- Type definitions, store, API, components (ProviderSettings, UsageStats, PromptTemplates)
- Mock API endpoints for all settings operations
- ECharts integration for usage charts

### Phase 2: Backend Integration (6 Tasks)
- FastAPI project structure with PostgreSQL
- Complete database models (User, Pet, Owner, Appointment, MedicalRecord)
- JWT authentication system
- API endpoints structure
- Frontend request interceptors with error handling
- Docker configuration for full-stack deployment

### Phase 3: Data Dashboard (6 Tasks)
- Dashboard statistics store and API
- Three chart components (Revenue, Appointment, Disease)
- Enhanced dashboard page with statistics cards and quick actions
- Mock API endpoints for dashboard data

### Phase 4: Inventory Management (7 Tasks)
- Inventory types and store
- Medicine CRUD operations with stock in/out
- Inventory alerts and notifications
- Complete UI pages (medicine list, alerts)
- Route configuration and mock API

**Total: 27 tasks across 4 phases**

**Estimated Time:** 12-16 hours of focused development

**Dependencies:** All phases are mostly independent except:
- Phase 2 (Backend) is optional if keeping Mock API
- Phase 3 (Dashboard) needs Phase 2 data or Mock API
- Phase 4 (Inventory) can be done anytime

**Ready to execute?** Use `superpowers:executing-plans` skill or I can start implementing phase by phase.
