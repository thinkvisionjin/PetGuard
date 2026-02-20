import type {
  Medicine,
  InventoryTransaction,
  InventoryAlert,
  InventoryStats,
} from '@/types/inventory';
import { get, post, put } from './index';

export function getMedicines(params?: Record<string, unknown>) {
  return get<Medicine[]>('/inventory/medicines', params);
}

export function getTransactions(medicineId?: number) {
  const params = medicineId ? { medicineId } : undefined;
  return get<InventoryTransaction[]>('/inventory/transactions', params);
}

export function getAlerts() {
  return get<InventoryAlert[]>('/inventory/alerts');
}

export function getInventoryStats() {
  return get<InventoryStats>('/inventory/stats');
}

export function createMedicine(medicine: Omit<Medicine, 'id'>) {
  return post<Medicine>('/inventory/medicines', medicine);
}

export function updateMedicine(id: number, data: Partial<Medicine>) {
  return put<Medicine>(`/inventory/medicines/${id}`, data);
}

export function createTransaction(data: {
  medicineId: number;
  type: 'in' | 'out';
  quantity: number;
  reason: string;
}) {
  return post<InventoryTransaction>('/inventory/transactions', data);
}

export function resolveAlert(alertId: number) {
  return put<InventoryAlert>(`/inventory/alerts/${alertId}/resolve`);
}
