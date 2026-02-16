<template>
  <div class="owner-list-page">
    <!-- 搜索栏 -->
    <a-card :bordered="false" class="search-card">
      <a-form :model="searchForm" layout="inline">
        <a-form-item label="主人姓名">
          <a-input
            v-model:value="searchForm.name"
            placeholder="请输入主人姓名"
            allow-clear
            @pressEnter="handleSearch"
          />
        </a-form-item>
        <a-form-item label="联系电话">
          <a-input
            v-model:value="searchForm.phone"
            placeholder="请输入联系电话"
            allow-clear
            @pressEnter="handleSearch"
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
            <PlusOutlined />新增主人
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
      >
        <template #bodyCell="{ column, record }">
          <!-- 主人信息列 -->
          <template v-if="column.key === 'name'">
            <div class="owner-name-cell">
              <a-avatar 
                :size="40" 
                :style="{ backgroundColor: '#1890ff' }"
              >
                {{ record.name?.charAt(0) }}
              </a-avatar>
              <div class="owner-info">
                <div class="owner-name">{{ record.name }}</div>
                <div class="owner-id">ID: {{ record.id }}</div>
              </div>
            </div>
          </template>
          
          <!-- 信用等级列 -->
          <template v-if="column.key === 'creditLevel'">
            <a-rate :value="record.creditLevel" :count="10" disabled style="font-size: 14px;" />
            <span class="credit-score">{{ record.creditLevel }}分</span>
          </template>
          
          <!-- 宠物数量列 -->
          <template v-if="column.key === 'petCount'">
            <a-badge :count="record.pets?.length || 0" :overflow-count="99" show-zero>
              <a-button type="link" size="small" @click="viewPets(record)">
                查看宠物
              </a-button>
            </a-badge>
          </template>
          
          <!-- 最近就诊列 -->
          <template v-if="column.key === 'lastVisit'">
            <span :class="{ 'text-warning': isOverdue(record.lastVisit) }">
              {{ record.lastVisit || '-' }}
              <a-tag v-if="isOverdue(record.lastVisit)" color="warning" size="small">需回访</a-tag>
            </span>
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
              <a-button type="link" size="small" @click="handleAppointment(record)">
                预约
              </a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
    
    <!-- 宠物列表抽屉 -->
    <a-drawer
      v-model:open="drawerVisible"
      title="宠物列表"
      :width="600"
    >
      <a-list :data-source="selectedOwnerPets">
        <template #renderItem="{ item }">
          <a-list-item>
            <a-list-item-meta
              :title="item.name"
              :description="`${getSpeciesText(item.species)} · ${item.breed} · ${item.gender === 'M' ? '公' : '母'}`"
            >
              <template #avatar>
                <a-avatar :style="{ backgroundColor: getAvatarColor(item.species) }">
                  {{ item.name?.charAt(0) }}
                </a-avatar>
              </template>
            </a-list-item-meta>
            <a-button type="link" @click="viewPetDetail(item)">详情</a-button>
          </a-list-item>
        </template>
      </a-list>
    </a-drawer>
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
} from '@ant-design/icons-vue';
import { message } from 'ant-design-vue';
import { get } from '@/api';
import dayjs from 'dayjs';

const router = useRouter();
const loading = ref(false);

// 搜索表单
const searchForm = reactive({
  name: '',
  phone: '',
});

// 表格列
const columns = [
  { title: '主人信息', dataIndex: 'name', key: 'name', width: 200 },
  { title: '联系电话', dataIndex: 'phone', key: 'phone', width: 150 },
  { title: '邮箱', dataIndex: 'email', key: 'email' },
  { title: '信用等级', dataIndex: 'creditLevel', key: 'creditLevel', width: 200 },
  { title: '宠物数量', key: 'petCount', width: 120, align: 'center' },
  { title: '最近就诊', dataIndex: 'lastVisit', key: 'lastVisit', width: 150 },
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

// 抽屉状态
const drawerVisible = ref(false);
const selectedOwnerPets = ref<any[]>([]);

// 加载数据
async function loadData() {
  loading.value = true;
  try {
    const res: any = await get('/owners', {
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
  searchForm.phone = '';
  pagination.current = 1;
  loadData();
}

// 新增
function handleAdd() {
  router.push('/owner/detail/0');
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
  router.push(`/owner/detail/${record.id}`);
}

// 编辑
function handleEdit(record: any) {
  router.push(`/owner/detail/${record.id}?mode=edit`);
}

// 预约挂号
function handleAppointment(record: any) {
  router.push(`/appointment/list?ownerId=${record.id}`);
}

// 查看宠物
function viewPets(record: any) {
  selectedOwnerPets.value = record.pets || [];
  drawerVisible.value = true;
}

// 查看宠物详情
function viewPetDetail(pet: any) {
  router.push(`/pet/detail/${pet.id}`);
}

// 检查是否 overdue（超过6个月未就诊）
function isOverdue(lastVisit: string) {
  if (!lastVisit) return true;
  const lastDate = dayjs(lastVisit);
  const now = dayjs();
  return now.diff(lastDate, 'month') > 6;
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

// 初始化
onMounted(() => {
  loadData();
});
</script>

<style lang="less" scoped>
.owner-list-page {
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
  
  .owner-name-cell {
    display: flex;
    align-items: center;
    
    .owner-info {
      margin-left: 12px;
      
      .owner-name {
        font-weight: 500;
        font-size: 14px;
      }
      
      .owner-id {
        font-size: 12px;
        color: rgba(0, 0, 0, 0.45);
      }
    }
  }
  
  .credit-score {
    margin-left: 8px;
    color: rgba(0, 0, 0, 0.45);
  }
  
  .text-warning {
    color: #faad14;
  }
}
</style>
