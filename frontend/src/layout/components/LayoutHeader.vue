<template>
  <a-layout-header class="header">
    <div class="left">
      <!-- 折叠按钮 -->
      <MenuFoldOutlined
        v-if="!collapsed"
        class="trigger"
        @click="toggleCollapsed"
      />
      <MenuUnfoldOutlined
        v-else
        class="trigger"
        @click="toggleCollapsed"
      />
      
      <!-- 面包屑 -->
      <a-breadcrumb class="breadcrumb">
        <a-breadcrumb-item v-for="(item, index) in breadcrumbs" :key="index">
          {{ item.title }}
        </a-breadcrumb-item>
      </a-breadcrumb>
    </div>
    
    <div class="right">
      <!-- 全屏按钮 -->
      <a-tooltip title="全屏">
        <FullscreenOutlined class="action-icon" @click="toggleFullscreen" />
      </a-tooltip>
      
      <!-- 用户下拉菜单 -->
      <a-dropdown>
        <span class="user-info">
          <a-avatar :size="24" :style="{ backgroundColor: '#1890ff' }">
            {{ userInitials }}
          </a-avatar>
          <span class="username">{{ userInfo?.fullName }}</span>
          <DownOutlined />
        </span>
        <template #overlay>
          <a-menu @click="handleMenuClick">
            <a-menu-item key="profile">
              <UserOutlined />
              个人中心
            </a-menu-item>
            <a-menu-item key="settings">
              <SettingOutlined />
              系统设置
            </a-menu-item>
            <a-menu-divider />
            <a-menu-item key="logout">
              <LogoutOutlined />
              退出登录
            </a-menu-item>
          </a-menu>
        </template>
      </a-dropdown>
    </div>
  </a-layout-header>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  FullscreenOutlined,
  DownOutlined,
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
} from '@ant-design/icons-vue';
import { useAppStore } from '@/store/modules/app';
import { useUserStore } from '@/store/modules/user';
import { message } from 'ant-design-vue';

const route = useRoute();
const router = useRouter();
const appStore = useAppStore();
const userStore = useUserStore();

const collapsed = computed(() => !appStore.getSidebarStatus);
const userInfo = computed(() => userStore.getUserInfo);

// 用户名首字母
const userInitials = computed(() => {
  const name = userInfo.value?.fullName || '';
  return name.charAt(0).toUpperCase();
});

// 面包屑
const breadcrumbs = computed(() => {
  const matched = route.matched;
  return matched
    .filter((item) => item.meta?.title)
    .map((item) => ({
      title: item.meta.title as string,
      path: item.path,
    }));
});

function toggleCollapsed() {
  appStore.toggleSidebar();
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen();
  } else {
    document.exitFullscreen();
  }
}

async function handleMenuClick({ key }: { key: string }) {
  switch (key) {
    case 'profile':
      router.push('/profile');
      break;
    case 'settings':
      router.push('/settings');
      break;
    case 'logout':
      await userStore.logout(true);
      message.success('已退出登录');
      break;
  }
}
</script>

<style lang="less" scoped>
.header {
  background: #fff;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  
  .left {
    display: flex;
    align-items: center;
    
    .trigger {
      font-size: 18px;
      padding: 0 12px;
      cursor: pointer;
      transition: color 0.3s;
      
      &:hover {
        color: #1890ff;
      }
    }
    
    .breadcrumb {
      margin-left: 12px;
    }
  }
  
  .right {
    display: flex;
    align-items: center;
    
    .action-icon {
      font-size: 16px;
      padding: 0 12px;
      cursor: pointer;
      transition: color 0.3s;
      
      &:hover {
        color: #1890ff;
      }
    }
    
    .user-info {
      display: flex;
      align-items: center;
      padding: 0 12px;
      cursor: pointer;
      transition: background 0.3s;
      
      &:hover {
        background: rgba(0, 0, 0, 0.025);
      }
      
      .username {
        margin: 0 8px;
        font-size: 14px;
      }
    }
  }
}
</style>
