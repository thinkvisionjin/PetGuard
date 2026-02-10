<template>
  <div class="statistic-card">
    <div class="icon-wrapper" :style="{ backgroundColor: color + '15' }">
      <component :is="iconComponent" :style="{ color: color }" />
    </div>
    <div class="content">
      <div class="title">{{ title }}</div>
      <div class="value" :style="{ color: color }">{{ value }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import * as icons from '@ant-design/icons-vue';

const props = defineProps<{
  title: string;
  value: string | number;
  icon: string;
  color: string;
}>();

const iconComponent = computed(() => {
  return (icons as any)[props.icon];
});
</script>

<style lang="less" scoped>
.statistic-card {
  display: flex;
  align-items: center;
  
  .icon-wrapper {
    width: 56px;
    height: 56px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 16px;
    
    :deep(.anticon) {
      font-size: 28px;
    }
  }
  
  .content {
    .title {
      font-size: 14px;
      color: rgba(0, 0, 0, 0.45);
      margin-bottom: 4px;
    }
    
    .value {
      font-size: 24px;
      font-weight: 600;
    }
  }
}
</style>
