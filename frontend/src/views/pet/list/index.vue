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
          />
        </a-form-item>
        <a-form-item label="主人姓名">
          <a-input
            v-model:value="searchForm.ownerName"
            placeholder="请输入主人姓名"
            allow-clear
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
            <a-button type="primary" @click="handleSearch">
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
            <PlusOutlined />新增宠物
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
          <template v-if="column.key === 'species'">
            <a-tag :color="getSpeciesColor(record.species)">
              {{ getSpeciesText(record.species) }}
            </a-tag>
          </template>
          <template v-if="column.key === 'gender'">
            {{ record.gender === 'M' ? '公' : '母' }}
          </template>
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="handleView(record)">
                查看
              </a-button>
              <a-button type="link" size="small" @click="handleEdit(record)">
                编辑
              </a-button>
              <a-popconfirm
                title="确定要删除吗？"
                @confirm="handleDelete(record)"
              >
                <a-button type="link" danger size="small">
                  删除
                </a-button>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  SearchOutlined,
  ReloadOutlined,
  PlusOutlined,
  DownloadOutlined,
} from '@ant-design/icons-vue';
import { message } from 'ant-design-vue';

const router = useRouter();
const loading = ref(false);

// 搜索表单
const searchForm = reactive({
  name: '',
  ownerName: '',
  species: undefined,
});

// 表格列
const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: '宠物名称', dataIndex: 'name', key: 'name' },
  { title: '物种', dataIndex: 'species', key: 'species' },
  { title: '品种', dataIndex: 'breed', key: 'breed' },
  { title: '性别', dataIndex: 'gender', key: 'gender' },
  { title: '主人', dataIndex: 'owner', key: 'owner' },
  { title: '联系电话', dataIndex: 'phone', key: 'phone' },
  { title: '操作', key: 'action', width: 200, fixed: 'right' },
];

// 模拟数据
const tableData = ref([
  { id: 1, name: '小白', species: 'dog', breed: '金毛', gender: 'M', owner: '张先生', phone: '13800138001' },
  { id: 2, name: '豆豆', species: 'cat', breed: '英短', gender: 'F', owner: '王女士', phone: '13800138002' },
  { id: 3, name: '咪咪', species: 'cat', breed: '波斯猫', gender: 'F', owner: '刘先生', phone: '13800138003' },
  { id: 4, name: '旺财', species: 'dog', breed: '哈士奇', gender: 'M', owner: '赵女士', phone: '13800138004' },
  { id: 5, name: '小黑', species: 'dog', breed: '拉布拉多', gender: 'M', owner: '李先生', phone: '13800138005' },
]);

// 分页配置
const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 100,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number) => `共 ${total} 条`,
});

// 方法
function handleSearch() {
  message.info('搜索功能开发中');
}

function handleReset() {
  searchForm.name = '';
  searchForm.ownerName = '';
  searchForm.species = undefined;
}

function handleAdd() {
  router.push('/pet/detail/0');
}

function handleExport() {
  message.info('导出功能开发中');
}

function handleTableChange(pag: any) {
  pagination.current = pag.current;
  pagination.pageSize = pag.pageSize;
}

function handleView(record: any) {
  router.push(`/pet/detail/${record.id}`);
}

function handleEdit(record: any) {
  router.push(`/pet/detail/${record.id}?mode=edit`);
}

function handleDelete(record: any) {
  message.success(`已删除宠物：${record.name}`);
}

function getSpeciesColor(species: string) {
  const colors: Record<string, string> = {
    dog: 'blue',
    cat: 'green',
    other: 'default',
  };
  return colors[species] || 'default';
}

function getSpeciesText(species: string) {
  const texts: Record<string, string> = {
    dog: '犬',
    cat: '猫',
    other: '其他',
  };
  return texts[species] || species;
}
</script>

<style lang="less" scoped>
.pet-list-page {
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
}
</style>
