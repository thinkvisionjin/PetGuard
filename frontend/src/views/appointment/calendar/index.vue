<template>
  <div class="appointment-calendar-page">
    <!-- 页面头部 -->
    <a-page-header
      title="预约日历"
      sub-title="直观查看和管理预约安排"
      @back="goBack"
    >
      <template #extra>
        <a-space>
          <a-button type="primary" @click="handleAdd">
            <PlusOutlined />新建预约
          </a-button>
          <a-button @click="goToList">
            <UnorderedListOutlined />列表视图
          </a-button>
        </a-space>
      </template>
    </a-page-header>
    
    <!-- 日历组件 -->
    <a-card :bordered="false" class="calendar-card">
      <a-calendar v-model:value="selectedDate" @change="handleDateChange">
        <template #dateCellRender="{ current }">
          <div class="calendar-cell">
            <div 
              v-for="item in getListData(current)" 
              :key="item.id"
              class="calendar-item"
              @click="handleItemClick(item)"
            >
              <a-badge
                :status="getBadgeStatus(item.status)"
                :text="`${formatTime(item.appointTime)} ${item.pet?.name}`"
                :class="{ 'high-risk': item.noShowProbability > 0.7 }"
              />
            </div>
          </div>
        </template>
        
        <template #monthCellRender="{ current }">
          <div class="month-cell">
            <div class="month-stats">
              <div class="stat-item">
                <span class="stat-label">预约:</span>
                <span class="stat-value">{{ getMonthStats(current).total }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">完成:</span>
                <span class="stat-value success">{{ getMonthStats(current).completed }}</span>
              </div>
            </div>
          </div>
        </template>
      </a-calendar>
    </a-card>
    
    <!-- 选中日期预约详情抽屉 -->
    <a-drawer
      v-model:open="drawerVisible"
      :title="`${selectedDate?.format('YYYY年MM月DD日')} 预约详情`"
      :width="600"
    >
      <a-timeline>
        <a-timeline-item
          v-for="item in selectedDateAppointments"
          :key="item.id"
          :color="getTimelineColor(item.status)"
        >
          <div class="timeline-item">
            <div class="time">{{ formatTime(item.appointTime) }}</div>
            <a-card size="small" class="appointment-card">
              <div class="appointment-header">
                <div class="pet-info">
                  <a-avatar 
                    :size="40" 
                    :style="{ backgroundColor: getAvatarColor(item.pet?.species) }"
                  >
                    {{ item.pet?.name?.charAt(0) }}
                  </a-avatar>
                  <div class="info">
                    <div class="name">{{ item.pet?.name }}</div>
                    <div class="breed">{{ item.pet?.breed }}</div>
                  </div>
                </div>
                <a-tag :color="getStatusColor(item.status)">
                  {{ getStatusText(item.status) }}
                </a-tag>
              </div>
              
              <a-divider style="margin: 12px 0;" />
              
              <div class="appointment-body">
                <div class="info-row">
                  <span class="label">主人:</span>
                  <span class="value">{{ item.owner?.name }} {{ item.owner?.phone }}</span>
                </div>
                <div class="info-row">
                  <span class="label">医生:</span>
                  <span class="value">{{ item.doctor?.name }} ({{ item.doctor?.department }})</span>
                </div>
                <div class="info-row" v-if="item.noShowProbability > 0.5">
                  <span class="label">爽约风险:</span>
                  <span class="value" :style="{ color: getRiskColor(item.noShowProbability) }">
                    {{ Math.round(item.noShowProbability * 100) }}%
                  </span>
                </div>
              </div>
              
              <div class="appointment-footer">
                <a-space>
                  <a-button 
                    v-if="item.status === 'pending'" 
                    type="primary" 
                    size="small"
                    @click="handleConfirm(item)"
                  >
                    确认
                  </a-button>
                  <a-button 
                    v-if="item.status === 'confirmed'" 
                    type="primary" 
                    size="small"
                    @click="handleCheckIn(item)"
                  >
                    签到
                  </a-button>
                  <a-button size="small" @click="handleViewDetail(item)">详情</a-button>
                </a-space>
              </div>
            </a-card>
          </div>
        </a-timeline-item>
      </a-timeline>
      
      <a-empty v-if="selectedDateAppointments.length === 0" description="当日暂无预约" />
    </a-drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import {
  PlusOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons-vue';
import { message } from 'ant-design-vue';
import dayjs from 'dayjs';
import { get } from '@/api';

const router = useRouter();

// 状态
const selectedDate = ref(dayjs());
const drawerVisible = ref(false);
const appointments = ref<any[]>([]);

// 选中日期的预约
const selectedDateAppointments = computed(() => {
  const date = selectedDate.value.format('YYYY-MM-DD');
  return appointments.value
    .filter(item => dayjs(item.appointTime).format('YYYY-MM-DD') === date)
    .sort((a, b) => dayjs(a.appointTime).valueOf() - dayjs(b.appointTime).valueOf());
});

// 加载数据
async function loadData() {
  try {
    const res: any = await get('/appointments', {
      page: 1,
      pageSize: 100,
    });
    
    if (res) {
      appointments.value = res.items || [];
    }
  } catch (error) {
    message.error('加载数据失败');
  }
}

// 获取指定日期的预约数据
function getListData(date: dayjs.Dayjs) {
  const dateStr = date.format('YYYY-MM-DD');
  return appointments.value.filter(
    item => dayjs(item.appointTime).format('YYYY-MM-DD') === dateStr
  );
}

// 获取月度统计
function getMonthStats(date: dayjs.Dayjs) {
  const monthStr = date.format('YYYY-MM');
  const monthAppointments = appointments.value.filter(
    item => dayjs(item.appointTime).format('YYYY-MM') === monthStr
  );
  
  return {
    total: monthAppointments.length,
    completed: monthAppointments.filter(item => item.status === 'completed').length,
  };
}

// 日期变化
function handleDateChange(date: dayjs.Dayjs) {
  selectedDate.value = date;
  drawerVisible.value = true;
}

// 点击预约项
function handleItemClick(item: any) {
  handleViewDetail(item);
}

// 新建预约
function handleAdd() {
  message.info('新建预约功能开发中');
}

// 返回列表
function goToList() {
  router.push('/appointment/list');
}

// 返回
function goBack() {
  router.back();
}

// 确认预约
function handleConfirm(item: any) {
  message.success(`已确认预约：${item.pet?.name}`);
}

// 签到
function handleCheckIn(item: any) {
  message.success(`已签到：${item.pet?.name}`);
}

// 查看详情
function handleViewDetail(item: any) {
  message.info('查看详情功能开发中');
}

// 格式化时间
function formatTime(dateTime: string) {
  return dayjs(dateTime).format('HH:mm');
}

// 获取时间轴颜色
function getTimelineColor(status: string) {
  const colors: Record<string, string> = {
    pending: 'orange',
    confirmed: 'blue',
    in_progress: 'green',
    completed: 'gray',
    cancelled: 'red',
  };
  return colors[status] || 'blue';
}

// 获取徽标状态
function getBadgeStatus(status: string) {
  const statuses: Record<string, any> = {
    pending: 'warning',
    confirmed: 'processing',
    in_progress: 'success',
    completed: 'default',
    cancelled: 'error',
  };
  return statuses[status] || 'default';
}

// 获取状态颜色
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

// 获取状态文本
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

// 获取头像颜色
function getAvatarColor(species: string) {
  const colors: Record<string, string> = {
    dog: '#1890ff',
    cat: '#52c41a',
    other: '#722ed1',
  };
  return colors[species] || '#1890ff';
}

// 获取风险颜色
function getRiskColor(probability: number) {
  if (probability > 0.7) return '#ff4d4f';
  if (probability > 0.4) return '#faad14';
  return '#52c41a';
}

// 初始化
onMounted(() => {
  loadData();
});
</script>

<style lang="less" scoped>
.appointment-calendar-page {
  .calendar-card {
    :deep(.ant-card-body) {
      padding: 0;
    }
    
    :deep(.ant-picker-calendar) {
      .ant-picker-calendar-header {
        padding: 16px;
      }
      
      .ant-picker-calendar-date-content {
        min-height: 80px;
      }
    }
  }
  
  .calendar-cell {
    .calendar-item {
      margin-bottom: 4px;
      cursor: pointer;
      
      &:hover {
        opacity: 0.8;
      }
      
      &.high-risk {
        :deep(.ant-badge-status-text) {
          color: #ff4d4f;
          font-weight: 500;
        }
      }
      
      :deep(.ant-badge-status-text) {
        font-size: 12px;
      }
    }
  }
  
  .month-cell {
    padding: 8px;
    
    .month-stats {
      .stat-item {
        display: flex;
        justify-content: space-between;
        margin-bottom: 4px;
        font-size: 12px;
        
        .stat-label {
          color: rgba(0, 0, 0, 0.45);
        }
        
        .stat-value {
          font-weight: 500;
          
          &.success {
            color: #52c41a;
          }
        }
      }
    }
  }
}

// 抽屉内样式
.timeline-item {
  .time {
    font-size: 14px;
    font-weight: 500;
    color: #1890ff;
    margin-bottom: 8px;
  }
  
  .appointment-card {
    .appointment-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .pet-info {
        display: flex;
        align-items: center;
        
        .info {
          margin-left: 12px;
          
          .name {
            font-weight: 500;
            font-size: 16px;
          }
          
          .breed {
            font-size: 12px;
            color: rgba(0, 0, 0, 0.45);
          }
        }
      }
    }
    
    .appointment-body {
      .info-row {
        margin-bottom: 8px;
        
        .label {
          color: rgba(0, 0, 0, 0.45);
          margin-right: 8px;
        }
        
        .value {
          font-weight: 500;
        }
      }
    }
    
    .appointment-footer {
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid #f0f0f0;
    }
  }
}
</style>
