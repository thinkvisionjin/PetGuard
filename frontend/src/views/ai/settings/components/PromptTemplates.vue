<template>
  <div class="prompt-templates">
    <a-row>
      <a-col :span="24">
        <a-card title="提示词模板管理">
          <a-list :data-source="templates" :bordered="false">
            <template #renderItem="{ item }">
              <a-list-item>
                <a-list-item-meta>
                  <template #title>
                    <div class="template-header">
                      <span class="template-name">{{ item.name }}</span>
                      <a-tag v-if="item.isDefault" color="blue">默认</a-tag>
                      <a-tag color="default">{{ categoryLabels[item.category] || item.category }}</a-tag>
                    </div>
                  </template>
                  <template #description>
                    <div class="template-description">
                      <p>{{ item.description }}</p>
                      <div class="template-variables">
                        <a-tag v-for="variable in item.variables" :key="variable" color="purple">
                          {{ variable }}
                        </a-tag>
                      </div>
                    </div>
                  </template>
                </a-list-item-meta>
                <template #actions>
                  <a-button type="primary" size="small" @click="handleEdit(item)">
                    编辑
                  </a-button>
                  <a-button size="small" @click="handleReset(item)">
                    重置
                  </a-button>
                </template>
              </a-list-item>
            </template>
          </a-list>
        </a-card>
      </a-col>
    </a-row>
    
    <!-- Edit Modal -->
    <a-modal
      v-model:visible="editModalVisible"
      title="编辑提示词模板"
      @ok="handleSave"
      @cancel="handleCancel"
      :confirmLoading="saving"
      width="700px"
    >
      <a-form layout="vertical">
        <a-form-item label="模板名称">
          <a-input v-model:value="editingTemplate.name" disabled />
        </a-form-item>
        <a-form-item label="模板内容">
          <a-textarea
            v-model:value="editingTemplate.content"
            :rows="10"
            placeholder="请输入提示词模板内容..."
          />
        </a-form-item>
        <a-form-item label="可用变量（点击插入）">
          <div class="variable-list">
            <a-space wrap>
              <a-tag
                v-for="variable in editingTemplate.variables"
                :key="variable"
                color="purple"
                class="variable-tag"
                @click="insertVariable(variable)"
              >
                {{ variable }}
              </a-tag>
            </a-space>
          </div>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue';
import { message } from 'ant-design-vue';
import { useAISettingsStore } from '@/store/aiSettings';
import type { PromptTemplate } from '@/store/aiSettings';

const aiSettingsStore = useAISettingsStore();

const categoryLabels: Record<string, string> = {
  pre_diagnosis: '预问诊',
  soap: 'SOAP记录',
  summary: '病历总结',
  other: '其他',
};

const templates = computed(() => aiSettingsStore.promptTemplates);
const editModalVisible = ref(false);
const saving = ref(false);

const editingTemplate = reactive<PromptTemplate & { content: string }>({
  id: '',
  name: '',
  description: '',
  content: '',
  variables: [],
  category: 'other',
  isDefault: false,
});

const handleEdit = (template: PromptTemplate) => {
  editingTemplate.id = template.id;
  editingTemplate.name = template.name;
  editingTemplate.description = template.description;
  editingTemplate.content = template.content;
  editingTemplate.variables = [...template.variables];
  editingTemplate.category = template.category;
  editingTemplate.isDefault = template.isDefault;
  editModalVisible.value = true;
};

const handleReset = (template: PromptTemplate) => {
  // TODO: Implement reset to default functionality
  message.info(`重置功能待实现: ${template.name}`);
};

const insertVariable = (variable: string) => {
  editingTemplate.content += `{{${variable}}}`;
};

const handleSave = async () => {
  if (!editingTemplate.content?.trim()) {
    message.error('模板内容不能为空');
    return;
  }

  saving.value = true;
  try {
    await aiSettingsStore.updatePromptTemplate(editingTemplate.id, {
      content: editingTemplate.content,
    });
    message.success('模板保存成功');
    editModalVisible.value = false;
  } catch (error) {
    console.error('Failed to save template:', error);
    message.error('模板保存失败');
  } finally {
    saving.value = false;
  }
};

const handleCancel = () => {
  editModalVisible.value = false;
};
</script>

<style scoped lang="scss">
.prompt-templates {
  padding: 24px;

  .template-header {
    display: flex;
    align-items: center;
    gap: 8px;

    .template-name {
      font-weight: 500;
    }
  }

  .template-description {
    p {
      margin: 0 0 8px 0;
      color: #666;
    }
  }

  .template-variables {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }

  .variable-list {
    padding: 12px;
    background: #f5f5f5;
    border-radius: 4px;

    .variable-tag {
      cursor: pointer;
      transition: opacity 0.2s;

      &:hover {
        opacity: 0.8;
      }
    }
  }
}
</style>
