<template>
  <a-layout class="layout">
    <!-- 侧边栏 -->
    <LayoutSider />
    
    <a-layout :style="{ marginLeft: collapsed ? '80px' : '210px' }">
      <!-- 头部 -->
      <LayoutHeader />
      
      <!-- 标签页 -->
      <LayoutTags />
      
      <!-- 内容区 -->
      <a-layout-content class="content">
        <router-view v-slot="{ Component, route }">
          <keep-alive :include="cachedViews">
            <component :is="Component" :key="route.path" />
          </keep-alive>
        </router-view>
      </a-layout-layout-content>
      
      <!-- 页脚 -->
      <a-layout-footer class="footer">
        PetGuard AI ©2024 智能宠物医院管理系统
      </a-layout-footer>
    </a-layout>
  </a-layout>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import LayoutSider from './components/LayoutSider.vue';
import LayoutHeader from './components/LayoutHeader.vue';
import LayoutTags from './components/LayoutTags.vue';
import { useAppStore } from '@/store/modules/app';

const appStore = useAppStore();
const collapsed = computed(() => !appStore.getSidebarStatus);
const cachedViews = computed(() => {
  // 需要缓存的页面
  return ['Dashboard', 'PetList', 'OwnerList'];
});
</script>

<style lang="less" scoped>
.layout {
  min-height: 100vh;
}

.content {
  margin: 16px;
  padding: 24px;
  background: #fff;
  border-radius: 4px;
  min-height: 280px;
}

.footer {
  text-align: center;
  padding: 16px;
  color: rgba(0, 0, 0, 0.45);
}
</style>
