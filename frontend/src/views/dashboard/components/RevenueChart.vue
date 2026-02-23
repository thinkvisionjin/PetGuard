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
  if (!store.monthlyData?.length) return null;
  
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
