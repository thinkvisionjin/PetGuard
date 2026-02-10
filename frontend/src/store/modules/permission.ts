import { defineStore } from 'pinia';
import type { Menu } from '@/router/types';
import { menus as staticMenus } from '@/router/routes';

interface PermissionState {
  menus: Menu[];
  permissions: string[];
}

export const usePermissionStore = defineStore({
  id: 'permission',
  state: (): PermissionState => ({
    menus: [],
    permissions: [],
  }),
  getters: {
    getMenus(): Menu[] {
      return this.menus;
    },
    getPermissions(): string[] {
      return this.permissions;
    },
  },
  actions: {
    setMenus(menus: Menu[]) {
      this.menus = menus;
    },
    setPermissions(permissions: string[]) {
      this.permissions = permissions;
    },
    resetState() {
      this.menus = [];
      this.permissions = [];
    },
    
    // 根据权限生成菜单
    generateMenus(): Menu[] {
      // TODO: 根据用户权限过滤菜单
      // 暂时返回所有菜单
      this.setMenus(staticMenus);
      return staticMenus;
    },
    
    // 检查是否有权限
    hasPermission(permission: string | string[]): boolean {
      if (!this.permissions || this.permissions.length === 0) {
        return true;
      }
      
      if (Array.isArray(permission)) {
        return permission.some((p) => this.permissions.includes(p));
      }
      
      return this.permissions.includes(permission);
    },
  },
});
