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
  if (!store.diseaseData?.length) return null;
  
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
