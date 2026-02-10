<template>
  <div class="layout">
    <aside class="sidebar">
      <div class="logo">
        <h2>PetGuard AI</h2>
      </div>
      
      <nav class="nav">
        <router-link to="/" class="nav-item">
          控制台
        </router-link>
        <router-link to="/pets" class="nav-item">
          宠物管理
        </router-link>
        <router-link to="/appointments" class="nav-item">
          预约管理
        </router-link>
        <router-link to="/medical-records" class="nav-item">
          诊疗记录
        </router-link>
      </nav>
      
      <div class="user-section">
        <span v-if="authStore.user">{{ authStore.user.full_name }}</span>
        <button @click="logout">退出</button>
      </div>
    </aside>
    
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

function logout() {
  authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.layout {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 250px;
  background: #1a1a2e;
  color: white;
  display: flex;
  flex-direction: column;
}

.logo {
  padding: 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.logo h2 {
  font-size: 20px;
}

.nav {
  flex: 1;
  padding: 16px 0;
}

.nav-item {
  display: block;
  padding: 12px 24px;
  color: rgba(255, 255, 255, 0.7);
  text-decoration: none;
  transition: all 0.3s;
}

.nav-item:hover,
.nav-item.router-link-active {
  background: rgba(255, 255, 255, 0.1);
  color: white;
}

.user-section {
  padding: 16px 24px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.user-section button {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
}

.main-content {
  flex: 1;
  background: #f5f5f5;
  overflow-y: auto;
}
</style>
