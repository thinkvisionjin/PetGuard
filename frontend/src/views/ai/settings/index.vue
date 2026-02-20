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
