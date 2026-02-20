import { defineStore } from 'pinia';
import type {
  Medicine,
  InventoryTransaction,
  InventoryAlert,
  InventoryStats,
} from '@/types/inventory';
import {
  getMedicines,
  getTransactions,
  getAlerts,
  getInventoryStats,
  createMedicine,
  updateMedicine,
  createTransaction,
  resolveAlert,
} from '@/api/inventory';

interface InventoryState {
  medicines: Medicine[];
  transactions: InventoryTransaction[];
  alerts: InventoryAlert[];
  stats: InventoryStats | null;
  loading: boolean;
  saving: boolean;
}

export const useInventoryStore = defineStore('inventory', {
  state: (): InventoryState => ({
    medicines: [],
    transactions: [],
    alerts: [],
    stats: null,
    loading: false,
    saving: false,
  }),

  getters: {
    lowStockMedicines: (state): Medicine[] => {
      return state.medicines.filter((m) => m.status === 'low');
    },

    expiredMedicines: (state): Medicine[] => {
      return state.medicines.filter((m) => m.status === 'expired');
    },

    outOfStockMedicines: (state): Medicine[] => {
      return state.medicines.filter((m) => m.status === 'out');
    },

    unresolvedAlerts: (state): InventoryAlert[] => {
      return state.alerts.filter((a) => !a.resolved);
    },

    highPriorityAlerts: (state): InventoryAlert[] => {
      return state.alerts.filter((a) => !a.resolved && a.severity === 'high');
    },
  },

  actions: {
    async fetchMedicines(params?: Record<string, unknown>) {
      this.loading = true;
      try {
        const response = await getMedicines(params);
        this.medicines = response.data || response;
      } finally {
        this.loading = false;
      }
    },

    async fetchTransactions(medicineId?: number) {
      this.loading = true;
      try {
        const response = await getTransactions(medicineId);
        this.transactions = response.data || response;
      } finally {
        this.loading = false;
      }
    },

    async fetchAlerts() {
      this.loading = true;
      try {
        const response = await getAlerts();
        this.alerts = response.data || response;
      } finally {
        this.loading = false;
      }
    },

    async fetchStats() {
      this.loading = true;
      try {
        const response = await getInventoryStats();
        this.stats = response.data || response;
      } finally {
        this.loading = false;
      }
    },

    async addMedicine(medicine: Omit<Medicine, 'id'>) {
      this.saving = true;
      try {
        const response = await createMedicine(medicine);
        const newMedicine = response.data || response;
        this.medicines.push(newMedicine);
        return newMedicine;
      } finally {
        this.saving = false;
      }
    },

    async updateMedicineData(id: number, data: Partial<Medicine>) {
      this.saving = true;
      try {
        const response = await updateMedicine(id, data);
        const updatedMedicine = response.data || response;
        const index = this.medicines.findIndex((m) => m.id === id);
        if (index !== -1) {
          this.medicines[index] = { ...this.medicines[index], ...updatedMedicine };
        }
        return updatedMedicine;
      } finally {
        this.saving = false;
      }
    },

    async stockIn(medicineId: number, quantity: number, reason: string) {
      this.saving = true;
      try {
        const response = await createTransaction({
          medicineId,
          type: 'in',
          quantity,
          reason,
        });
        await this.fetchMedicines();
        return response.data || response;
      } finally {
        this.saving = false;
      }
    },

    async stockOut(medicineId: number, quantity: number, reason: string) {
      this.saving = true;
      try {
        const response = await createTransaction({
          medicineId,
          type: 'out',
          quantity,
          reason,
        });
        await this.fetchMedicines();
        return response.data || response;
      } finally {
        this.saving = false;
      }
    },

    async resolveInventoryAlert(alertId: number) {
      this.saving = true;
      try {
        const response = await resolveAlert(alertId);
        const index = this.alerts.findIndex((a) => a.id === alertId);
        if (index !== -1) {
          this.alerts[index] = { ...this.alerts[index], resolved: true, resolvedAt: new Date().toISOString() };
        }
        return response.data || response;
      } finally {
        this.saving = false;
      }
    },
  },

  persist: true,
});
