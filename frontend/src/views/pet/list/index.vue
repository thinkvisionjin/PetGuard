<template>
  <div class="pet-list-page">
    <!-- 搜索栏 -->
    <a-card :bordered="false" class="search-card">
      <a-form :model="searchForm" layout="inline">
        <a-form-item label="宠物名称">
          <a-input
            v-model:value="searchForm.name"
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
        <a-form-item label="物种">
          <a-select
            v-model:value="searchForm.species"
            placeholder="请选择物种"
            style="width: 120px"
            allow-clear
          >
            <a-select-option value="dog">犬</a-select-option>
            <a-select-option value="cat">猫</a-select-option>
            <a-select-option value="other">其他</a-select-option>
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
          </a-space>
        </a-form-item>
      </a-form>
    </a-card>
    
    <!-- 统计卡片 -->
    <a-row :gutter="[16, 16]" class="stats-row">
      <a-col :xs="24" :sm="12" :lg="6">
        <a-card :bordered="false" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #e6f7ff;">
              <TeamOutlined style="color: #1890ff;" />
            </div>
            <div class="stat-info">
              <div class="stat-title">总宠物数</div>
              <div class="stat-value">{{ pagination.total }}</div>
            </div>
          </div>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="12" :lg="6">
        <a-card :bordered="false" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #f6ffed;">
              <HeartOutlined style="color: #52c41a;" />
            </div>
            <div class="stat-info">
              <div class="stat-title">今日新增</div>
              <div class="stat-value" style="color: #52c41a;">+5</div>
            </div>
          </div>
        </a-card>
      </a-col>
    </a-row>
    
    <!-- 操作栏 -->
    <a-card :bordered="false" class="table-card">
      <template #title>
        <a-space>
          <a-button type="primary" @click="handleAdd">
            <PlusOutlined />新增宠物
          </a-button>
          <a-button @click="handleExport">
            <DownloadOutlined />导出
          </a-button>
          <a-button @click="handleRefresh">
            <SyncOutlined :spin="loading" />刷新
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
        :scroll="{ x: 1200 }"
      >
        <template #bodyCell="{ column, record }">
          <!-- 宠物名称列 - 带头像 -->
          <template v-if="column.key === 'name'">
            <div class="pet-name-cell">
              <a-avatar 
                :size="40" 
                :style="{ backgroundColor: getAvatarColor(record.species) }"
              >
                {{ record.name.charAt(0) }}
              </a-avatar>
              <div class="pet-info">
                <div class="pet-name">{{ record.name }}</div>
                <div class="pet-id">ID: {{ record.id }}</div>
              </div>
            </div>
          </template>
          
          <!-- 物种列 -->
          <template v-if="column.key === 'species'">
            <a-tag :color="getSpeciesColor(record.species)">
              {{ getSpeciesText(record.species) }}
            </a-tag>
          </template>
          
          <!-- 性别列 -->
          <template v-if="column.key === 'gender'">
            <a-tag :color="record.gender === 'M' ? 'blue' : 'pink'">
              {{ record.gender === 'M' ? '公 ♂' : '母 ♀' }}
            </a-tag>
          </template>
          
          <!-- 年龄列 -->
          <template v-if="column.key === 'age'">
            {{ calculateAge(record.birthDate) }}
          </template>
          
          <!-- 主人列 -->
          <template v-if="column.key === 'owner'">
            <div>
              <div>{{ record.owner?.name || '-' }}</div>
              <div class="owner-phone">{{ record.owner?.phone || '-' }}</div>
            </div>
          </template>
          
          <!-- EHR状态列 -->
          <template v-if="column.key === 'ehrStatus'">
            <a-space>
              <a-tooltip title="疫苗记录">
                <a-tag :color="record.ehrData?.vaccines?.length ? 'success' : 'default'" size="small">
                  <MedicineBoxOutlined />
                </a-tag>
              </a-tooltip>
              <a-tooltip title="过敏信息">
                <a-tag :color="record.ehrData?.allergies?.length ? 'warning' : 'default'" size="small">
                  <AlertOutlined />
                </a-tag>
              </a-tooltip>
            </a-space>
          </template>
          
          <!-- 操作列 -->
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="handleView(record)">
                <EyeOutlined />查看
              </a-button>
              <a-button type="link" size="small" @click="handleEdit(record)">
                <EditOutlined />编辑
              </a-button>
              <a-dropdown>
                <a-button type="link" size="small">
                  <MoreOutlined />
                </a-button>
                <template #overlay>
                  <a-menu>
                    <a-menu-item @click="handleMedicalRecord(record)">
                      <FileTextOutlined />病历记录
                    </a-menu-item>
                    <a-menu-item @click="handleAppointment(record)">
                      <CalendarOutlined />预约挂号
                    </a-menu-item>
                    <a-menu-divider />
                    <a-menu-item danger @click="handleDelete(record)">
                      <DeleteOutlined />删除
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
  DownloadOutlined,
  SyncOutlined,
  TeamOutlined,
  HeartOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  MoreOutlined,
  FileTextOutlined,
  CalendarOutlined,
  MedicineBoxOutlined,
  AlertOutlined,
} from '@ant-design/icons-vue';
import { message, Modal } from 'ant-design-vue';
import { get } from '@/api';

const router = useRouter();
const loading = ref(false);

// 搜索表单
const searchForm = reactive({
  name: '',
  ownerName: '',
  species: undefined,
});

// 表格列定义
const columns = [
  { 
    title: '宠物信息', 
    dataIndex: 'name', 
    key: 'name',
    width: 180,
    fixed: 'left'
  },
  { 
    title: '物种', 
    dataIndex: 'species', 
    key: 'species',
    width: 100,
  },
  { 
    title: '品种', 
    dataIndex: 'breed', 
    key: 'breed',
    width: 120,
  },
  { 
    title: '性别', 
    dataIndex: 'gender', 
    key: 'gender',
    width: 90,
  },
  { 
    title: '年龄', 
    dataIndex: 'birthDate', 
    key: 'age',
    width: 100,
  },
  { 
    title: '体重', 
    dataIndex: 'weight', 
    key: 'weight',
    width: 100,
    customRender: ({ text }: { text: number }) => `${text?.toFixed(1) || '-'} kg`
  },
  { 
    title: '主人信息', 
    dataIndex: 'owner', 
    key: 'owner',
    width: 180,
  },
  { 
    title: 'EHR状态', 
    key: 'ehrStatus',
    width: 120,
    align: 'center'
  },
  { 
    title: '操作', 
    key: 'action', 
    width: 200, 
    fixed: 'right',
    align: 'center'
  },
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
    const res: any = await get('/pets', {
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
  searchForm.name = '';
  searchForm.ownerName = '';
  searchForm.species = undefined;
  pagination.current = 1;
  loadData();
}

// 刷新
function handleRefresh() {
  loadData();
}

// 新增
function handleAdd() {
  router.push('/pet/detail/0');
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
  router.push(`/pet/detail/${record.id}`);
}

// 编辑
function handleEdit(record: any) {
  router.push(`/pet/detail/${record.id}?mode=edit`);
}

// 删除
function handleDelete(record: any) {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除宠物 "${record.name}" 吗？此操作不可恢复。`,
    okText: '确认',
    okType: 'danger',
    cancelText: '取消',
    onOk() {
      message.success(`已删除宠物：${record.name}`);
      loadData();
    },
  });
}

// 病历记录
function handleMedicalRecord(record: any) {
  router.push(`/medical/record?petId=${record.id}`);
}

// 预约挂号
function handleAppointment(record: any) {
  router.push(`/appointment/list?petId=${record.id}`);
}

// 获取物种颜色
function getSpeciesColor(species: string) {
  const colors: Record<string, string> = {
    dog: 'blue',
    cat: 'green',
    other: 'default',
  };
  return colors[species] || 'default';
}

// 获取物种文本
function getSpeciesText(species: string) {
  const texts: Record<string, string> = {
    dog: '犬',
    cat: '猫',
    other: '其他',
  };
  return texts[species] || species;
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

// 计算年龄
function calculateAge(birthDate: string) {
  if (!birthDate) return '-';
  const birth = new Date(birthDate);
  const now = new Date();
  const years = now.getFullYear() - birth.getFullYear();
  const months = now.getMonth() - birth.getMonth();
  
  if (years > 0) {
    return `${years}岁`;
  } else if (months > 0) {
    return `${months}个月`;
  } else {
    return '1个月内';
  }
}

// 初始化
onMounted(() => {
  loadData();
});
</script>

<style lang="less" scoped>
.pet-list-page {
  .search-card {
    margin-bottom: 16px;
    
    :deep(.ant-card-body) {
      padding: 24px 24px 0;
    }
  }
  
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
  
  .table-card {
    :deep(.ant-card-head) {
      border-bottom: none;
    }
  }
  
  .pet-name-cell {
    display: flex;
    align-items: center;
    
    .pet-info {
      margin-left: 12px;
      
      .pet-name {
        font-weight: 500;
        font-size: 14px;
      }
      
      .pet-id {
        font-size: 12px;
        color: rgba(0, 0, 0, 0.45);
      }
    }
  }
  
  .owner-phone {
    font-size: 12px;
    color: rgba(0, 0, 0, 0.45);
  }
}
</style>
