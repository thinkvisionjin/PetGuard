<template>
  <div class="ai-pre-diagnosis-page">
    <!-- 页面头部 -->
    <a-page-header
      title="AI预问诊"
      sub-title="智能分析症状，提供初步诊断建议"
    >
      <template #extra>
        <a-select
          v-model:value="selectedProvider"
          style="width: 150px"
          placeholder="选择AI模型"
        >
          <a-select-option value="deepseek">DeepSeek</a-select-option>
          <a-select-option value="openai">OpenAI</a-select-option>
          <a-select-option value="kimi">Kimi</a-select-option>
          <a-select-option value="minimax">MiniMax</a-select-option>
        </a-select>
      </template>
    </a-page-header>
    
    <a-row :gutter="[24, 24]">
      <!-- 左侧：输入区域 -->
      <a-col :lg="10" :md="24">
        <a-card title="症状描述" class="input-card">
          <!-- 宠物信息 -->
          <a-form :model="formData" layout="vertical">
            <a-row :gutter="16">
              <a-col :span="12">
                <a-form-item label="物种">
                  <a-select v-model:value="formData.species" placeholder="请选择">
                    <a-select-option value="dog">犬</a-select-option>
                    <a-select-option value="cat">猫</a-select-option>
                    <a-select-option value="other">其他</a-select-option>
                  </a-select>
                </a-form-item>
              </a-col>
              <a-col :span="12">
                <a-form-item label="品种">
                  <a-input v-model:value="formData.breed" placeholder="请输入品种" />
                </a-form-item>
              </a-col>
            </a-row>
            
            <a-form-item label="年龄">
              <a-input v-model:value="formData.age" placeholder="例如：3岁" />
            </a-form-item>
            
            <a-form-item label="症状描述" required>
              <a-textarea
                v-model:value="formData.symptoms"
                :rows="6"
                placeholder="请详细描述宠物的症状，例如：食欲下降、呕吐、精神萎靡等..."
              />
            </a-form-item>
            
            <a-form-item>
              <a-button
                type="primary"
                size="large"
                block
                :loading="analyzing"
                @click="handleAnalyze"
              >
                <RobotOutlined />
                {{ analyzing ? 'AI分析中...' : '开始AI预问诊' }}
              </a-button>
            </a-form-item>
          </a-form>
          
          <!-- 快捷症状 -->
          <div class="quick-symptoms">
            <div class="label">快捷症状：</div>
            <a-space wrap>
              <a-tag
                v-for="symptom in quickSymptoms"
                :key="symptom"
                class="symptom-tag"
                @click="addSymptom(symptom)"
              >
                {{ symptom }}
              </a-tag>
            </a-space>
          </div>
        </a-card>
        
        <!-- 使用说明 -->
        <a-card class="tips-card" style="margin-top: 16px;">
          <a-alert
            message="使用说明"
            description="AI预问诊仅供参考，不能替代专业兽医诊断。如宠物症状严重，请立即就诊。"
            type="warning"
            show-icon
          />
        </a-card>
      </a-col>
      
      <!-- 右侧：分析结果 -->
      <a-col :lg="14" :md="24">
        <!-- 分析中状态 -->
        <a-card v-if="analyzing" class="result-card">
          <div class="analyzing-status">
            <a-spin size="large" />
            <p class="analyzing-text">AI正在分析症状...</p>
            <a-progress :percent="analysisProgress" :show-info="false" />
          </div>
        </a-card>
        
        <!-- 分析结果 -->
        <template v-else-if="analysisResult">
          <!-- 紧急程度警告 -->
          <a-alert
            v-if="analysisResult.emergency_level >= 8"
            message="紧急情况"
            description="AI判断为高风险，建议立即前往急诊科就诊！"
            type="error"
            show-icon
            style="margin-bottom: 16px;"
          />
          <a-alert
            v-else-if="analysisResult.emergency_level >= 5"
            message="中度风险"
            description="AI判断为中度风险，建议尽快就诊。"
            type="warning"
            show-icon
            style="margin-bottom: 16px;"
          />
          
          <a-card title="AI分析结果" class="result-card">
            <!-- 推荐科室 -->
            <div class="result-section">
              <div class="section-title">
                <MedicineBoxOutlined /> 推荐科室
              </div>
              <div class="department-tags">
                <a-tag color="blue" size="large">
                  {{ analysisResult.recommended_department }}
                </a-tag>
              </div>
            </div>
            
            <a-divider />
            
            <!-- 可能的疾病 -->
            <div class="result-section">
              <div class="section-title">
                <FileTextOutlined /> 可能的疾病
              </div>
              <a-list :data-source="analysisResult.possible_conditions">
                <template #renderItem="{ item, index }">
                  <a-list-item>
                    <a-list-item-meta>
                      <template #title>
                        <div class="condition-title">
                          <span class="condition-name">{{ index + 1 }}. {{ item.name }}</span>
                          <a-tag :color="getUrgencyColor(item.urgency)">
                            {{ getUrgencyText(item.urgency) }}
                          </a-tag>
                        </div>
                      </template>
                      <template #description>
                        <div class="condition-desc">
                          <a-progress
                            :percent="Math.round(item.probability * 100)"
                            :stroke-color="getProbabilityColor(item.probability)"
                            size="small"
                            style="width: 150px;"
                          />
                          <span class="probability-text">{{ Math.round(item.probability * 100) }}% 概率</span>
                        </div>
                        <p class="condition-detail">{{ item.description }}</p>
                      </template>
                    </a-list-item-meta>
                  </a-list-item>
                </template>
              </a-list>
            </div>
            
            <a-divider />
            
            <!-- 建议检查 -->
            <div class="result-section">
              <div class="section-title">
                <ExperimentOutlined /> 建议检查
              </div>
              <a-space wrap>
                <a-tag
                  v-for="exam in analysisResult.suggested_exams"
                  :key="exam"
                  color="processing"
                >
                  {{ exam }}
                </a-tag>
              </a-space>
            </div>
            
            <a-divider />
            
            <!-- 追问问题 -->
            <div class="result-section">
              <div class="section-title">
                <QuestionCircleOutlined /> 需要进一步了解
              </div>
              <a-list :data-source="analysisResult.follow_up_questions" size="small">
                <template #renderItem="{ item, index }">
                  <a-list-item>
                    {{ index + 1 }}. {{ item }}
                  </a-list-item>
                </template>
              </a-list>
            </div>
            
            <a-divider />
            
            <!-- AI备注 -->
            <div class="result-section">
              <div class="section-title">
                <InfoCircleOutlined /> AI备注
              </div>
              <p class="notes">{{ analysisResult.notes }}</p>
            </div>
            
            <!-- 操作按钮 -->
            <div class="result-actions">
              <a-space>
                <a-button type="primary" @click="goToAppointment">
                  <CalendarOutlined /> 预约挂号
                </a-button>
                <a-button @click="handleReset">
                  <ReloadOutlined /> 重新分析
                </a-button>
                <a-button @click="exportResult">
                  <DownloadOutlined /> 导出报告
                </a-button>
              </a-space>
            </div>
          </a-card>
        </template>
        
        <!-- 空状态 -->
        <a-card v-else class="empty-card">
          <a-empty description="请输入症状描述，开始AI预问诊">
            <template #image>
              <RobotOutlined style="font-size: 64px; color: #1890ff;" />
            </template>
          </a-empty>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import {
  RobotOutlined,
  MedicineBoxOutlined,
  FileTextOutlined,
  ExperimentOutlined,
  QuestionCircleOutlined,
  InfoCircleOutlined,
  CalendarOutlined,
  ReloadOutlined,
  DownloadOutlined,
} from '@ant-design/icons-vue';
import { message } from 'ant-design-vue';
import { post } from '@/api';

const router = useRouter();

// AI提供商
const selectedProvider = ref('deepseek');

// 表单数据
const formData = reactive({
  species: 'dog',
  breed: '',
  age: '',
  symptoms: '',
});

// 快捷症状
const quickSymptoms = [
  '食欲下降', '呕吐', '腹泻', '精神萎靡', '发热',
  '咳嗽', '流鼻涕', '抓挠皮肤', '跛行', '呼吸困难'
];

// 状态
const analyzing = ref(false);
const analysisProgress = ref(0);
const analysisResult = ref<any>(null);

// 添加症状
function addSymptom(symptom: string) {
  if (formData.symptoms) {
    formData.symptoms += '，' + symptom;
  } else {
    formData.symptoms = symptom;
  }
}

// 分析症状
async function handleAnalyze() {
  if (!formData.symptoms.trim()) {
    message.error('请输入症状描述');
    return;
  }
  
  analyzing.value = true;
  analysisProgress.value = 0;
  
  // 模拟进度
  const progressTimer = setInterval(() => {
    if (analysisProgress.value < 90) {
      analysisProgress.value += 10;
    }
  }, 300);
  
  try {
    const res: any = await post('/ai/pre-diagnosis', {
      species: formData.species,
      breed: formData.breed,
      age: formData.age,
      symptoms: formData.symptoms,
    }, {
      params: { provider: selectedProvider.value }
    });
    
    clearInterval(progressTimer);
    analysisProgress.value = 100;
    
    setTimeout(() => {
      analysisResult.value = res;
      analyzing.value = false;
    }, 500);
  } catch (error) {
    clearInterval(progressTimer);
    message.error('AI分析失败，请稍后重试');
    analyzing.value = false;
  }
}

// 重置
function handleReset() {
  formData.symptoms = '';
  analysisResult.value = null;
}

// 预约挂号
function goToAppointment() {
  router.push('/appointment/list');
}

// 导出结果
function exportResult() {
  message.info('导出功能开发中');
}

// 获取紧急程度颜色
function getUrgencyColor(urgency: string) {
  const colors: Record<string, string> = {
    high: 'red',
    medium: 'orange',
    low: 'green',
  };
  return colors[urgency] || 'default';
}

// 获取紧急程度文本
function getUrgencyText(urgency: string) {
  const texts: Record<string, string> = {
    high: '高',
    medium: '中',
    low: '低',
  };
  return texts[urgency] || urgency;
}

// 获取概率颜色
function getProbabilityColor(probability: number) {
  if (probability > 0.7) return '#52c41a';
  if (probability > 0.4) return '#faad14';
  return '#ff4d4f';
}
</script>

<style lang="less" scoped>
.ai-pre-diagnosis-page {
  .input-card {
    :deep(.ant-card-head) {
      font-weight: 600;
    }
    
    .quick-symptoms {
      margin-top: 16px;
      padding-top: 16px;
      border-top: 1px dashed #d9d9d9;
      
      .label {
        font-size: 12px;
        color: rgba(0, 0, 0, 0.45);
        margin-bottom: 8px;
      }
      
      .symptom-tag {
        cursor: pointer;
        
        &:hover {
          color: #1890ff;
          border-color: #1890ff;
        }
      }
    }
  }
  
  .result-card {
    :deep(.ant-card-head) {
      font-weight: 600;
    }
    
    .analyzing-status {
      text-align: center;
      padding: 40px;
      
      .analyzing-text {
        margin-top: 16px;
        color: rgba(0, 0, 0, 0.45);
      }
    }
    
    .result-section {
      .section-title {
        font-size: 16px;
        font-weight: 600;
        margin-bottom: 12px;
        display: flex;
        align-items: center;
        gap: 8px;
        
        :deep(.anticon) {
          color: #1890ff;
        }
      }
      
      .department-tags {
        margin-top: 8px;
      }
      
      .condition-title {
        display: flex;
        align-items: center;
        gap: 12px;
        
        .condition-name {
          font-weight: 500;
        }
      }
      
      .condition-desc {
        display: flex;
        align-items: center;
        gap: 12px;
        margin: 8px 0;
        
        .probability-text {
          font-size: 12px;
          color: rgba(0, 0, 0, 0.45);
        }
      }
      
      .condition-detail {
        color: rgba(0, 0, 0, 0.65);
        margin: 0;
      }
      
      .notes {
        color: rgba(0, 0, 0, 0.65);
        line-height: 1.6;
      }
    }
    
    .result-actions {
      margin-top: 24px;
      padding-top: 24px;
      border-top: 1px solid #f0f0f0;
    }
  }
  
  .empty-card {
    :deep(.ant-card-body) {
      padding: 80px 24px;
    }
  }
}
</style>
