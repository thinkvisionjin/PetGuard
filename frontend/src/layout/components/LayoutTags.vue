<template>
  <div class="tags-view">
    <a-tabs
      v-model:activeKey="activeKey"
      type="editable-card"
      hide-add
      @change="handleChange"
      @edit="handleEdit"
    >
      <a-tab-pane
        v-for="tag in visitedTags"
        :key="tag.path"
        :tab="tag.title"
        :closable="tag.path !== '/dashboard'"
      />
    </a-tabs>
    
    <!-- 右键菜单 -->
    <ul v-show="visible" :style="{ left: left + 'px', top: top + 'px' }" class="contextmenu">
      <li @click="closeSelectedTag(selectedTag)">关闭</li>
      <li @click="closeOthersTags">关闭其他</li>
      <li @click="closeAllTags">关闭全部</li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';

interface Tag {
  path: string;
  title: string;
  name?: string;
}

const route = useRoute();
const router = useRouter();

const visitedTags = ref<Tag[]>([
  { path: '/dashboard', title: '控制台', name: 'Dashboard' },
]);

const activeKey = computed({
  get: () => route.path,
  set: (val) => {
    router.push(val);
  },
});

// 监听路由变化，添加标签
watch(
  () => route.path,
  () => {
    addTag();
  },
  { immediate: true }
);

function addTag() {
  const { path, meta } = route;
  const title = meta?.title as string;
  
  if (!title) return;
  
  const existed = visitedTags.value.find((tag) => tag.path === path);
  if (!existed) {
    visitedTags.value.push({
      path,
      title,
      name: route.name as string,
    });
  }
}

function handleChange(key: string) {
  router.push(key);
}

function handleEdit(targetKey: string, action: string) {
  if (action === 'remove') {
    closeTag(targetKey);
  }
}

function closeTag(path: string) {
  const index = visitedTags.value.findIndex((tag) => tag.path === path);
  if (index > -1) {
    visitedTags.value.splice(index, 1);
    
    // 如果关闭的是当前标签，跳转到前一个标签
    if (path === route.path) {
      const lastTag = visitedTags.value[visitedTags.value.length - 1];
      if (lastTag) {
        router.push(lastTag.path);
      }
    }
  }
}

// 右键菜单
const visible = ref(false);
const top = ref(0);
const left = ref(0);
const selectedTag = ref<Tag | null>(null);

function openMenu(tag: Tag, e: MouseEvent) {
  selectedTag.value = tag;
  left.value = e.clientX;
  top.value = e.clientY;
  visible.value = true;
}

function closeMenu() {
  visible.value = false;
}

function closeSelectedTag(tag: Tag | null) {
  if (tag) {
    closeTag(tag.path);
    closeMenu();
  }
}

function closeOthersTags() {
  if (selectedTag.value) {
    visitedTags.value = visitedTags.value.filter(
      (tag) => tag.path === '/dashboard' || tag.path === selectedTag.value?.path
    );
    closeMenu();
  }
}

function closeAllTags() {
  visitedTags.value = visitedTags.value.filter((tag) => tag.path === '/dashboard');
  router.push('/dashboard');
  closeMenu();
}

onMounted(() => {
  document.addEventListener('click', closeMenu);
});
</script>

<style lang="less" scoped>
.tags-view {
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
  padding: 4px 16px 0;
  
  :deep(.ant-tabs) {
    .ant-tabs-nav {
      margin-bottom: 0;
    }
    
    .ant-tabs-tab {
      background: #fafafa;
      border-color: #f0f0f0;
      
      &.ant-tabs-tab-active {
        background: #fff;
        border-bottom-color: #fff;
      }
    }
  }
}

.contextmenu {
  position: fixed;
  z-index: 1000;
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  list-style: none;
  padding: 4px 0;
  margin: 0;
  
  li {
    padding: 8px 16px;
    cursor: pointer;
    transition: background 0.3s;
    
    &:hover {
      background: #f5f5f5;
    }
  }
}
</style>
