<template>
  <div class="medical-record-page">
    <!-- 搜索栏 -->
    <a-card :bordered="false" class="search-card">
      <a-form :model="searchForm" layout="inline">
        <a-form-item label="宠物名称">
          <a-input
            v-model:value="searchForm.petName"
            placeholder="请输入宠物名称"
            allow-clear
            @pressEnter="handleSearch"
          />
        </a-form-item>
        <a-form-item label="主人姓名">
          <a-input
            v-model:value="searchForm.ownerName"
            placeholder="请输入主人姓名"
            allow-clear
            @pressEnter="handleSearch"
          />
        </a-form-item>
        <a-form-item label="就诊日期">
          <a-range-picker
            v-model:value="searchForm.dateRange"
            style="width: 240px"
          />
        </a-form-item>
        <a-form-item>
          <a-space>
            <a-button type="primary" @click="handleSearch" :loading="loading">
              <SearchOutlined />搜索
            </a-button>
            <a-button @click="handleReset">
              <ReloadOutlined />重置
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
            <PlusOutlined />新建病历
          </a-button>
          <a-button @click="handleExport">
            <DownloadOutlined />导出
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
        :expandable="{
          expandedRowRender: expandedRowRender,
          defaultExpandedRowKeys: []
        }"
      >
        <template #bodyCell="{ column, record }">
          <!-- 就诊时间列 -->
          <template v-if="column.key === 'createdAt'">
            <div class="time-cell">
              <div class="date">{{ formatDate(record.createdAt) }}</div>
              <div class="time">{{ formatTime(record.createdAt) }}</div>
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
            <div>{{ record.pet?.owner?.name }}</div>
            <div class="phone">{{ record.pet?.owner?.phone }}</div>
          </template>
          
          <!-- 医生列 -->
          <template v-if="column.key === 'doctor'">
            <div>{{ record.doctor?.name }}</div>
          </template>
          
          <!-- 诊断列 -->
          <template v-if="column.key === 'diagnosis'">
            <a-tooltip :title="record.diagnosis">
              <span class="diagnosis-text">{{ record.diagnosis }}</span>
            </a-tooltip>
          </template>
          
          <!-- AI辅助列 -->
          <template v-if="column.key === 'aiAssisted'">
            <a-tag v-if="record.aiSummary" color="blue">
              <RobotOutlined /> AI辅助
            </a-tag>
            <span v-else class="text-muted">-</span>
          </template>
          
          <!-- 操作列 -->
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="handleView(record)">
                查看
              </a-button>
              <a-button type="link" size="small" @click="handleEdit(record)">
                编辑
              </a-button>
              <a-button type="link" size="small" @click="handlePrint(record)">
                打印
              </a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
    
    <!-- 病历详情抽屉 -->
    <a-drawer
      v-model:open="detailDrawerVisible"
      title="病历详情"
      :width="800"
    >
      <template v-if="selectedRecord">
        <!-- 基本信息 -->
        <a-descriptions title="基本信息" bordered :column="2">
          <a-descriptions-item label="就诊时间">
            {{ formatDateTime(selectedRecord.createdAt) }}
          </a-descriptions-item>
          <a-descriptions-item label="医生">
            {{ selectedRecord.doctor?.name }}
          </a-descriptions-item>
          <a-descriptions-item label="宠物">
            {{ selectedRecord.pet?.name }} ({{ selectedRecord.pet?.breed }})
          </a-descriptions-item>
          <a-descriptions-item label="主人">
            {{ selectedRecord.pet?.owner?.name }} {{ selectedRecord.pet?.owner?.phone }}
          </a-descriptions-item>
        </a-descriptions>
        
        <!-- 主诉 -->
        <div class="section">
          <h4>主诉</h4>
          <p>{{ selectedRecord.symptomsRaw || '-' }}</p>
        </div>
        
        <!-- AI分析 -->
        <div v-if="selectedRecord.aiSummary" class="section ai-section">
          <h4>
            <RobotOutlined /> AI分析总结
          </h4>
          <a-alert
            :message="selectedRecord.aiSummary"
            type="info"
            show-icon
          />
        </div>
        
        <!-- 诊断 -->
        <div class="section">
          <h4>诊断</h4>
          <p class="diagnosis">{{ selectedRecord.diagnosis }}</p>
          <p class="diagnosis-detail">{{ selectedRecord.diagnosisDetail }}</p>
        </div>
        
        <!-- 治疗方案 -->
        <div class="section">
          <h4>治疗方案</h4>
          <p>{{ selectedRecord.treatmentPlan }}</p>
        </div>
        
        <!-- 处方 -->
        <div v-if="selectedRecord.prescriptions?.length" class="section">
          <h4>处方</h4>
          <a-list :data-source="selectedRecord.prescriptions" size="small">
            <template #renderItem="{ item }">
              <a-list-item>
                <a-list-item-meta
                  :title="item.name"
                  :description="`用量: ${item.dosage} | 频次: ${item.frequency}`"
                />
              </a-list-item>
            </template>
          </a-list>
        </div>
      </template>
    </a-drawer>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted, h } from 'vue';
import { useRouter } from 'vue-router';
import {
  SearchOutlined,
  ReloadOutlined,
  PlusOutlined,
  DownloadOutlined,
  RobotOutlined,
  MedicineBoxOutlined,
  FileTextOutlined,
  ExperimentOutlined,
} from '@ant-design/icons-vue';
import { message } from 'ant-design-vue';
import dayjs from 'dayjs';
import { get } from '@/api';

const router = useRouter();
const loading = ref(false);

// 搜索表单
const searchForm = reactive({
  petName: '',
  ownerName: '',
  dateRange: null as any,
});

// 表格列
const columns = [
  { title: '就诊时间', dataIndex: 'createdAt', key: 'createdAt', width: 120 },
  { title: '宠物', key: 'pet', width: 120 },
  { title: '主人', key: 'owner', width: 150 },
  { title: '医生', key: 'doctor', width: 100 },
  { title: '诊断', key: 'diagnosis', ellipsis: true },
  { title: 'AI辅助', key: 'aiAssisted', width: 100, align: 'center' },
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

// 详情抽屉
const detailDrawerVisible = ref(false);
const selectedRecord = ref<any>(null);

// 展开行渲染
const expandedRowRender = (record: any) => {
  return h('div', { class: 'expanded-content' }, [
    h('div', { class: 'expanded-item' }, [
      h('span', { class: 'label' }, '诊断：'),
      h('span', { class: 'value' }, record.diagnosis || '-'),
    ]),
    h('div', { class: 'expanded-item' }, [
      h('span', { class: 'label' }, '治疗方案：'),
      h('span', { class: 'value' }, record.treatmentPlan || '-'),
    ]),
    record.aiSummary && h('div', { class: 'expanded-item ai-item' }, [
      h('span', { class: 'label' }, 'AI总结：'),
      h('span', { class: 'value' }, record.aiSummary),
    ]),
  ]);
};

// 加载数据
async function loadData() {
  loading.value = true;
  try {
    const res: any = await get('/medical-records', {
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

// 搜索
function handleSearch() {
  pagination.current = 1;
  loadData();
}

// 重置
function handleReset() {
  searchForm.petName = '';
  searchForm.ownerName = '';
  searchForm.dateRange = null;
  pagination.current = 1;
  loadData();
}

// 新建病历
function handleAdd() {
  router.push('/medical/create');
}

// 导出
function handleExport() {
  message.info('导出功能开发中');
}

// 分页变化
function handleTableChange(pag: any) {
  pagination.current = pag.current;
  pagination.pageSize = pag.pageSize;
  loadData();
}

// 查看详情
function handleView(record: any) {
  selectedRecord.value = record;
  detailDrawerVisible.value = true;
}

// 编辑
function handleEdit(record: any) {
  message.info('编辑功能开发中');
}

// 打印
function handlePrint(record: any) {
  message.info('打印功能开发中');
}

// 格式化时间
function formatTime(dateTime: string) {
  return dayjs(dateTime).format('HH:mm');
}

// 格式化日期
function formatDate(dateTime: string) {
  return dayjs(dateTime).format('MM-DD');
}

// 格式化日期时间
function formatDateTime(dateTime: string) {
  return dayjs(dateTime).format('YYYY-MM-DD HH:mm');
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

// 初始化
onMounted(() => {
  loadData();
});
</script>

<style lang="less" scoped>
.medical-record-page {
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
    
    .time-cell {
      .date {
        font-weight: 500;
      }
      
      .time {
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
    
    .phone {
      font-size: 12px;
      color: rgba(0, 0, 0, 0.45);
    }
    
    .diagnosis-text {
      display: inline-block;
      max-width: 200px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    
    .text-muted {
      color: rgba(0, 0, 0, 0.25);
    }
  }
  
  .section {
    margin: 16px 0;
    
    h4 {
      font-size: 14px;
      font-weight: 600;
      margin-bottom: 8px;
      color: rgba(0, 0, 0, 0.85);
    }
    
    p {
      margin: 0;
      line-height: 1.6;
      color: rgba(0, 0, 0, 0.65);
    }
    
    .diagnosis {
      font-size: 16px;
      font-weight: 500;
      color: #1890ff;
    }
    
    .diagnosis-detail {
      margin-top: 8px;
    }
    
    &.ai-section {
      padding: 12px;
      background: #f0f5ff;
      border-radius: 4px;
    }
  }
}

// 展开行样式
:deep(.expanded-content) {
  padding: 16px;
  background: #fafafa;
  
  .expanded-item {
    margin-bottom: 8px;
    
    .label {
      color: rgba(0, 0, 0, 0.45);
      margin-right: 8px;
    }
    
    .value {
      color: rgba(0, 0, 0, 0.85);
    }
    
    &.ai-item {
      padding: 8px;
      background: #e6f7ff;
      border-radius: 4px;
    }
  }
}
</style>
