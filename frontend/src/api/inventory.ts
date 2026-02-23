import { get, post, put } from './index';
import type { Medicine, InventoryTransaction, InventoryAlert, InventoryStats } from '@/types/inventory';

export function getMedicines(params?: any) {
  return get<{ items: Medicine[]; total: number }>('/inventory/medicines', { params });
}

export function getMedicineDetail(id: number) {
  return get<Medicine>(`/inventory/medicines/${id}`);
}

export function createMedicine(data: Partial<Medicine>) {
  return post('/inventory/medicines', data);
}

export function updateMedicine(id: number, data: Partial<Medicine>) {
  return put(`/inventory/medicines/${id}`, data);
}

export function deleteMedicine(id: number) {
  return post(`/inventory/medicines/${id}/delete`, {});
}

export function getTransactions(medicineId?: number) {
  const params = medicineId ? { medicineId } : {};
  return get<InventoryTransaction[]>('/inventory/transactions', { params });
}

export function createTransaction(data: any) {
  return post('/inventory/transactions', data);
}

export function getAlerts() {
  return get<InventoryAlert[]>('/inventory/alerts');
}

export function resolveAlert(alertId: number) {
  return post(`/inventory/alerts/${alertId}/resolve`, {});
}

export function getInventoryStats() {
  return get<InventoryStats>('/inventory/stats');
}
