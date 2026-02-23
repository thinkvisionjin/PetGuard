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
                    <a-avatar :style="{ backgroundColor: getSeverityColor(alert.severity) }">
                      <template #icon><WarningOutlined /></template>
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
                        <a-button type="link" @click="handleResolve(alert)">标记已处理</a-button>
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
.mb-4 {
  margin-bottom: 16px;
}
.mt-1 {
  margin-top: 4px;
}
.text-sm {
  font-size: 12px;
}
.text-gray-400 {
  color: #9ca3af;
}
.text-gray-600 {
  color: #4b5563;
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
</style>
