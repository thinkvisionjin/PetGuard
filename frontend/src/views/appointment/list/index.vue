<template>
  <div class="appointment-list-page">
    <!-- 统计卡片 -->
    <a-row :gutter="[16, 16]" class="stats-row">
      <a-col :xs="24" :sm="12" :lg="6">
        <a-card :bordered="false" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #e6f7ff;">
              <CalendarOutlined style="color: #1890ff;" />
            </div>
            <div class="stat-info">
              <div class="stat-title">今日预约</div>
              <div class="stat-value">{{ todayStats.total }}</div>
            </div>
          </div>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="12" :lg="6">
        <a-card :bordered="false" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #f6ffed;">
              <CheckCircleOutlined style="color: #52c41a;" />
            </div>
            <div class="stat-info">
              <div class="stat-title">已完成</div>
              <div class="stat-value" style="color: #52c41a;">{{ todayStats.completed }}</div>
            </div>
          </div>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="12" :lg="6">
        <a-card :bordered="false" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #fff7e6;">
              <ClockCircleOutlined style="color: #faad14;" />
            </div>
            <div class="stat-info">
              <div class="stat-title">待确认</div>
              <div class="stat-value" style="color: #faad14;">{{ todayStats.pending }}</div>
            </div>
          </div>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="12" :lg="6">
        <a-card :bordered="false" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #fff1f0;">
              <ExclamationCircleOutlined style="color: #ff4d4f;" />
            </div>
            <div class="stat-info">
              <div class="stat-title">爽约风险</div>
              <div class="stat-value" style="color: #ff4d4f;">{{ todayStats.highRisk }}</div>
            </div>
          </div>
        </a-card>
      </a-col>
    </a-row>

    <!-- 搜索栏 -->
    <a-card :bordered="false" class="search-card">
      <a-form :model="searchForm" layout="inline">
        <a-form-item label="日期">
          <a-range-picker
            v-model:value="searchForm.dateRange"
            style="width: 240px"
            @change="handleDateChange"
          />
        </a-form-item>
        <a-form-item label="状态">
          <a-select
            v-model:value="searchForm.status"
            placeholder="请选择状态"
            style="width: 120px"
            allow-clear
          >
            <a-select-option value="pending">待确认</a-select-option>
            <a-select-option value="confirmed">已确认</a-select-option>
            <a-select-option value="in_progress">进行中</a-select-option>
            <a-select-option value="completed">已完成</a-select-option>
            <a-select-option value="cancelled">已取消</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="医生">
          <a-select
            v-model:value="searchForm.doctorId"
            placeholder="请选择医生"
            style="width: 150px"
            allow-clear
          >
            <a-select-option v-for="doctor in doctorList" :key="doctor.id" :value="doctor.id">
              {{ doctor.name }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item>
          <a-space>
            <a-button type="primary" @click="handleSearch" :loading="loading">
              <SearchOutlined />搜索
            </a-button>
            <a-button @click="handleReset">
              <ReloadOutlined />重置
            </a-button>
            <a-button type="link" @click="goToCalendar">
              <CalendarOutlined />日历视图
            </a-button>
          </a-space>
        </a-form-item>
      </a-form>
    </a-card>
    
    <!-- 操作栏 -->
    <a-card :bordered="false" class="table-card">
      <template #title>
        <a-space>
          <a-button type="primary" @click="handleAdd">
            <PlusOutlined />新建预约
          </a-button>
          <a-button @click="handleToday">
            <CalendarOutlined />今日预约
          </a-button>
        </a-space>
      </template>
      
      <!-- 表格 -->
      <a-table
        :columns="columns"
        :data-source="tableData"
        :loading="loading"
        :pagination="pagination"
        row-key="id"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <!-- 预约时间列 -->
          <template v-if="column.key === 'appointTime'">
            <div class="time-cell">
              <div class="time">{{ formatTime(record.appointTime) }}</div>
              <div class="date">{{ formatDate(record.appointTime) }}</div>
            </div>
          </template>
          
          <!-- 宠物信息列 -->
          <template v-if="column.key === 'pet'">
            <div class="pet-cell">
              <a-avatar 
                :size="32" 
                :style="{ backgroundColor: getAvatarColor(record.pet?.species) }"
              >
                {{ record.pet?.name?.charAt(0) }}
              </a-avatar>
              <span class="pet-name">{{ record.pet?.name }}</span>
            </div>
          </template>
          
          <!-- 主人信息列 -->
          <template v-if="column.key === 'owner'">
            <div>{{ record.owner?.name }}</div>
            <div class="phone">{{ record.owner?.phone }}</div>
          </template>
          
          <!-- 医生列 -->
          <template v-if="column.key === 'doctor'">
            <div>{{ record.doctor?.name }}</div>
            <div class="department">{{ record.doctor?.department }}</div>
          </template>
          
          <!-- 状态列 -->
          <template v-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">
              {{ getStatusText(record.status) }}
            </a-tag>
          </template>
          
          <!-- 爽约风险列 -->
          <template v-if="column.key === 'risk'">
            <div class="risk-cell">
              <a-progress
                :percent="Math.round(record.noShowProbability * 100)"
                :stroke-color="getRiskColor(record.noShowProbability)"
                size="small"
              />
              <span class="risk-text" :style="{ color: getRiskColor(record.noShowProbability) }">
                {{ Math.round(record.noShowProbability * 100) }}%
              </span>
            </div>
          </template>
          
          <!-- 操作列 -->
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button 
                v-if="record.status === 'pending'" 
                type="primary" 
                size="small" 
                @click="handleConfirm(record)"
              >
                确认
              </a-button>
              <a-button 
                v-if="record.status === 'confirmed'" 
                type="primary" 
                size="small" 
                @click="handleCheckIn(record)"
              >
                签到
              </a-button>
              <a-button type="link" size="small" @click="handleView(record)">
                详情
              </a-button>
              <a-dropdown>
                <a-button type="link" size="small">
                  <MoreOutlined />
                </a-button>
                <template #overlay>
                  <a-menu>
                    <a-menu-item @click="handleEdit(record)">
                      <EditOutlined />编辑
                    </a-menu-item>
                    <a-menu-item @click="handleReschedule(record)">
                      <ClockCircleOutlined />改期
                    </a-menu-item>
                    <a-menu-divider />
                    <a-menu-item danger @click="handleCancel(record)">
                      <CloseOutlined />取消
                    </a-menu-item>
                  </a-menu>
                </template>
              </a-dropdown>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  SearchOutlined,
  ReloadOutlined,
  PlusOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  EditOutlined,
  MoreOutlined,
  CloseOutlined,
} from '@ant-design/icons-vue';
import { message } from 'ant-design-vue';
import dayjs from 'dayjs';
import { get } from '@/api';

const router = useRouter();
const loading = ref(false);

// 搜索表单
const searchForm = reactive({
  dateRange: null as any,
  status: undefined,
  doctorId: undefined,
});

// 医生列表
const doctorList = ref([
  { id: 1, name: '李医生' },
  { id: 2, name: '陈医生' },
  { id: 3, name: '王医生' },
]);

// 今日统计
const todayStats = reactive({
  total: 0,
  completed: 0,
  pending: 0,
  highRisk: 0,
});

// 表格列
const columns = [
  { title: '预约时间', dataIndex: 'appointTime', key: 'appointTime', width: 150 },
  { title: '宠物', key: 'pet', width: 120 },
  { title: '主人', key: 'owner', width: 150 },
  { title: '医生', key: 'doctor', width: 120 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '爽约风险', key: 'risk', width: 150 },
  { title: '操作', key: 'action', width: 200, fixed: 'right' },
];

// 表格数据
const tableData = ref<any[]>([]);

// 分页配置
const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number) => `共 ${total} 条`,
});

// 加载数据
async function loadData() {
  loading.value = true;
  try {
    const res: any = await get('/appointments', {
      page: pagination.current,
      pageSize: pagination.pageSize,
      ...searchForm,
    });
    
    if (res) {
      tableData.value = res.items || [];
      pagination.total = res.total || 0;
    }
  } catch (error) {
    message.error('加载数据失败');
  } finally {
    loading.value = false;
  }
}

// 加载今日统计
async function loadTodayStats() {
  try {
    const res: any = await get('/appointments/today');
    if (res) {
      const items = res || [];
      todayStats.total = items.length;
      todayStats.completed = items.filter((item: any) => item.status === 'completed').length;
      todayStats.pending = items.filter((item: any) => item.status === 'pending').length;
      todayStats.highRisk = items.filter((item: any) => item.noShowProbability > 0.7).length;
    }
  } catch (error) {
    console.error('加载今日统计失败', error);
  }
}

// 搜索
function handleSearch() {
  pagination.current = 1;
  loadData();
}

// 重置
function handleReset() {
  searchForm.dateRange = null;
  searchForm.status = undefined;
  searchForm.doctorId = undefined;
  pagination.current = 1;
  loadData();
}

// 日期变化
function handleDateChange() {
  handleSearch();
}

// 新建预约
function handleAdd() {
  message.info('新建预约功能开发中');
}

// 今日预约
function handleToday() {
  searchForm.dateRange = [dayjs().startOf('day'), dayjs().endOf('day')];
  handleSearch();
}

// 跳转日历视图
function goToCalendar() {
  router.push('/appointment/calendar');
}

// 分页变化
function handleTableChange(pag: any) {
  pagination.current = pag.current;
  pagination.pageSize = pag.pageSize;
  loadData();
}

// 确认预约
function handleConfirm(record: any) {
  message.success(`已确认预约：${record.pet?.name}`);
}

// 签到
function handleCheckIn(record: any) {
  message.success(`已签到：${record.pet?.name}`);
}

// 查看详情
function handleView(record: any) {
  message.info('查看详情功能开发中');
}

// 编辑
function handleEdit(record: any) {
  message.info('编辑功能开发中');
}

// 改期
function handleReschedule(record: any) {
  message.info('改期功能开发中');
}

// 取消
function handleCancel(record: any) {
  message.success(`已取消预约：${record.pet?.name}`);
}

// 格式化时间
function formatTime(dateTime: string) {
  return dayjs(dateTime).format('HH:mm');
}

// 格式化日期
function formatDate(dateTime: string) {
  return dayjs(dateTime).format('MM-DD');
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
  loadTodayStats();
});
</script>

<style lang="less" scoped>
.appointment-list-page {
  .stats-row {
    margin-bottom: 16px;
  }
  
  .stat-card {
    :deep(.ant-card-body) {
      padding: 20px;
    }
    
    .stat-content {
      display: flex;
      align-items: center;
      
      .stat-icon {
        width: 48px;
        height: 48px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        margin-right: 16px;
      }
      
      .stat-info {
        .stat-title {
          font-size: 14px;
          color: rgba(0, 0, 0, 0.45);
          margin-bottom: 4px;
        }
        
        .stat-value {
          font-size: 24px;
          font-weight: 600;
          color: #1890ff;
        }
      }
    }
  }
  
  .search-card {
    margin-bottom: 16px;
    
    :deep(.ant-card-body) {
      padding: 24px 24px 0;
    }
  }
  
  .table-card {
    :deep(.ant-card-head) {
      border-bottom: none;
    }
  }
  
  .time-cell {
    .time {
      font-size: 16px;
      font-weight: 500;
    }
    
    .date {
      font-size: 12px;
      color: rgba(0, 0, 0, 0.45);
    }
  }
  
  .pet-cell {
    display: flex;
    align-items: center;
    
    .pet-name {
      margin-left: 8px;
    }
  }
  
  .phone, .department {
    font-size: 12px;
    color: rgba(0, 0, 0, 0.45);
  }
  
  .risk-cell {
    display: flex;
    align-items: center;
    
    :deep(.ant-progress) {
      flex: 1;
      margin-right: 8px;
    }
    
    .risk-text {
      font-size: 12px;
      min-width: 40px;
    }
  }
}
</style>
