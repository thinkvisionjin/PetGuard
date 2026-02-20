import { get } from './index';
import type { DashboardStats, MonthlyStats, DiseaseStats } from '@/store/dashboard';

export function getDashboardStats(): Promise<DashboardStats> {
  return get<DashboardStats>('/dashboard/stats');
}

export function getMonthlyStats(): Promise<MonthlyStats[]> {
  return get<MonthlyStats[]>('/dashboard/monthly');
}

export function getDiseaseStats(): Promise<DiseaseStats[]> {
  return get<DiseaseStats[]>('/dashboard/disease');
}
