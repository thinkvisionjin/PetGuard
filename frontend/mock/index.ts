/**
 * Mock API 路由配置
 */

import { MockMethod } from 'vite-plugin-mock';
import {
  mockLogin,
  mockGetUserInfo,
  mockGetPets,
  mockGetPetDetail,
  mockGetOwners,
  mockGetAppointments,
  mockGetTodayAppointments,
  mockGetMedicalRecords,
  mockGetStatistics,
  mockPreDiagnosis,
  mockGenerateSOAP,
  mockAIProviders,
} from '@/utils/mockHandlers';

export default [
  // ============ 认证相关 ============
  {
    url: '/api/auth/login',
    method: 'post',
    timeout: 500,
    response: ({ body }) => {
      return mockLogin(body.email, body.password);
    },
  },
  {
    url: '/api/auth/userinfo',
    method: 'get',
    timeout: 300,
    response: () => {
      return mockGetUserInfo();
    },
  },

  // ============ 宠物相关 ============
  {
    url: '/api/pets',
    method: 'get',
    timeout: 400,
    response: ({ query }) => {
      return mockGetPets(query);
    },
  },
  {
    url: '/api/pets/:id',
    method: 'get',
    timeout: 300,
    response: ({ params }) => {
      return mockGetPetDetail(Number(params.id));
    },
  },
  {
    url: '/api/pets',
    method: 'post',
    timeout: 400,
    response: ({ body }) => {
      return { success: true, message: '创建成功', data: body };
    },
  },
  {
    url: '/api/pets/:id',
    method: 'put',
    timeout: 400,
    response: ({ body }) => {
      return { success: true, message: '更新成功', data: body };
    },
  },
  {
    url: '/api/pets/:id',
    method: 'delete',
    timeout: 400,
    response: () => {
      return { success: true, message: '删除成功' };
    },
  },

  // ============ 主人相关 ============
  {
    url: '/api/owners',
    method: 'get',
    timeout: 400,
    response: ({ query }) => {
      return mockGetOwners(query);
    },
  },

  // ============ 预约相关 ============
  {
    url: '/api/appointments',
    method: 'get',
    timeout: 400,
    response: ({ query }) => {
      return mockGetAppointments(query);
    },
  },
  {
    url: '/api/appointments/today',
    method: 'get',
    timeout: 300,
    response: () => {
      return mockGetTodayAppointments();
    },
  },

  // ============ 诊疗记录相关 ============
  {
    url: '/api/medical-records',
    method: 'get',
    timeout: 400,
    response: ({ query }) => {
      return mockGetMedicalRecords(query.petId);
    },
  },

  // ============ AI相关 ============
  {
    url: '/api/ai/pre-diagnosis',
    method: 'post',
    timeout: 1000,
    response: ({ body }) => {
      return mockPreDiagnosis(body);
    },
  },
  {
    url: '/api/ai/generate-soap',
    method: 'post',
    timeout: 800,
    response: ({ body }) => {
      return mockGenerateSOAP(body.voiceText);
    },
  },
  {
    url: '/api/ai/providers',
    method: 'get',
    timeout: 200,
    response: () => {
      return mockAIProviders();
    },
  },
  {
    url: '/api/ai/health',
    method: 'get',
    timeout: 200,
    response: () => {
      return {
        status: 'available',
        current_provider: 'deepseek',
        configured_providers: ['deepseek', 'openai'],
        all_providers: ['openai', 'deepseek', 'kimi', 'minimax'],
        current_provider_configured: true,
      };
    },
  },

  // ============ 统计相关 ============
  {
    url: '/api/statistics',
    method: 'get',
    timeout: 300,
    response: () => {
      return mockGetStatistics();
    },
  },
] as MockMethod[];
