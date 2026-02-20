<template>
  <div class="medicine-list-page">
    <!-- 统计卡片 -->
    <a-row :gutter="[16, 16]" class="stats-row">
      <a-col :xs="24" :sm="12" :lg="6">
        <a-card :bordered="false" class="stat-card">
          <a-statistic title="总药品数" :value="stats?.totalMedicines || 0">
            <template #prefix>
              <MedicineBoxOutlined style="color: #1890ff;" />
            </template>
          </a-statistic>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="12" :lg="6">
        <a-card :bordered="false" class="stat-card">
          <a-statistic title="库存不足" :value="stats?.lowStockCount || 0" value-style="color: #faad14;">
            <template #prefix>
              <WarningOutlined style="color: #faad14;" />
            </template>
          </a-statistic>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="12" :lg="6">
        <a-card :bordered="false" class="stat-card">
          <a-statistic title="已过期" :value="stats?.expiredCount || 0" value-style="color: #ff4d4f;">
            <template #prefix>
              <ClockCircleOutlined style="color: #ff4d4f;" />
            </template>
          </a-statistic>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="12" :lg="6">
        <a-card :bordered="false" class="stat-card">
          <a-statistic title="缺货" :value="stats?.outOfStockCount || 0" value-style="color: #722ed1;">
            <template #prefix>
              <StopOutlined style="color: #722ed1;" />
            </template>
          </a-statistic>
        </a-card>
      </a-col>
    </a-row>

    <!-- 搜索栏 -->
    <a-card :bordered="false" class="search-card">
      <a-form :model="searchForm" layout="inline">
        <a-form-item label="药品名称">
          <a-input
            v-model:value="searchForm.name"
            placeholder="请输入药品名称"
            allow-clear
            @pressEnter="handleSearch"
          />
        </a-form-item>
        <a-form-item label="药品分类">
          <a-select
            v-model:value="searchForm.category"
            placeholder="请选择分类"
            style="width: 140px"
            allow-clear
          >
            <a-select-option value="antibiotic">抗生素</a-select-option>
            <a-select-option value="anti_inflammatory">消炎药</a-select-option>
            <a-select-option value="vaccine">疫苗</a-select-option>
            <a-select-option value="supplement">营养补充剂</a-select-option>
            <a-select-option value="parasite">驱虫药</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="库存状态">
          <a-select
            v-model:value="searchForm.status"
            placeholder="请选择状态"
            style="width: 140px"
            allow-clear
          >
            <a-select-option value="normal">正常</a-select-option>
            <a-select-option value="low">库存不足</a-select-option>
            <a-select-option value="out">缺货</a-select-option>
            <a-select-option value="expired">已过期</a-select-option>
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

    <!-- 操作栏和表格 -->
    <a-card :bordered="false" class="table-card">
      <template #title>
        <a-space>
          <a-button type="primary" @click="handleAdd">
            <PlusOutlined />新增药品
          </a-button>
          <a-button @click="handleRefresh">
            <SyncOutlined :spin="loading" />刷新
          </a-button>
        </a-space>
      </template>

      <a-table
        :columns="columns"
        :data-source="inventoryStore.medicines"
        :loading="loading"
        row-key="id"
        :scroll="{ x: 1200 }"
      >
        <template #bodyCell="{ column, record }">
          <!-- 药品名称列 -->
          <template v-if="column.key === 'name'">
            <div class="medicine-name-cell">
              <div class="medicine-name">{{ record.name }}</div>
              <div class="medicine-generic">{{ record.genericName }}</div>
            </div>
          </template>

          <!-- 分类列 -->
          <template v-if="column.key === 'category'">
            <a-tag :color="getCategoryColor(record.category)">
              {{ record.categoryLabel }}
            </a-tag>
          </template>

          <!-- 库存列 -->
          <template v-if="column.key === 'stock'">
            <div class="stock-cell">
              <div class="stock-text">{{ record.stock }} {{ record.unit }}</div>
              <a-progress
                :percent="getStockPercent(record.stock, record.minStock)"
                :stroke-color="getStockColor(record.stock, record.minStock)"
                :show-info="false"
                size="small"
                style="width: 80px"
              />
            </div>
          </template>

          <!-- 有效期列 -->
          <template v-if="column.key === 'expiryDate'">
            <span :class="{ 'expired-text': isExpired(record.expiryDate) }">
              {{ formatDate(record.expiryDate) }}
            </span>
          </template>

          <!-- 价格列 -->
          <template v-if="column.key === 'price'">
            <span class="price-text">¥{{ record.price.toFixed(2) }}</span>
          </template>

          <!-- 状态列 -->
          <template v-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">
              {{ record.statusLabel }}
            </a-tag>
          </template>

          <!-- 操作列 -->
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="handleStockIn(record)">
                <ArrowDownOutlined />入库
              </a-button>
              <a-button type="link" size="small" @click="handleStockOut(record)">
                <ArrowUpOutlined />出库
              </a-button>
              <a-button type="link" size="small" @click="handleEdit(record)">
                <EditOutlined />编辑
              </a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 新增药品弹窗 -->
    <a-modal
      v-model:open="addModalVisible"
      title="新增药品"
      :confirm-loading="saving"
      @ok="handleAddConfirm"
      @cancel="addModalVisible = false"
      width="700px"
    >
      <a-form :model="addForm" :rules="formRules" ref="addFormRef" layout="vertical">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="药品名称" name="name">
              <a-input v-model:value="addForm.name" placeholder="请输入药品名称" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="通用名" name="genericName">
              <a-input v-model:value="addForm.genericName" placeholder="请输入通用名" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="分类" name="category">
              <a-select v-model:value="addForm.category" placeholder="请选择分类">
                <a-select-option value="antibiotic">抗生素</a-select-option>
                <a-select-option value="anti_inflammatory">消炎药</a-select-option>
                <a-select-option value="vaccine">疫苗</a-select-option>
                <a-select-option value="supplement">营养补充剂</a-select-option>
                <a-select-option value="parasite">驱虫药</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="规格" name="specification">
              <a-input v-model:value="addForm.specification" placeholder="如：10片/盒" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="生产厂家" name="manufacturer">
              <a-input v-model:value="addForm.manufacturer" placeholder="请输入生产厂家" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="存放位置" name="location">
              <a-input v-model:value="addForm.location" placeholder="如：A区-01架" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="8">
            <a-form-item label="初始库存" name="stock">
              <a-input-number v-model:value="addForm.stock" :min="0" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="最低库存" name="minStock">
              <a-input-number v-model:value="addForm.minStock" :min="0" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="单位" name="unit">
              <a-input v-model:value="addForm.unit" placeholder="如：盒、支" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="单价（元）" name="price">
              <a-input-number v-model:value="addForm.price" :min="0" :precision="2" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="有效期至" name="expiryDate">
              <a-date-picker v-model:value="addForm.expiryDate" style="width: 100%" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="批号" name="batchNumber">
          <a-input v-model:value="addForm.batchNumber" placeholder="请输入批号" />
        </a-form-item>
        <a-form-item label="备注" name="notes">
          <a-textarea v-model:value="addForm.notes" :rows="3" placeholder="请输入备注信息" />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 入库弹窗 -->
    <a-modal
      v-model:open="stockInModalVisible"
      title="药品入库"
      :confirm-loading="saving"
      @ok="handleStockInConfirm"
      @cancel="stockInModalVisible = false"
    >
      <a-form :model="stockInForm" :rules="stockInRules" ref="stockInFormRef" layout="vertical">
        <a-form-item label="药品">
          <a-input :value="currentMedicine?.name" disabled />
        </a-form-item>
        <a-form-item label="入库数量" name="quantity">
          <a-input-number v-model:value="stockInForm.quantity" :min="1" style="width: 100%" />
        </a-form-item>
        <a-form-item label="入库原因" name="reason">
          <a-select v-model:value="stockInForm.reason" placeholder="请选择入库原因">
            <a-select-option value="purchase">采购入库</a-select-option>
            <a-select-option value="return">退货入库</a-select-option>
            <a-select-option value="adjust">库存调整</a-select-option>
            <a-select-option value="other">其他</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="备注" name="remark">
          <a-textarea v-model:value="stockInForm.remark" :rows="3" placeholder="请输入备注" />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 出库弹窗 -->
    <a-modal
      v-model:open="stockOutModalVisible"
      title="药品出库"
      :confirm-loading="saving"
      @ok="handleStockOutConfirm"
      @cancel="stockOutModalVisible = false"
    >
      <a-form :model="stockOutForm" :rules="stockOutRules" ref="stockOutFormRef" layout="vertical">
        <a-form-item label="药品">
          <a-input :value="currentMedicine?.name" disabled />
        </a-form-item>
        <a-form-item label="当前库存">
          <a-input :value="`${currentMedicine?.stock || 0} ${currentMedicine?.unit || ''}`" disabled />
        </a-form-item>
        <a-form-item label="出库数量" name="quantity">
          <a-input-number v-model:value="stockOutForm.quantity" :min="1" :max="currentMedicine?.stock" style="width: 100%" />
        </a-form-item>
        <a-form-item label="出库原因" name="reason">
          <a-select v-model:value="stockOutForm.reason" placeholder="请选择出库原因">
            <a-select-option value="sale">销售出库</a-select-option>
            <a-select-option value="use">领用出库</a-select-option>
            <a-select-option value="damage">损坏报废</a-select-option>
            <a-select-option value="expired">过期处理</a-select-option>
            <a-select-option value="other">其他</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="备注" name="remark">
          <a-textarea v-model:value="stockOutForm.remark" :rows="3" placeholder="请输入备注" />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 编辑药品弹窗 -->
    <a-modal
      v-model:open="editModalVisible"
      title="编辑药品"
      :confirm-loading="saving"
      @ok="handleEditConfirm"
      @cancel="editModalVisible = false"
      width="700px"
    >
      <a-form :model="editForm" :rules="formRules" ref="editFormRef" layout="vertical">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="药品名称" name="name">
              <a-input v-model:value="editForm.name" placeholder="请输入药品名称" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="通用名" name="genericName">
              <a-input v-model:value="editForm.genericName" placeholder="请输入通用名" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="分类" name="category">
              <a-select v-model:value="editForm.category" placeholder="请选择分类">
                <a-select-option value="antibiotic">抗生素</a-select-option>
                <a-select-option value="anti_inflammatory">消炎药</a-select-option>
                <a-select-option value="vaccine">疫苗</a-select-option>
                <a-select-option value="supplement">营养补充剂</a-select-option>
                <a-select-option value="parasite">驱虫药</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="规格" name="specification">
              <a-input v-model:value="editForm.specification" placeholder="如：10片/盒" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="生产厂家" name="manufacturer">
              <a-input v-model:value="editForm.manufacturer" placeholder="请输入生产厂家" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="存放位置" name="location">
              <a-input v-model:value="editForm.location" placeholder="如：A区-01架" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="8">
            <a-form-item label="最低库存" name="minStock">
              <a-input-number v-model:value="editForm.minStock" :min="0" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="单位" name="unit">
              <a-input v-model:value="editForm.unit" placeholder="如：盒、支" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="单价（元）" name="price">
              <a-input-number v-model:value="editForm.price" :min="0" :precision="2" style="width: 100%" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="有效期至" name="expiryDate">
              <a-date-picker v-model:value="editForm.expiryDate" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="批号" name="batchNumber">
              <a-input v-model:value="editForm.batchNumber" placeholder="请输入批号" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="备注" name="notes">
          <a-textarea v-model:value="editForm.notes" :rows="3" placeholder="请输入备注信息" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { message } from 'ant-design-vue';
import type { FormInstance } from 'ant-design-vue';
import dayjs from 'dayjs';
import {
  SearchOutlined,
  ReloadOutlined,
  PlusOutlined,
  SyncOutlined,
  MedicineBoxOutlined,
  WarningOutlined,
  ClockCircleOutlined,
  StopOutlined,
  EditOutlined,
  ArrowDownOutlined,
  ArrowUpOutlined,
} from '@ant-design/icons-vue';
import { useInventoryStore } from '@/store/inventory';
import type { Medicine } from '@/types/inventory';

const inventoryStore = useInventoryStore();
const loading = computed(() => inventoryStore.loading);
const saving = computed(() => inventoryStore.saving);
const stats = computed(() => inventoryStore.stats);

// 搜索表单
const searchForm = reactive({
  name: '',
  category: undefined as string | undefined,
  status: undefined as string | undefined,
});

// 表格列定义
const columns = [
  {
    title: '药品信息',
    dataIndex: 'name',
    key: 'name',
    width: 180,
    fixed: 'left',
  },
  {
    title: '分类',
    dataIndex: 'category',
    key: 'category',
    width: 120,
  },
  {
    title: '规格',
    dataIndex: 'specification',
    key: 'specification',
    width: 150,
  },
  {
    title: '库存',
    dataIndex: 'stock',
    key: 'stock',
    width: 140,
  },
  {
    title: '单价',
    dataIndex: 'price',
    key: 'price',
    width: 100,
  },
  {
    title: '有效期至',
    dataIndex: 'expiryDate',
    key: 'expiryDate',
    width: 120,
  },
  {
    title: '生产厂家',
    dataIndex: 'manufacturer',
    key: 'manufacturer',
    width: 150,
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 100,
    align: 'center',
  },
  {
    title: '操作',
    key: 'action',
    width: 220,
    fixed: 'right',
    align: 'center',
  },
];

// 分类颜色映射
const categoryColorMap: Record<string, string> = {
  antibiotic: 'red',
  anti_inflammatory: 'orange',
  vaccine: 'blue',
  supplement: 'green',
  parasite: 'cyan',
  other: 'default',
};

// 状态颜色映射
const statusColorMap: Record<string, string> = {
  normal: 'success',
  low: 'warning',
  out: 'error',
  expired: 'default',
};

// 获取分类颜色
function getCategoryColor(category: string): string {
  return categoryColorMap[category] || 'default';
}

// 获取状态颜色
function getStatusColor(status: string): string {
  return statusColorMap[status] || 'default';
}

// 获取库存百分比
function getStockPercent(stock: number, minStock: number): number {
  if (stock === 0) return 0;
  const percent = (stock / (minStock * 2)) * 100;
  return Math.min(percent, 100);
}

// 获取库存颜色
function getStockColor(stock: number, minStock: number): string {
  if (stock === 0) return '#ff4d4f';
  if (stock <= minStock) return '#faad14';
  return '#52c41a';
}

// 格式化日期
function formatDate(date: string): string {
  return dayjs(date).format('YYYY-MM-DD');
}

// 检查是否过期
function isExpired(date: string): boolean {
  return dayjs(date).isBefore(dayjs(), 'day');
}

// 搜索
async function handleSearch() {
  await inventoryStore.fetchMedicines(searchForm);
}

// 重置
async function handleReset() {
  searchForm.name = '';
  searchForm.category = undefined;
  searchForm.status = undefined;
  await inventoryStore.fetchMedicines();
}

// 刷新
async function handleRefresh() {
  await inventoryStore.fetchMedicines();
  await inventoryStore.fetchStats();
}

// 表单规则
const formRules = {
  name: [{ required: true, message: '请输入药品名称', trigger: 'blur' }],
  genericName: [{ required: true, message: '请输入通用名', trigger: 'blur' }],
  category: [{ required: true, message: '请选择分类', trigger: 'change' }],
  specification: [{ required: true, message: '请输入规格', trigger: 'blur' }],
  stock: [{ required: true, message: '请输入初始库存', trigger: 'change' }],
  minStock: [{ required: true, message: '请输入最低库存', trigger: 'change' }],
  unit: [{ required: true, message: '请输入单位', trigger: 'blur' }],
  price: [{ required: true, message: '请输入单价', trigger: 'change' }],
  expiryDate: [{ required: true, message: '请选择有效期', trigger: 'change' }],
  batchNumber: [{ required: true, message: '请输入批号', trigger: 'blur' }],
};

// 新增药品相关
const addModalVisible = ref(false);
const addFormRef = ref<FormInstance>();
const addForm = reactive({
  name: '',
  genericName: '',
  category: 'antibiotic',
  specification: '',
  manufacturer: '',
  location: '',
  stock: 0,
  minStock: 10,
  unit: '',
  price: 0,
  expiryDate: null as dayjs.Dayjs | null,
  batchNumber: '',
  notes: '',
});

function handleAdd() {
  addModalVisible.value = true;
  addForm.name = '';
  addForm.genericName = '';
  addForm.category = 'antibiotic';
  addForm.specification = '';
  addForm.manufacturer = '';
  addForm.location = '';
  addForm.stock = 0;
  addForm.minStock = 10;
  addForm.unit = '';
  addForm.price = 0;
  addForm.expiryDate = null;
  addForm.batchNumber = '';
  addForm.notes = '';
}

async function handleAddConfirm() {
  try {
    await addFormRef.value?.validate();
    await inventoryStore.addMedicine({
      ...addForm,
      expiryDate: addForm.expiryDate?.format('YYYY-MM-DD') || '',
    } as Omit<Medicine, 'id'>);
    message.success('新增药品成功');
    addModalVisible.value = false;
    await handleRefresh();
  } catch (error) {
    // validation error or api error
  }
}

// 编辑药品相关
const editModalVisible = ref(false);
const editFormRef = ref<FormInstance>();
const editForm = reactive<Partial<Medicine>>({});
const editingMedicineId = ref<number>(0);

function handleEdit(record: Medicine) {
  editingMedicineId.value = record.id;
  Object.assign(editForm, record);
  editForm.expiryDate = dayjs(record.expiryDate) as any;
  editModalVisible.value = true;
}

async function handleEditConfirm() {
  try {
    await editFormRef.value?.validate();
    await inventoryStore.updateMedicineData(editingMedicineId.value, {
      ...editForm,
      expiryDate: (editForm.expiryDate as any)?.format('YYYY-MM-DD'),
    });
    message.success('编辑药品成功');
    editModalVisible.value = false;
    await handleRefresh();
  } catch (error) {
    // validation error or api error
  }
}

// 入库相关
const stockInModalVisible = ref(false);
const stockInFormRef = ref<FormInstance>();
const currentMedicine = ref<Medicine | null>(null);
const stockInForm = reactive({
  quantity: 1,
  reason: 'purchase',
  remark: '',
});

const stockInRules = {
  quantity: [{ required: true, message: '请输入入库数量', trigger: 'change' }],
  reason: [{ required: true, message: '请选择入库原因', trigger: 'change' }],
};

function handleStockIn(record: Medicine) {
  currentMedicine.value = record;
  stockInForm.quantity = 1;
  stockInForm.reason = 'purchase';
  stockInForm.remark = '';
  stockInModalVisible.value = true;
}

async function handleStockInConfirm() {
  try {
    await stockInFormRef.value?.validate();
    if (currentMedicine.value) {
      await inventoryStore.stockIn(
        currentMedicine.value.id,
        stockInForm.quantity,
        stockInForm.reason
      );
      message.success('入库成功');
      stockInModalVisible.value = false;
      await handleRefresh();
    }
  } catch (error) {
    // validation error or api error
  }
}

// 出库相关
const stockOutModalVisible = ref(false);
const stockOutFormRef = ref<FormInstance>();
const stockOutForm = reactive({
  quantity: 1,
  reason: 'sale',
  remark: '',
});

const stockOutRules = {
  quantity: [{ required: true, message: '请输入出库数量', trigger: 'change' }],
  reason: [{ required: true, message: '请选择出库原因', trigger: 'change' }],
};

function handleStockOut(record: Medicine) {
  if (record.stock === 0) {
    message.error('当前库存为0，无法出库');
    return;
  }
  currentMedicine.value = record;
  stockOutForm.quantity = 1;
  stockOutForm.reason = 'sale';
  stockOutForm.remark = '';
  stockOutModalVisible.value = true;
}

async function handleStockOutConfirm() {
  try {
    await stockOutFormRef.value?.validate();
    if (currentMedicine.value) {
      await inventoryStore.stockOut(
        currentMedicine.value.id,
        stockOutForm.quantity,
        stockOutForm.reason
      );
      message.success('出库成功');
      stockOutModalVisible.value = false;
      await handleRefresh();
    }
  } catch (error) {
    // validation error or api error
  }
}

// 初始化
onMounted(async () => {
  await inventoryStore.fetchMedicines();
  await inventoryStore.fetchStats();
});
</script>

<style lang="less" scoped>
.medicine-list-page {
  .stats-row {
    margin-bottom: 16px;
  }

  .stat-card {
    :deep(.ant-card-body) {
      padding: 20px;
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

  .medicine-name-cell {
    .medicine-name {
      font-weight: 500;
      font-size: 14px;
    }

    .medicine-generic {
      font-size: 12px;
      color: rgba(0, 0, 0, 0.45);
      margin-top: 2px;
    }
  }

  .stock-cell {
    display: flex;
    flex-direction: column;
    gap: 4px;

    .stock-text {
      font-size: 13px;
    }
  }

  .price-text {
    font-weight: 500;
    color: #cf1322;
  }

  .expired-text {
    color: #ff4d4f;
    font-weight: 500;
  }
}
</style>
