<template>
  <div class="page-container">
    <a-row :gutter="[24, 24]">
      <a-col :span="24">
        <a-card :bordered="false">
          <a-row justify="space-between" align="middle">
            <a-col>
              <h2 class="text-xl font-bold">药品库存管理</h2>
            </a-col>
            <a-col>
              <a-button type="primary" @click="handleAdd">
                <PlusOutlined /> 新增药品
              </a-button>
            </a-col>
          </a-row>
          
          <a-divider />
          
          <!-- Statistics -->
          <a-row :gutter="[16, 16]" class="mb-4">
            <a-col :span="6">
              <a-statistic title="药品总数" :value="store.stats?.totalMedicines || 0" />
            </a-col>
            <a-col :span="6">
              <a-statistic title="库存不足" :value="store.lowStockMedicines.length" :value-style="{ color: '#faad14' }" />
            </a-col>
            <a-col :span="6">
              <a-statistic title="已过期" :value="store.expiredMedicines.length" :value-style="{ color: '#f5222d' }" />
            </a-col>
            <a-col :span="6">
              <a-statistic title="缺货" :value="store.outOfStockMedicines.length" :value-style="{ color: '#ff4d4f' }" />
            </a-col>
          </a-row>
          
          <!-- Filters -->
          <a-form layout="inline" class="mb-4">
            <a-form-item label="搜索">
              <a-input v-model:value="searchQuery" placeholder="药品名称" style="width: 200px" allow-clear />
            </a-form-item>
            <a-form-item label="分类">
              <a-select v-model:value="selectedCategory" style="width: 150px" allow-clear placeholder="全部分类">
                <a-select-option value="antibiotic">抗生素</a-select-option>
                <a-select-option value="anti_inflammatory">消炎药</a-select-option>
                <a-select-option value="vaccine">疫苗</a-select-option>
                <a-select-option value="supplement">营养补充剂</a-select-option>
                <a-select-option value="parasite">驱虫药</a-select-option>
              </a-select>
            </a-form-item>
            <a-form-item label="状态">
              <a-select v-model:value="selectedStatus" style="width: 150px" allow-clear placeholder="全部状态">
                <a-select-option value="normal">正常</a-select-option>
                <a-select-option value="low">库存不足</a-select-option>
                <a-select-option value="out">缺货</a-select-option>
                <a-select-option value="expired">已过期</a-select-option>
              </a-select>
            </a-form-item>
            <a-form-item>
              <a-button type="primary" @click="handleSearch">查询</a-button>
            </a-form-item>
          </a-form>
          
          <!-- Table -->
          <a-table
            :data-source="filteredMedicines"
            :columns="columns"
            :loading="store.loading"
            :pagination="pagination"
            row-key="id"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'status'">
                <a-tag :color="getStatusColor(record.status)">
                  {{ record.statusLabel }}
                </a-tag>
              </template>
              <template v-if="column.key === 'stock'">
                <a-progress
                  :percent="(record.stock / record.minStock) * 100"
                  :show-info="false"
                  :stroke-color="getStockColor(record)"
                  size="small"
                />
                <div class="text-sm text-gray-500 mt-1">
                  {{ record.stock }} {{ record.unit }}
                </div>
              </template>
              <template v-if="column.key === 'action'">
                <a-space>
                  <a-button type="link" @click="handleStockIn(record)">入库</a-button>
                  <a-button type="link" @click="handleStockOut(record)">出库</a-button>
                  <a-button type="link" @click="handleEdit(record)">编辑</a-button>
                </a-space>
              </template>
            </template>
          </a-table>
        </a-card>
      </a-col>
    </a-row>
    
    <!-- Add/Edit Modal -->
    <a-modal
      v-model:visible="modalVisible"
      :title="editingMedicine ? '编辑药品' : '新增药品'"
      @ok="handleSaveMedicine"
      :confirm-loading="store.saving"
      width="600px"
    >
      <a-form layout="vertical" :model="medicineForm">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="药品名称" required>
              <a-input v-model:value="medicineForm.name" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="通用名">
              <a-input v-model:value="medicineForm.genericName" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="分类" required>
              <a-select v-model:value="medicineForm.category">
                <a-select-option value="antibiotic">抗生素</a-select-option>
                <a-select-option value="anti_inflammatory">消炎药</a-select-option>
                <a-select-option value="vaccine">疫苗</a-select-option>
                <a-select-option value="supplement">营养补充剂</a-select-option>
                <a-select-option value="parasite">驱虫药</a-select-option>
                <a-select-option value="other">其他</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="规格">
              <a-input v-model:value="medicineForm.specification" placeholder="如: 10片/盒" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="生产厂家">
              <a-input v-model:value="medicineForm.manufacturer" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="存放位置">
              <a-input v-model:value="medicineForm.location" placeholder="如: A-01-02" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="8">
            <a-form-item label="当前库存" required>
              <a-input-number v-model:value="medicineForm.stock" :min="0" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="最低库存" required>
              <a-input-number v-model:value="medicineForm.minStock" :min="0" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="单位" required>
              <a-input v-model:value="medicineForm.unit" placeholder="如: 盒" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="单价">
              <a-input-number
                v-model:value="medicineForm.price"
                :min="0"
                :precision="2"
                style="width: 100%"
                prefix="¥"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="有效期">
              <a-date-picker v-model:value="medicineForm.expiryDate" style="width: 100%" />
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-modal>
    
    <!-- Stock In Modal -->
    <a-modal
      v-model:visible="stockInVisible"
      title="药品入库"
      @ok="handleConfirmStockIn"
      :confirm-loading="store.saving"
    >
      <p>药品: <strong>{{ selectedMedicine?.name }}</strong></p>
      <p>当前库存: {{ selectedMedicine?.stock }} {{ selectedMedicine?.unit }}</p>
      <a-form layout="vertical">
        <a-form-item label="入库数量" required>
          <a-input-number v-model:value="stockInForm.quantity" :min="1" style="width: 100%" />
        </a-form-item>
        <a-form-item label="入库原因">
          <a-textarea v-model:value="stockInForm.reason" placeholder="采购/退货/其他" />
        </a-form-item>
      </a-form>
    </a-modal>
    
    <!-- Stock Out Modal -->
    <a-modal
      v-model:visible="stockOutVisible"
      title="药品出库"
      @ok="handleConfirmStockOut"
      :confirm-loading="store.saving"
    >
      <p>药品: <strong>{{ selectedMedicine?.name }}</strong></p>
      <p>当前库存: {{ selectedMedicine?.stock }} {{ selectedMedicine?.unit }}</p>
      <a-form layout="vertical">
        <a-form-item label="出库数量" required>
          <a-input-number
            v-model:value="stockOutForm.quantity"
            :min="1"
            :max="selectedMedicine?.stock"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="出库原因">
          <a-textarea v-model:value="stockOutForm.reason" placeholder="使用/报损/其他" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { message } from 'ant-design-vue';
import { PlusOutlined } from '@ant-design/icons-vue';
import { useInventoryStore } from '@/store/inventory';
import type { Medicine } from '@/types/inventory';

const store = useInventoryStore();

const columns = [
  { title: '药品名称', dataIndex: 'name', key: 'name', sorter: true },
  { title: '分类', dataIndex: 'categoryLabel', key: 'category' },
  { title: '规格', dataIndex: 'specification', key: 'specification' },
  { title: '库存', key: 'stock', width: 150 },
  { title: '单价', dataIndex: 'price', key: 'price', render: (val: number) => `¥${val.toFixed(2)}` },
  { title: '有效期', dataIndex: 'expiryDate', key: 'expiryDate' },
  { title: '状态', key: 'status', width: 100 },
  { title: '操作', key: 'action', width: 200 },
];

const searchQuery = ref('');
const selectedCategory = ref<string | undefined>(undefined);
const selectedStatus = ref<string | undefined>(undefined);

const filteredMedicines = computed(() => {
  let result = store.medicines;
  if (searchQuery.value) {
    result = result.filter(m => m.name.includes(searchQuery.value));
  }
  if (selectedCategory.value) {
    result = result.filter(m => m.category === selectedCategory.value);
  }
  if (selectedStatus.value) {
    result = result.filter(m => m.status === selectedStatus.value);
  }
  return result;
});

const pagination = {
  pageSize: 10,
  showSizeChanger: true,
  showTotal: (total: number) => `共 ${total} 条`,
};

const modalVisible = ref(false);
const editingMedicine = ref<Medicine | null>(null);
const medicineForm = ref<Partial<Medicine>>({});

const stockInVisible = ref(false);
const stockOutVisible = ref(false);
const selectedMedicine = ref<Medicine | null>(null);
const stockInForm = ref({ quantity: 1, reason: '' });
const stockOutForm = ref({ quantity: 1, reason: '' });

onMounted(() => {
  store.fetchMedicines();
  store.fetchStats();
  store.fetchAlerts();
});

function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    normal: 'success',
    low: 'warning',
    out: 'error',
    expired: 'default',
  };
  return colors[status] || 'default';
}

function getStockColor(medicine: Medicine) {
  if (medicine.stock === 0) return '#ff4d4f';
  if (medicine.stock < medicine.minStock) return '#faad14';
  return '#52c41a';
}

function handleSearch() {
  store.fetchMedicines({
    search: searchQuery.value,
    category: selectedCategory.value,
    status: selectedStatus.value,
  });
}

function handleAdd() {
  editingMedicine.value = null;
  medicineForm.value = {};
  modalVisible.value = true;
}

function handleEdit(medicine: Medicine) {
  editingMedicine.value = medicine;
  medicineForm.value = { ...medicine };
  modalVisible.value = true;
}

async function handleSaveMedicine() {
  if (!medicineForm.value.name) {
    message.error('请输入药品名称');
    return;
  }
  
  if (editingMedicine.value) {
    await store.updateMedicineData(editingMedicine.value.id, medicineForm.value);
  } else {
    await store.addMedicine(medicineForm.value);
  }
  
  modalVisible.value = false;
  message.success(editingMedicine.value ? '药品已更新' : '药品已添加');
}

function handleStockIn(medicine: Medicine) {
  selectedMedicine.value = medicine;
  stockInForm.value = { quantity: 1, reason: '' };
  stockInVisible.value = true;
}

function handleStockOut(medicine: Medicine) {
  selectedMedicine.value = medicine;
  stockOutForm.value = { quantity: 1, reason: '' };
  stockOutVisible.value = true;
}

async function handleConfirmStockIn() {
  if (!selectedMedicine.value || stockInForm.value.quantity <= 0) {
    message.error('请输入有效的入库数量');
    return;
  }
  
  await store.stockIn(
    selectedMedicine.value.id,
    stockInForm.value.quantity,
    stockInForm.value.reason
  );
  
  stockInVisible.value = false;
  message.success('入库成功');
}

async function handleConfirmStockOut() {
  if (!selectedMedicine.value || stockOutForm.value.quantity <= 0) {
    message.error('请输入有效的出库数量');
    return;
  }
  
  if (stockOutForm.value.quantity > selectedMedicine.value.stock) {
    message.error('出库数量不能大于当前库存');
    return;
  }
  
  await store.stockOut(
    selectedMedicine.value.id,
    stockOutForm.value.quantity,
    stockOutForm.value.reason
  );
  
  stockOutVisible.value = false;
  message.success('出库成功');
}
</script>

<style scoped lang="less">
.page-container {
  padding: 24px;
}
.text-xl {
  font-size: 20px;
}
.font-bold {
  font-weight: bold;
}
.mb-4 {
  margin-bottom: 16px;
}
.mt-1 {
  margin-top: 4px;
}
.text-sm {
  font-size: 12px;
}
.text-gray-500 {
  color: #6b7280;
}
</style>
