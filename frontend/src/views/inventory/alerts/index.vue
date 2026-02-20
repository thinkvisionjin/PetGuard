<template>
  <div class="inventory-alerts-page">
    <!-- 统计卡片 -->
    <a-row :gutter="[16, 16]" class="stats-row">
      <a-col :xs="24" :sm="8">
        <a-card :bordered="false" class="stat-card">
          <a-statistic
            title="待处理告警"
            :value="unresolvedCount"
            value-style="color: #ff4d4f;"
          >
            <template #prefix>
              <AlertOutlined style="color: #ff4d4f;" />
            </template>
          </a-statistic>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="8">
        <a-card :bordered="false" class="stat-card">
          <a-statistic
            title="高优先级"
            :value="highPriorityCount"
            value-style="color: #fa8c16;"
          >
            <template #prefix>
              <WarningOutlined style="color: #fa8c16;" />
            </template>
          </a-statistic>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="8">
        <a-card :bordered="false" class="stat-card">
          <a-statistic
            title="今日新增"
            :value="todayNewCount"
            value-style="color: #1890ff;"
          >
            <template #prefix>
              <PlusCircleOutlined style="color: #1890ff;" />
            </template>
          </a-statistic>
        </a-card>
      </a-col>
    </a-row>

    <!-- 告警列表 -->
    <a-card :bordered="false" title="待处理告警" class="alerts-card">
      <a-list
        :data-source="unresolvedAlerts"
        :loading="loading"
        item-layout="horizontal"
      >
        <template #renderItem="{ item }">
          <a-list-item>
            <a-list-item-meta>
              <template #avatar>
                <a-avatar :style="{ backgroundColor: getSeverityColor(item.severity) }">
                  <WarningOutlined />
                </a-avatar>
              </template>
              <template #title>
                <a-space>
                  <span class="medicine-name">{{ item.medicineName }}</span>
                  <a-tag :color="getTypeColor(item.type)">{{ item.typeLabel }}</a-tag>
                  <a-tag :color="getSeverityTagColor(item.severity)">{{ getSeverityLabel(item.severity) }}</a-tag>
                </a-space>
              </template>
              <template #description>
                <div class="alert-description">
                  <p class="alert-message">{{ item.message }}</p>
                  <span class="alert-time">{{ formatDate(item.createdAt) }}</span>
                </div>
              </template>
            </a-list-item-meta>
            <template #actions>
              <a-button
                type="primary"
                size="small"
                :loading="resolvingId === item.id"
                @click="handleResolve(item)"
              >
                <CheckOutlined />
                标记已处理
              </a-button>
            </template>
          </a-list-item>
        </template>
        <template #empty>
          <a-empty description="暂无待处理告警" />
        </template>
      </a-list>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { message } from 'ant-design-vue';
import dayjs from 'dayjs';
import {
  AlertOutlined,
  WarningOutlined,
  PlusCircleOutlined,
  CheckOutlined,
} from '@ant-design/icons-vue';
import { useInventoryStore } from '@/store/inventory';
import type { InventoryAlert } from '@/types/inventory';

const inventoryStore = useInventoryStore();
const loading = computed(() => inventoryStore.loading);
const resolvingId = ref<number | null>(null);

// 未处理告警列表
const unresolvedAlerts = computed(() => inventoryStore.unresolvedAlerts);

// 待处理告警数量
const unresolvedCount = computed(() => unresolvedAlerts.value.length);

// 高优先级告警数量
const highPriorityCount = computed(() =>
  unresolvedAlerts.value.filter((a) => a.severity === 'high').length
);

// 今日新增告警数量
const todayNewCount = computed(() => {
  const today = dayjs().startOf('day');
  return unresolvedAlerts.value.filter((a) =>
    dayjs(a.createdAt).isSame(today, 'day')
  ).length;
});

// 告警类型颜色映射
const typeColorMap: Record<string, string> = {
  low_stock: 'orange',
  expiry: 'red',
  out_of_stock: 'default',
};

// 获取类型颜色
function getTypeColor(type: string): string {
  return typeColorMap[type] || 'default';
}

// 获取严重级别颜色（用于头像背景）
function getSeverityColor(severity: string): string {
  switch (severity) {
    case 'high':
      return '#ff4d4f';
    case 'medium':
      return '#faad14';
    case 'low':
      return '#1890ff';
    default:
      return '#999';
  }
}

// 获取严重级别标签颜色
function getSeverityTagColor(severity: string): string {
  switch (severity) {
    case 'high':
      return 'red';
    case 'medium':
      return 'orange';
    case 'low':
      return 'blue';
    default:
      return 'default';
  }
}

// 获取严重级别标签文本
function getSeverityLabel(severity: string): string {
  switch (severity) {
    case 'high':
      return '高';
    case 'medium':
      return '中';
    case 'low':
      return '低';
    default:
      return severity;
  }
}

// 格式化日期
function formatDate(date: string): string {
  return dayjs(date).format('YYYY-MM-DD HH:mm');
}

// 标记告警已处理
async function handleResolve(alert: InventoryAlert) {
  resolvingId.value = alert.id;
  try {
    await inventoryStore.resolveInventoryAlert(alert.id);
    message.success('告警已标记为已处理');
  } catch {
    message.error('操作失败，请重试');
  } finally {
    resolvingId.value = null;
  }
}

// 初始化
onMounted(async () => {
  await inventoryStore.fetchAlerts();
});
</script>

<style lang="less" scoped>
.inventory-alerts-page {
  .stats-row {
    margin-bottom: 16px;
  }

  .stat-card {
    :deep(.ant-card-body) {
      padding: 20px;
    }
  }

  .alerts-card {
    :deep(.ant-card-head) {
      font-weight: 500;
    }
  }

  .medicine-name {
    font-weight: 500;
    font-size: 15px;
  }

  .alert-description {
    display: flex;
    flex-direction: column;
    gap: 4px;

    .alert-message {
      margin: 0;
      color: rgba(0, 0, 0, 0.65);
    }

    .alert-time {
      font-size: 12px;
      color: rgba(0, 0, 0, 0.45);
    }
  }
}
</style>
