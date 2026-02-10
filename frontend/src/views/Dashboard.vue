<template>
  <div class="dashboard">
    <h1>控制台</h1>
    
    <div class="stats-grid">
      <div class="stat-card">
        <h3>今日预约</h3>
        <p class="number">12</p>
      </div>
      <div class="stat-card">
        <h3>在院宠物</h3>
        <p class="number">5</p>
      </div>
      <div class="stat-card">
        <h3>本月营收</h3>
        <p class="number">¥45,230</p>
      </div>
    </div>
    
    <div class="quick-actions">
      <h2>快速操作</h2>
      <div class="action-buttons">
        <button @click="$router.push('/appointments/new')">新建预约</button>
        <button @click="$router.push('/pets/new')">登记宠物</button>
        <button @click="$router.push('/medical-records/new')">新建病历</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Dashboard component
</script>

<style scoped>
.dashboard {
  padding: 24px;
}

h1 {
  margin-bottom: 24px;
  color: #333;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
}

.stat-card {
  background: white;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.stat-card h3 {
  color: #666;
  font-size: 14px;
  margin-bottom: 8px;
}

.number {
  font-size: 32px;
  font-weight: bold;
  color: #667eea;
}

.quick-actions {
  background: white;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.quick-actions h2 {
  margin-bottom: 16px;
  color: #333;
}

.action-buttons {
  display: flex;
  gap: 12px;
}

.action-buttons button {
  padding: 12px 24px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.3s;
}

.action-buttons button:hover {
  background: #5568d3;
}
</style>
