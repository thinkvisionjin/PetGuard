<template>
  <div class="pet-detail-page">
    <!-- 页面头部 -->
    <a-page-header
      :title="isEdit ? '编辑宠物' : '宠物详情'"
      :sub-title="`ID: ${petId}`"
      @back="goBack"
    >
      <template #extra>
        <a-space>
          <a-button v-if="!isEdit" type="primary" @click="handleEdit">
            <EditOutlined />编辑
          </a-button>
          <a-button v-else type="primary" @click="handleSave" :loading="saving">
            <SaveOutlined />保存
          </a-button>
          <a-button @click="goBack">返回</a-button>
        </a-space>
      </template>
    </a-page-header>
    
    <!-- 加载状态 -->
    <a-skeleton :loading="loading" active>
      <!-- 基本信息卡片 -->
      <a-row :gutter="[16, 16]">
        <a-col :lg="16" :md="24">
          <a-card title="基本信息" class="info-card">
            <a-form
              :model="petForm"
              :label-col="{ span: 4 }"
              :wrapper-col="{ span: 20 }"
              :disabled="!isEdit"
            >
              <a-row :gutter="16">
                <a-col :span="12">
                  <a-form-item label="宠物名称" required>
                    <a-input v-model:value="petForm.name" placeholder="请输入宠物名称" />
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item label="芯片号">
                    <a-input v-model:value="petForm.microchipId" placeholder="请输入芯片号" />
                  </a-form-item>
                </a-col>
              </a-row>
              
              <a-row :gutter="16">
                <a-col :span="12">
                  <a-form-item label="物种" required>
                    <a-select v-model:value="petForm.species" placeholder="请选择物种">
                      <a-select-option value="dog">犬</a-select-option>
                      <a-select-option value="cat">猫</a-select-option>
                      <a-select-option value="other">其他</a-select-option>
                    </a-select>
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item label="品种" required>
                    <a-input v-model:value="petForm.breed" placeholder="请输入品种" />
                  </a-form-item>
                </a-col>
              </a-row>
              
              <a-row :gutter="16">
                <a-col :span="12">
                  <a-form-item label="性别" required>
                    <a-radio-group v-model:value="petForm.gender">
                      <a-radio value="M">公 ♂</a-radio>
                      <a-radio value="F">母 ♀</a-radio>
                    </a-radio-group>
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item label="毛色">
                    <a-input v-model:value="petForm.color" placeholder="请输入毛色" />
                  </a-form-item>
                </a-col>
              </a-row>
              
              <a-row :gutter="16">
                <a-col :span="12">
                  <a-form-item label="出生日期">
                    <a-date-picker 
                      v-model:value="petForm.birthDate" 
                      style="width: 100%"
                      placeholder="选择出生日期"
                    />
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item label="体重(kg)">
                    <a-input-number 
                      v-model:value="petForm.weight" 
                      style="width: 100%"
                      :min="0"
                      :precision="1"
                      placeholder="请输入体重"
                    />
                  </a-form-item>
                </a-col>
              </a-row>
            </a-form>
          </a-card>
          
          <!-- 主人信息 -->
          <a-card title="主人信息" class="info-card" style="margin-top: 16px;">
            <a-form
              :model="petForm"
              :label-col="{ span: 4 }"
              :wrapper-col="{ span: 20 }"
              :disabled="!isEdit"
            >
              <a-row :gutter="16">
                <a-col :span="12">
                  <a-form-item label="主人姓名" required>
                    <a-input v-model:value="petForm.owner.name" placeholder="请输入主人姓名" />
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item label="联系电话" required>
                    <a-input v-model:value="petForm.owner.phone" placeholder="请输入联系电话" />
                  </a-form-item>
                </a-col>
              </a-row>
              
              <a-row :gutter="16">
                <a-col :span="24">
                  <a-form-item label="地址" :label-col="{ span: 2 }" :wrapper-col="{ span: 22 }">
                    <a-textarea 
                      v-model:value="petForm.owner.address" 
                      :rows="2"
                      placeholder="请输入地址"
                    />
                  </a-form-item>
                </a-col>
              </a-row>
            </a-form>
          </a-card>
        </a-col>
        
        <!-- 右侧信息 -->
        <a-col :lg="8" :md="24">
          <!-- 宠物头像 -->
          <a-card class="avatar-card">
            <div class="avatar-wrapper">
              <a-avatar 
                :size="120" 
                :style="{ backgroundColor: getAvatarColor(petForm.species), fontSize: '48px' }"
              >
                {{ petForm.name?.charAt(0) || '?' }}
              </a-avatar>
              <h3 class="pet-name">{{ petForm.name }}</h3>
              <p class="pet-breed">{{ getSpeciesText(petForm.species) }} · {{ petForm.breed }}</p>
            </div>
          </a-card>
          
          <!-- 健康档案概览 -->
          <a-card title="健康档案概览" class="health-card" style="margin-top: 16px;">
            <a-descriptions :column="1" size="small">
              <a-descriptions-item label="疫苗状态">
                <a-tag color="success">已接种</a-tag>
              </a-descriptions-item>
              <a-descriptions-item label="最近体检">
                {{ petForm.ehrData?.lastCheckup || '-' }}
              </a-descriptions-item>
              <a-descriptions-item label="过敏信息">
                <span v-if="petForm.ehrData?.allergies?.length">
                  <a-tag v-for="(allergy, index) in petForm.ehrData.allergies" :key="index" color="warning">
                    {{ allergy }}
                  </a-tag>
                </span>
                <span v-else class="text-muted">无</span>
              </a-descriptions-item>
              <a-descriptions-item label="特殊备注">
                {{ petForm.ehrData?.notes || '无' }}
              </a-descriptions-item>
            </a-descriptions>
            
            <a-divider />
            
            <a-button type="primary" block @click="goToMedicalRecords">
              <FileTextOutlined />查看完整病历
            </a-button>
          </a-card>
          
          <!-- 快捷操作 -->
          <a-card title="快捷操作" class="action-card" style="margin-top: 16px;">
            <a-space direction="vertical" style="width: 100%">
              <a-button block @click="goToAppointment">
                <CalendarOutlined />预约挂号
              </a-button>
              <a-button block @click="goToMedicalCreate">
                <MedicineBoxOutlined />新建病历
              </a-button>
            </a-space>
          </a-card>
        </a-col>
      </a-row>
    </a-skeleton>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  EditOutlined,
  SaveOutlined,
  FileTextOutlined,
  CalendarOutlined,
  MedicineBoxOutlined,
} from '@ant-design/icons-vue';
import { message } from 'ant-design-vue';
import dayjs from 'dayjs';
import { get } from '@/api';

const route = useRoute();
const router = useRouter();

// 从路由获取参数
const petId = computed(() => route.params.id as string);
const isEdit = computed(() => route.query.mode === 'edit' || petId.value === '0');

// 状态
const loading = ref(false);
const saving = ref(false);

// 宠物表单数据
const petForm = reactive({
  id: '',
  name: '',
  species: 'dog',
  breed: '',
  gender: 'M',
  birthDate: null,
  weight: 0,
  color: '',
  microchipId: '',
  owner: {
    name: '',
    phone: '',
    address: '',
  },
  ehrData: {
    vaccines: [],
    allergies: [],
    lastCheckup: '',
    notes: '',
  },
});

// 加载宠物数据
async function loadPetData() {
  if (petId.value === '0') {
    // 新增模式
    return;
  }
  
  loading.value = true;
  try {
    const data: any = await get(`/pets/${petId.value}`);
    if (data) {
      Object.assign(petForm, data);
      // 转换日期
      if (petForm.birthDate) {
        petForm.birthDate = dayjs(petForm.birthDate) as any;
      }
    }
  } catch (error) {
    message.error('加载宠物数据失败');
  } finally {
    loading.value = false;
  }
}

// 保存
async function handleSave() {
  if (!petForm.name || !petForm.species || !petForm.breed) {
    message.error('请填写必填项');
    return;
  }
  
  saving.value = true;
  try {
    // 模拟保存
    await new Promise(resolve => setTimeout(resolve, 1000));
    message.success('保存成功');
    router.push('/pet/list');
  } catch (error) {
    message.error('保存失败');
  } finally {
    saving.value = false;
  }
}

// 编辑
function handleEdit() {
  router.push({
    path: `/pet/detail/${petId.value}`,
    query: { mode: 'edit' }
  });
}

// 返回
function goBack() {
  router.back();
}

// 查看病历
function goToMedicalRecords() {
  router.push(`/medical/record?petId=${petId.value}`);
}

// 预约挂号
function goToAppointment() {
  router.push(`/appointment/list?petId=${petId.value}`);
}

// 新建病历
function goToMedicalCreate() {
  router.push(`/medical/create?petId=${petId.value}`);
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
  loadPetData();
});
</script>

<style lang="less" scoped>
.pet-detail-page {
  .info-card {
    :deep(.ant-card-head) {
      font-weight: 600;
    }
  }
  
  .avatar-card {
    :deep(.ant-card-body) {
      text-align: center;
      padding: 32px;
    }
    
    .avatar-wrapper {
      .pet-name {
        margin-top: 16px;
        margin-bottom: 8px;
        font-size: 20px;
        font-weight: 600;
      }
      
      .pet-breed {
        color: rgba(0, 0, 0, 0.45);
        margin: 0;
      }
    }
  }
  
  .health-card {
    .text-muted {
      color: rgba(0, 0, 0, 0.45);
    }
  }
  
  .action-card {
    :deep(.ant-card-body) {
      padding: 16px;
    }
  }
}
</style>
