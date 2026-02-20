import { defineStore } from 'pinia';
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

interface DashboardState {
  stats: DashboardStats | null;
  monthlyData: MonthlyStats[];
  diseaseData: DiseaseStats[];
  loading: boolean;
}

export const useDashboardStore = defineStore({
  id: 'dashboard',

  state: (): DashboardState => ({
    stats: null,
    monthlyData: [],
    diseaseData: [],
    loading: false,
  }),

  getters: {
    hasData(): boolean {
      return this.stats !== null;
    },
    revenueTrend(): number {
      if (this.monthlyData.length < 2) return 0;
      const current = this.monthlyData[this.monthlyData.length - 1];
      const previous = this.monthlyData[this.monthlyData.length - 2];
      if (previous.revenue === 0) return 0;
      return Number(
        (((current.revenue - previous.revenue) / previous.revenue) * 100).toFixed(2)
      );
    },
  },

  actions: {
    async fetchDashboardStats(): Promise<void> {
      this.loading = true;
      try {
        const response = await getDashboardStats();
        this.stats = response;
      } finally {
        this.loading = false;
      }
    },

    async fetchMonthlyStats(): Promise<void> {
      this.loading = true;
      try {
        const response = await getMonthlyStats();
        this.monthlyData = response;
      } finally {
        this.loading = false;
      }
    },

    async fetchDiseaseStats(): Promise<void> {
      this.loading = true;
      try {
        const response = await getDiseaseStats();
        this.diseaseData = response;
      } finally {
        this.loading = false;
      }
    },

    async fetchAll(): Promise<void> {
      this.loading = true;
      try {
        await Promise.all([
          this.fetchDashboardStats(),
          this.fetchMonthlyStats(),
          this.fetchDiseaseStats(),
        ]);
      } finally {
        this.loading = false;
      }
    },
  },

  persist: true,
});
