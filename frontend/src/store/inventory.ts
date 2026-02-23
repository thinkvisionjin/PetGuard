import { defineStore } from 'pinia';
import type { Medicine, InventoryTransaction, InventoryAlert, InventoryStats } from '@/types/inventory';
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

export const useInventoryStore = defineStore({
  id: 'inventory',
  
  state: (): InventoryState => ({
    medicines: [],
    transactions: [],
    alerts: [],
    stats: null,
    loading: false,
    saving: false,
  }),
  
  getters: {
    lowStockMedicines(): Medicine[] {
      return this.medicines.filter(m => m.status === 'low');
    },
    expiredMedicines(): Medicine[] {
      return this.medicines.filter(m => m.status === 'expired');
    },
    outOfStockMedicines(): Medicine[] {
      return this.medicines.filter(m => m.status === 'out');
    },
    unresolvedAlerts(): InventoryAlert[] {
      return this.alerts.filter(a => !a.resolved);
    },
    highPriorityAlerts(): InventoryAlert[] {
      return this.unresolvedAlerts.filter(a => a.severity === 'high');
    },
  },
  
  actions: {
    async fetchMedicines(params?: any) {
      this.loading = true;
      try {
        const response = await getMedicines(params);
        this.medicines = response.data.items;
      } finally {
        this.loading = false;
      }
    },
    
    async fetchTransactions(medicineId?: number) {
      const response = await getTransactions(medicineId);
      this.transactions = response.data;
    },
    
    async fetchAlerts() {
      const response = await getAlerts();
      this.alerts = response.data;
    },
    
    async fetchStats() {
      const response = await getInventoryStats();
      this.stats = response.data;
    },
    
    async addMedicine(medicine: Partial<Medicine>) {
      this.saving = true;
      try {
        await createMedicine(medicine);
        await this.fetchMedicines();
      } finally {
        this.saving = false;
      }
    },
    
    async updateMedicineData(id: number, data: Partial<Medicine>) {
      this.saving = true;
      try {
        await updateMedicine(id, data);
        await this.fetchMedicines();
      } finally {
        this.saving = false;
      }
    },
    
    async stockIn(medicineId: number, quantity: number, reason: string) {
      this.saving = true;
      try {
        await createTransaction({
          medicineId,
          type: 'in',
          quantity,
          reason,
        });
        await this.fetchTransactions(medicineId);
        await this.fetchMedicines();
      } finally {
        this.saving = false;
      }
    },
    
    async stockOut(medicineId: number, quantity: number, reason: string) {
      this.saving = true;
      try {
        await createTransaction({
          medicineId,
          type: 'out',
          quantity,
          reason,
        });
        await this.fetchTransactions(medicineId);
        await this.fetchMedicines();
      } finally {
        this.saving = false;
      }
    },
    
    async resolveInventoryAlert(alertId: number) {
      await resolveAlert(alertId);
      await this.fetchAlerts();
    },
  },
  
  persist: true,
});
