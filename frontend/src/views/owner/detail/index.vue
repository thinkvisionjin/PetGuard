<template>
  <div class="owner-detail-page">
    <!-- 页面头部 -->
    <a-page-header
      :title="isEdit ? '编辑主人' : '主人详情'"
      :sub-title="`ID: ${ownerId}`"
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
      <a-row :gutter="[16, 16]">
        <!-- 左侧：基本信息 -->
        <a-col :lg="16" :md="24">
          <a-card title="基本信息" class="info-card">
            <a-form
              :model="ownerForm"
              :label-col="{ span: 4 }"
              :wrapper-col="{ span: 20 }"
              :disabled="!isEdit"
            >
              <a-row :gutter="16">
                <a-col :span="12">
                  <a-form-item label="姓名" required>
                    <a-input v-model:value="ownerForm.name" placeholder="请输入姓名" />
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item label="联系电话" required>
                    <a-input v-model:value="ownerForm.phone" placeholder="请输入联系电话" />
                  </a-form-item>
                </a-col>
              </a-row>
              
              <a-row :gutter="16">
                <a-col :span="12">
                  <a-form-item label="邮箱">
                    <a-input v-model:value="ownerForm.email" placeholder="请输入邮箱" />
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item label="信用等级">
                    <a-rate v-model:value="ownerForm.creditLevel" :count="10" />
                    <span class="credit-text">{{ ownerForm.creditLevel }}分</span>
                  </a-form-item>
                </a-col>
              </a-row>
              
              <a-row :gutter="16">
                <a-col :span="24">
                  <a-form-item label="地址" :label-col="{ span: 2 }" :wrapper-col="{ span: 22 }">
                    <a-textarea 
                      v-model:value="ownerForm.address" 
                      :rows="3"
                      placeholder="请输入地址"
                    />
                  </a-form-item>
                </a-col>
              </a-row>
            </a-form>
          </a-card>
          
          <!-- 宠物列表 -->
          <a-card title="宠物列表" class="pet-list-card" style="margin-top: 16px;">
            <template #extra>
              <a-button type="primary" size="small" @click="handleAddPet">
                <PlusOutlined />添加宠物
              </a-button>
            </template>
            
            <a-list :data-source="ownerForm.pets" :grid="{ gutter: 16, column: 3 }">
              <template #renderItem="{ item }">
                <a-list-item>
                  <a-card hoverable class="pet-card" @click="viewPetDetail(item)">
                    <div class="pet-card-content">
                      <a-avatar 
                        :size="64" 
                        :style="{ backgroundColor: getAvatarColor(item.species), marginBottom: '12px' }"
                      >
                        {{ item.name?.charAt(0) }}
                      </a-avatar>
                      <div class="pet-name">{{ item.name }}</div>
                      <div class="pet-info">
                        {{ getSpeciesText(item.species) }} · {{ item.breed }}
                      </div>
                      <div class="pet-gender">
                        <a-tag :color="item.gender === 'M' ? 'blue' : 'pink'" size="small">
                          {{ item.gender === 'M' ? '公 ♂' : '母 ♀' }}
                        </a-tag>
                      </div>
                    </div>
                  </a-card>
                </a-list-item>
              </template>
            </a-list>
          </a-card>
        </a-col>
        
        <!-- 右侧：概览信息 -->
        <a-col :lg="8" :md="24">
          <!-- 头像卡片 -->
          <a-card class="avatar-card">
            <div class="avatar-wrapper">
              <a-avatar 
                :size="120" 
                :style="{ backgroundColor: '#1890ff', fontSize: '48px' }"
              >
                {{ ownerForm.name?.charAt(0) || '?' }}
              </a-avatar>
              <h3 class="owner-name">{{ ownerForm.name }}</h3>
              <p class="owner-phone">{{ ownerForm.phone }}</p>
              <a-tag :color="getCreditColor(ownerForm.creditLevel)">
                信用等级: {{ ownerForm.creditLevel }}分
              </a-tag>
            </div>
          </a-card>
          
          <!-- 统计信息 -->
          <a-card title="统计信息" class="stats-card" style="margin-top: 16px;">
            <a-descriptions :column="1">
              <a-descriptions-item label="宠物数量">
                {{ ownerForm.pets?.length || 0 }} 只
              </a-descriptions-item>
              <a-descriptions-item label="最近就诊">
                {{ ownerForm.lastVisit || '-' }}
              </a-descriptions-item>
              <a-descriptions-item label="注册时间">
                {{ ownerForm.createdAt ? dayjs(ownerForm.createdAt).format('YYYY-MM-DD') : '-' }}
              </a-descriptions-item>
            </a-descriptions>
          </a-card>
          
          <!-- 快捷操作 -->
          <a-card title="快捷操作" class="action-card" style="margin-top: 16px;">
            <a-space direction="vertical" style="width: 100%">
              <a-button block type="primary" @click="goToAppointment">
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
  PlusOutlined,
  CalendarOutlined,
  MedicineBoxOutlined,
} from '@ant-design/icons-vue';
import { message } from 'ant-design-vue';
import dayjs from 'dayjs';
import { get } from '@/api';

const route = useRoute();
const router = useRouter();

// 从路由获取参数
const ownerId = computed(() => route.params.id as string);
const isEdit = computed(() => route.query.mode === 'edit' || ownerId.value === '0');

// 状态
const loading = ref(false);
const saving = ref(false);

// 主人表单数据
const ownerForm = reactive({
  id: '',
  name: '',
  phone: '',
  email: '',
  address: '',
  creditLevel: 5,
  lastVisit: '',
  createdAt: '',
  pets: [] as any[],
});

// 加载数据
async function loadOwnerData() {
  if (ownerId.value === '0') {
    return;
  }
  
  loading.value = true;
  try {
    const data: any = await get(`/owners/${ownerId.value}`);
    if (data) {
      Object.assign(ownerForm, data);
    }
  } catch (error) {
    message.error('加载主人数据失败');
  } finally {
    loading.value = false;
  }
}

// 保存
async function handleSave() {
  if (!ownerForm.name || !ownerForm.phone) {
    message.error('请填写必填项');
    return;
  }
  
  saving.value = true;
  try {
    await new Promise(resolve => setTimeout(resolve, 1000));
    message.success('保存成功');
    router.push('/owner/list');
  } catch (error) {
    message.error('保存失败');
  } finally {
    saving.value = false;
  }
}

// 编辑
function handleEdit() {
  router.push({
    path: `/owner/detail/${ownerId.value}`,
    query: { mode: 'edit' }
  });
}

// 返回
function goBack() {
  router.back();
}

// 添加宠物
function handleAddPet() {
  router.push(`/pet/detail/0?ownerId=${ownerId.value}`);
}

// 查看宠物详情
function viewPetDetail(pet: any) {
  router.push(`/pet/detail/${pet.id}`);
}

// 预约挂号
function goToAppointment() {
  router.push(`/appointment/list?ownerId=${ownerId.value}`);
}

// 新建病历
function goToMedicalCreate() {
  router.push(`/medical/create?ownerId=${ownerId.value}`);
}

// 获取信用等级颜色
function getCreditColor(level: number) {
  if (level >= 8) return 'success';
  if (level >= 5) return 'processing';
  if (level >= 3) return 'warning';
  return 'error';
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
  loadOwnerData();
});
</script>

<style lang="less" scoped>
.owner-detail-page {
  .info-card {
    :deep(.ant-card-head) {
      font-weight: 600;
    }
    
    .credit-text {
      margin-left: 8px;
      color: rgba(0, 0, 0, 0.45);
    }
  }
  
  .pet-list-card {
    :deep(.ant-card-head) {
      font-weight: 600;
    }
    
    .pet-card {
      cursor: pointer;
      
      :deep(.ant-card-body) {
        padding: 16px;
        text-align: center;
      }
      
      .pet-card-content {
        .pet-name {
          font-weight: 500;
          font-size: 16px;
          margin-bottom: 4px;
        }
        
        .pet-info {
          font-size: 12px;
          color: rgba(0, 0, 0, 0.45);
          margin-bottom: 8px;
        }
      }
    }
  }
  
  .avatar-card {
    :deep(.ant-card-body) {
      text-align: center;
      padding: 32px;
    }
    
    .avatar-wrapper {
      .owner-name {
        margin-top: 16px;
        margin-bottom: 8px;
        font-size: 20px;
        font-weight: 600;
      }
      
      .owner-phone {
        color: rgba(0, 0, 0, 0.45);
        margin-bottom: 12px;
      }
    }
  }
  
  .action-card {
    :deep(.ant-card-body) {
      padding: 16px;
    }
  }
}
</style>
