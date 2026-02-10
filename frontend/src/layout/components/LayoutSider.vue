<template>
  <a-layout-sider
    v-model:collapsed="collapsed"
    :trigger="null"
    collapsible
    :width="210"
    :collapsed-width="80"
    class="sider"
  >
    <!-- Logo -->
    <div class="logo">
      <img src="/logo.png" alt="logo" class="logo-img" v-if="!collapsed" />
      <span v-else class="logo-text">P</span>
      <h1 v-if="!collapsed" class="title">PetGuard AI</h1>
    </div>
    
    <!-- 菜单 -->
    <a-menu
      v-model:selected-keys="selectedKeys"
      v-model:open-keys="openKeys"
      mode="inline"
      theme="dark"
      :items="menuItems"
      @click="handleMenuClick"
    />
  </a-layout-sider>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAppStore } from '@/store/modules/app';
import { usePermissionStore } from '@/store/modules/permission';
import type { Menu } from '@/router/types';
import * as icons from '@ant-design/icons-vue';

const route = useRoute();
const router = useRouter();
const appStore = useAppStore();
const permissionStore = usePermissionStore();

const collapsed = computed({
  get: () => !appStore.getSidebarStatus,
  set: (val) => {
    if (val) {
      appStore.closeSidebar(false);
    } else {
      appStore.openSidebar(false);
    }
  },
});

const selectedKeys = ref<string[]>([route.path]);
const openKeys = ref<string[]>([]);

// 监听路由变化
watch(
  () => route.path,
  (path) => {
    selectedKeys.value = [path];
    // 自动展开父菜单
    const matched = route.matched;
    if (matched.length > 1) {
      openKeys.value = [matched[0].path];
    }
  },
  { immediate: true }
);

// 转换菜单数据
const menuItems = computed(() => {
  const menus = permissionStore.getMenus;
  return generateMenuItems(menus);
});

function generateMenuItems(menus: Menu[]) {
  return menus.map((menu) => {
    const icon = menu.icon ? (icons as any)[menu.icon] : null;
    const item: any = {
      key: menu.path,
      label: menu.title,
      icon: icon ? h(icon) : null,
    };
    
    if (menu.children && menu.children.length > 0) {
      item.children = generateMenuItems(menu.children);
    }
    
    return item;
  });
}

function handleMenuClick({ key }: { key: string }) {
  router.push(key);
}

// h函数需要导入
import { h } from 'vue';
</script>

<style lang="less" scoped>
.sider {
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  z-index: 100;
  
  .logo {
    height: 64px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 16px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    
    .logo-img {
      width: 32px;
      height: 32px;
      margin-right: 12px;
    }
    
    .logo-text {
      width: 32px;
      height: 32px;
      background: #1890ff;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-size: 18px;
      font-weight: bold;
    }
    
    .title {
      color: #fff;
      font-size: 18px;
      font-weight: 600;
      margin: 0;
      white-space: nowrap;
    }
  }
}
</style>
