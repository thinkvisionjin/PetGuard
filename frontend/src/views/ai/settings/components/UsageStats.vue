<template>
  <div class="usage-stats">
    <a-row :gutter="[24, 24]">
      <!-- Statistics Cards -->
      <a-col :xs="24" :sm="12" :md="6">
        <a-card>
          <a-statistic
            title="本月API调用次数"
            :value="totalCalls"
            :value-style="{ color: '#1890ff' }"
          >
            <template #prefix>
              <ApiOutlined />
            </template>
          </a-statistic>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="12" :md="6">
        <a-card>
          <a-statistic
            title="本月总费用"
            :value="totalCost"
            :precision="2"
            suffix="USD"
            :value-style="{ color: '#cf1322' }"
          >
            <template #prefix>
              <DollarOutlined />
            </template>
          </a-statistic>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="12" :md="6">
        <a-card>
          <a-statistic
            title="活跃提供商"
            :value="activeProviders"
            suffix="个"
          >
            <template #prefix>
              <CloudOutlined />
            </template>
          </a-statistic>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="12" :md="6">
        <a-card>
          <a-statistic
            title="平均响应时间"
            :value="850"
            suffix="ms"
          >
            <template #prefix>
              <ClockCircleOutlined />
            </template>
          </a-statistic>
        </a-card>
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
import { ref, computed, onMounted, watch, onUnmounted } from 'vue';
import { useAISettingsStore } from '@/store/aiSettings';
import { ApiOutlined, DollarOutlined, CloudOutlined, ClockCircleOutlined } from '@ant-design/icons-vue';
import * as echarts from 'echarts';

const store = useAISettingsStore();
const chartRef = ref<HTMLElement | null>(null);
let chart: echarts.ECharts | null = null;

const usageData = computed(() => {
  if (!store.settings?.usageStats) return [];
  return store.settings.usageStats;
});

const totalCalls = computed(() => {
  return usageData.value.reduce((acc, day) => acc + day.totalCalls, 0);
});

const totalCost = computed(() => {
  return usageData.value.reduce((acc, day) => acc + day.cost, 0);
});

const activeProviders = computed(() => {
  return store.configuredProviders?.length || 0;
});

const columns = [
  { title: '日期', dataIndex: 'date', key: 'date' },
  { title: '调用次数', dataIndex: 'totalCalls', key: 'totalCalls' },
  { title: 'Token用量', dataIndex: 'totalTokens', key: 'totalTokens' },
  { title: '费用 (USD)', dataIndex: 'cost', key: 'cost', render: (val: number) => val?.toFixed(4) || '0.0000' },
];

function initChart() {
  if (!chartRef.value) return;
  
  chart = echarts.init(chartRef.value);
  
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

function handleResize() {
  chart?.resize();
}

onMounted(async () => {
  await store.fetchSettings();
  initChart();
  window.addEventListener('resize', handleResize);
});

watch(usageData, () => {
  initChart();
}, { deep: true });

onUnmounted(() => {
  chart?.dispose();
  window.removeEventListener('resize', handleResize);
});
</script>

<style scoped lang="less">
.usage-stats {
  padding: 24px;
}
.mt-6 {
  margin-top: 24px;
}
</style>
