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
                        <a-button type="link" @click="handleEdit(template)">编辑</a-button>
                        <a-button type="link" danger @click="handleReset(template)">重置</a-button>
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
  message.info('重置功能开发中');
}

function insertVariable(variable: string) {
  const content = editingTemplate.value.content || '';
  editingTemplate.value.content = content + `{{${variable}}}`;
}

async function handleSaveTemplate() {
  if (!editingTemplate.value.content?.trim()) {
    message.error('模板内容不能为空');
    return;
  }
  
  try {
    await store.updateTemplate(editingTemplate.value as PromptTemplate);
    editModalVisible.value = false;
    message.success('模板已保存');
  } catch (error) {
    console.error('Failed to save template:', error);
    message.error('保存失败');
  }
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

.flex {
  display: flex;
}

.items-center {
  align-items: center;
}

.justify-between {
  justify-content: space-between;
}

.text-lg {
  font-size: 16px;
}

.font-medium {
  font-weight: 500;
}

.mt-2 {
  margin-top: 8px;
}

.mr-2 {
  margin-right: 8px;
}

.mb-2 {
  margin-bottom: 8px;
}

.text-gray-500 {
  color: #6b7280;
}

.text-gray-400 {
  color: #9ca3af;
}

.text-sm {
  font-size: 12px;
}

.cursor-pointer {
  cursor: pointer;
}
</style>
