import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import {
  getDashboardStats,
  getMonthlyStats,
  getDiseaseStats,
} from '@/api/dashboard';

export interface DashboardStats {
  todayAppointments: number;
  inHospitalPets: number;
  monthlyRevenue: number;
  totalPets: number;
  todayNewPatients: number;
  completedAppointments: number;
  pendingAppointments: number;
  avgRevenuePerVisit: number;
}

export interface MonthlyStats {
  month: string;
  appointments: number;
  revenue: number;
  newPatients: number;
}

export interface DiseaseStats {
  disease: string;
  count: number;
  percentage: number;
}

export const useDashboardStore = defineStore(
  'dashboard',
  () => {
    // State
    const stats = ref<DashboardStats | null>(null);
    const monthlyData = ref<MonthlyStats[]>([]);
    const diseaseData = ref<DiseaseStats[]>([]);
    const loading = ref(false);

    // Getters
    const hasData = computed(() => stats.value !== null);

    const revenueTrend = computed(() => {
      if (monthlyData.value.length < 2) return 0;
      const current = monthlyData.value[monthlyData.value.length - 1];
      const previous = monthlyData.value[monthlyData.value.length - 2];
      if (previous.revenue === 0) return 0;
      return Number(
        (((current.revenue - previous.revenue) / previous.revenue) * 100).toFixed(2)
      );
    });

    // Actions
    async function fetchDashboardStats() {
      loading.value = true;
      try {
        const response = await getDashboardStats();
        stats.value = response;
      } finally {
        loading.value = false;
      }
    }

    async function fetchMonthlyStats() {
      loading.value = true;
      try {
        const response = await getMonthlyStats();
        monthlyData.value = response;
      } finally {
        loading.value = false;
      }
    }

    async function fetchDiseaseStats() {
      loading.value = true;
      try {
        const response = await getDiseaseStats();
        diseaseData.value = response;
      } finally {
        loading.value = false;
      }
    }

    async function fetchAll() {
      loading.value = true;
      try {
        await Promise.all([
          fetchDashboardStats(),
          fetchMonthlyStats(),
          fetchDiseaseStats(),
        ]);
      } finally {
        loading.value = false;
      }
    }

    return {
      stats,
      monthlyData,
      diseaseData,
      loading,
      hasData,
      revenueTrend,
      fetchDashboardStats,
      fetchMonthlyStats,
      fetchDiseaseStats,
      fetchAll,
    };
  },
  {
    persist: true,
  }
);
