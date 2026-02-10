/**
 * Mock API 处理函数
 */

import { delay } from '@/utils/mock';
import {
  generatePet,
  generateOwner,
  generateAppointment,
  generateMedicalRecord,
  generateStatistics,
  generateUser,
} from '@/utils/mockData';

// 模拟用户认证
export async function mockLogin(email: string, password: string) {
  await delay(500);
  
  if (!email || !password) {
    throw new Error('邮箱和密码不能为空');
  }
  
  return {
    accessToken: 'mock-jwt-token-' + Date.now(),
    tokenType: 'Bearer',
    user: {
      id: 1,
      email: email,
      role: 'admin',
      fullName: '管理员',
    },
  };
}

// 获取用户信息
export async function mockGetUserInfo() {
  await delay(300);
  return generateUser();
}

// 获取宠物列表
export async function mockGetPets(params?: any) {
  await delay(400);
  
  const page = params?.page || 1;
  const pageSize = params?.pageSize || 10;
  const total = 50;
  
  const items = Array.from({ length: pageSize }, () => generatePet());
  
  return {
    items,
    total,
    page,
    pageSize,
  };
}

// 获取宠物详情
export async function mockGetPetDetail(id: number) {
  await delay(300);
  return generatePet(id);
}

// 获取主人列表
export async function mockGetOwners(params?: any) {
  await delay(400);
  
  const page = params?.page || 1;
  const pageSize = params?.pageSize || 10;
  const total = 30;
  
  const items = Array.from({ length: pageSize }, () => generateOwner());
  
  return {
    items,
    total,
    page,
    pageSize,
  };
}

// 获取预约列表
export async function mockGetAppointments(params?: any) {
  await delay(400);
  
  const page = params?.page || 1;
  const pageSize = params?.pageSize || 10;
  const total = 100;
  
  const items = Array.from({ length: pageSize }, () => generateAppointment());
  
  return {
    items,
    total,
    page,
    pageSize,
  };
}

// 获取今日预约
export async function mockGetTodayAppointments() {
  await delay(300);
  
  return Array.from({ length: 8 }, () => generateAppointment());
}

// 获取诊疗记录
export async function mockGetMedicalRecords(petId?: number) {
  await delay(400);
  
  return Array.from({ length: 5 }, () => generateMedicalRecord());
}

// 获取统计数据
export async function mockGetStatistics() {
  await delay(300);
  return generateStatistics();
}

// AI预问诊
export async function mockPreDiagnosis(data: any) {
  await delay(1000);
  
  return {
    possible_conditions: [
      {
        name: '肠胃炎',
        probability: 0.75,
        urgency: 'medium',
        description: '宠物呕吐和食欲下降的常见原因',
      },
      {
        name: '胰腺炎',
        probability: 0.45,
        urgency: 'high',
        description: '需要尽快检查确诊',
      },
      {
        name: '异物吞食',
        probability: 0.30,
        urgency: 'medium',
        description: '需要X光排除',
      },
    ],
    recommended_department: '内科',
    follow_up_questions: [
      '呕吐物是什么颜色？',
      '最近有没有喂食新的食物？',
      '有没有腹泻症状？',
      '疫苗接种情况如何？',
    ],
    emergency_level: 4,
    suggested_exams: ['血常规', '生化检查', '腹部X光', '胰腺炎试纸'],
    notes: '建议尽快到院检查，排除胰腺炎等严重疾病。',
  };
}

// AI生成SOAP
export async function mockGenerateSOAP(voiceText: string) {
  await delay(800);
  
  return {
    subjective: '宠物主人主诉：近日食欲下降，偶有呕吐，精神萎靡。排便正常，饮水量减少。',
    objective: '体温：38.5℃，心率：120次/分，呼吸：20次/分。腹部触诊未见明显异常，口腔黏膜粉红。',
    assessment: '初步诊断：轻度肠胃炎。需排除胰腺炎和异物可能。',
    plan: '1. 建议进行血常规和生化检查\n2. 处方：益生菌 1包/次 每日2次\n3. 蒙脱石散 半袋/次 每日3次\n4. 24小时后复诊\n5. 若症状加重，立即就诊',
  };
}

// 获取AI提供商状态
export async function mockAIProviders() {
  await delay(200);
  
  return {
    current_provider: 'deepseek',
    available_providers: [
      { name: 'deepseek', model: 'deepseek-chat', configured: true },
      { name: 'openai', model: 'gpt-3.5-turbo', configured: true },
      { name: 'kimi', model: 'moonshot-v1-8k', configured: false },
      { name: 'minimax', model: 'abab6.5s-chat', configured: false },
    ],
    all_providers: ['openai', 'deepseek', 'kimi', 'minimax'],
  };
}
