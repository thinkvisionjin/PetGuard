<template>
  <div class="dashboard-page">
    <!-- 统计卡片 -->
    <a-row :gutter="[16, 16]">
      <a-col :xs="24" :sm="12" :lg="6">
        <a-card class="stat-card" :bordered="false">
          <StatisticCard
            title="今日预约"
            :value="12"
            icon="CalendarOutlined"
            color="#1890ff"
          />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="12" :lg="6">
        <a-card class="stat-card" :bordered="false">
          <StatisticCard
            title="在院宠物"
            :value="5"
            icon="HeartOutlined"
            color="#52c41a"
          />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="12" :lg="6">
        <a-card class="stat-card" :bordered="false">
          <StatisticCard
            title="本月营收"
            value="¥45,230"
            icon="DollarOutlined"
            color="#faad14"
          />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="12" :lg="6">
        <a-card class="stat-card" :bordered="false">
          <StatisticCard
            title="注册宠物"
            :value="328"
            icon="TrophyOutlined"
            color="#eb2f96"
          />
        </a-card>
      </a-col>
    </a-row>
    
    <!-- 快捷操作 -->
    <a-card title="快捷操作" class="quick-actions" :bordered="false">
      <a-space :size="16" wrap>
        <a-button type="primary" size="large" @click="goTo('/appointment/list')">
          <template #icon><CalendarOutlined /></template>
          新建预约
        </a-button>
        <a-button type="default" size="large" @click="goTo('/pet/list')">
          <template #icon><HeartOutlined /></template>
          登记宠物
        </a-button>
        <a-button type="default" size="large" @click="goTo('/medical/create')">
          <template #icon><MedicineBoxOutlined /></template>
          新建病历
        </a-button>
        <a-button type="default" size="large" @click="goTo('/ai/pre-diagnosis')">
          <template #icon><RobotOutlined /></template>
          AI预问诊
        </a-button>
      </a-space>
    </a-card>
    
    <!-- 今日预约列表 -->
    <a-card title="今日预约" class="appointment-list" :bordered="false">
      <a-table
        :columns="columns"
        :data-source="appointments"
        :pagination="false"
        size="middle"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">
              {{ getStatusText(record.status) }}
            </a-tag>
          </template>
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small">查看</a-button>
              <a-button type="link" size="small">编辑</a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import {
  CalendarOutlined,
  HeartOutlined,
  DollarOutlined,
  TrophyOutlined,
  MedicineBoxOutlined,
  RobotOutlined,
} from '@ant-design/icons-vue';
import StatisticCard from './components/StatisticCard.vue';

const router = useRouter();

function goTo(path: string) {
  router.push(path);
}

// 表格列
const columns = [
  { title: '时间', dataIndex: 'time', key: 'time' },
  { title: '宠物', dataIndex: 'pet', key: 'pet' },
  { title: '主人', dataIndex: 'owner', key: 'owner' },
  { title: '医生', dataIndex: 'doctor', key: 'doctor' },
  { title: '状态', dataIndex: 'status', key: 'status' },
  { title: '操作', key: 'action' },
];

// 模拟数据
const appointments = [
  { key: '1', time: '09:00', pet: '小白', owner: '张先生', doctor: '李医生', status: 'pending' },
  { key: '2', time: '10:30', pet: '豆豆', owner: '王女士', doctor: '陈医生', status: 'in_progress' },
  { key: '3', time: '14:00', pet: '咪咪', owner: '刘先生', doctor: '李医生', status: 'confirmed' },
  { key: '4', time: '15:30', pet: '旺财', owner: '赵女士', doctor: '陈医生', status: 'completed' },
];

function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    pending: 'orange',
    confirmed: 'blue',
    in_progress: 'processing',
    completed: 'success',
    cancelled: 'error',
  };
  return colors[status] || 'default';
}

function getStatusText(status: string) {
  const texts: Record<string, string> = {
    pending: '待确认',
    confirmed: '已确认',
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消',
  };
  return texts[status] || status;
}
</script>

<style lang="less" scoped>
.dashboard-page {
  .stat-card {
    :deep(.ant-card-body) {
      padding: 20px;
    }
  }
  
  .quick-actions {
    margin-top: 16px;
    
    :deep(.ant-card-body) {
      padding: 24px;
    }
  }
  
  .appointment-list {
    margin-top: 16px;
  }
}
</style>
