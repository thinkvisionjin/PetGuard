<template>
  <div class="usage-stats">
    <a-row :gutter="[24, 24]">
      <a-col :xs="24" :sm="12" :lg="6">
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
      <a-col :xs="24" :sm="12" :lg="6">
        <a-card>
          <a-statistic
            title="本月总费用"
            :value="totalCost"
            :precision="2"
            :value-style="{ color: '#cf1322' }"
          >
            <template #prefix>
              <DollarOutlined />
            </template>
            <template #suffix>USD</template>
          </a-statistic>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="12" :lg="6">
        <a-card>
          <a-statistic
            title="活跃提供商"
            :value="activeProviders"
          >
            <template #prefix>
              <CloudOutlined />
            </template>
            <template #suffix>个</template>
          </a-statistic>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="12" :lg="6">
        <a-card>
          <a-statistic
            title="平均响应时间"
            :value="850"
          >
            <template #prefix>
              <ClockCircleOutlined />
            </template>
            <template #suffix>ms</template>
          </a-statistic>
        </a-card>
      </a-col>
    </a-row>
    <a-row class="mt-6">
      <a-col :span="24">
        <a-card title="使用趋势">
          <div ref="chartRef" style="height: 300px;"></div>
        </a-card>
      </a-col>
    </a-row>
    <a-row class="mt-6">
      <a-col :span="24">
        <a-card title="详细使用记录">
          <a-table :data-source="usageData" :columns="columns" row-key="date" />
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import {
  ApiOutlined,
  DollarOutlined,
  CloudOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons-vue';
import { useAISettingsStore } from '@/store/aiSettings';
import * as echarts from 'echarts';

const store = useAISettingsStore();

const chartRef = ref<HTMLDivElement>();
let chart: echarts.ECharts | null = null;

const usageData = computed(() => {
  try {
    return store.settings?.usageStats || [];
  } catch (e) {
    return [];
  }
});

const totalCalls = computed(() => {
  return usageData.value.reduce((sum, day) => sum + day.totalCalls, 0);
});

const totalCost = computed(() => {
  return usageData.value.reduce((sum, day) => sum + day.cost, 0);
});

const activeProviders = computed(() => {
  try {
    return store.configuredProviders?.length || 0;
  } catch (e) {
    return 0;
  }
});

const columns = [
  {
    title: '日期',
    dataIndex: 'date',
    key: 'date',
  },
  {
    title: '调用次数',
    dataIndex: 'totalCalls',
    key: 'totalCalls',
  },
  {
    title: 'Token用量',
    dataIndex: 'totalTokens',
    key: 'totalTokens',
  },
  {
    title: '费用',
    dataIndex: 'cost',
    key: 'cost',
    render: ({ text }: { text: number }) => `$${text.toFixed(4)}`,
  },
];

function initChart() {
  if (!chartRef.value) return;

  chart = echarts.init(chartRef.value);

  const dates = usageData.value.map((d) => d.date);
  const calls = usageData.value.map((d) => d.totalCalls);
  const costs = usageData.value.map((d) => d.cost);

  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
      },
    },
    legend: {
      data: ['调用次数', '费用'],
    },
    xAxis: {
      type: 'category',
      data: dates,
      axisPointer: {
        type: 'shadow',
      },
    },
    yAxis: [
      {
        type: 'value',
        name: '调用次数',
        position: 'left',
        axisLine: {
          show: true,
        },
      },
      {
        type: 'value',
        name: '费用 (USD)',
        position: 'right',
        axisLine: {
          show: true,
        },
        axisLabel: {
          formatter: '${value}',
        },
      },
    ],
    series: [
      {
        name: '调用次数',
        type: 'line',
        data: calls,
        smooth: true,
        yAxisIndex: 0,
        itemStyle: {
          color: '#1890ff',
        },
      },
      {
        name: '费用',
        type: 'bar',
        data: costs,
        smooth: true,
        yAxisIndex: 1,
        itemStyle: {
          color: '#cf1322',
        },
      },
    ],
  };

  chart.setOption(option);
}

function updateChart() {
  if (!chart) return;

  const dates = usageData.value.map((d) => d.date);
  const calls = usageData.value.map((d) => d.totalCalls);
  const costs = usageData.value.map((d) => d.cost);

  chart.setOption({
    xAxis: {
      data: dates,
    },
    series: [
      { data: calls },
      { data: costs },
    ],
  });
}

onMounted(() => {
  initChart();
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  chart?.dispose();
  chart = null;
});

function handleResize() {
  chart?.resize();
}

watch(usageData, () => {
  updateChart();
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
