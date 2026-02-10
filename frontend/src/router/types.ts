import type { RouteRecordRaw } from 'vue-router';

export interface Menu {
  path: string;
  name: string;
  title: string;
  icon?: string;
  permission?: string[];
  children?: Menu[];
  component?: any;
  hidden?: boolean;
  keepAlive?: boolean;
}

export interface RouteMeta {
  title?: string;
  icon?: string;
  permission?: string[];
  keepAlive?: boolean;
  hidden?: boolean;
  orderNo?: number;
}

export type AppRouteRecordRaw = RouteRecordRaw & {
  meta?: RouteMeta;
  children?: AppRouteRecordRaw[];
};
