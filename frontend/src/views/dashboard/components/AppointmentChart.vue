<template>
  <a-card title="预约统计" :bordered="false" :loading="loading">
    <div class="chart-container">
      <Bar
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
import { Bar } from 'vue-chartjs';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { useDashboardStore } from '@/store/dashboard';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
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
        label: '预约数',
        data: store.monthlyData.map(d => d.appointments),
        backgroundColor: '#52c41a',
        borderRadius: 4,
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
};
</script>

    },
  },
<style scoped lang="less">
.chart-container {
  height: 300px;
}
</style>
