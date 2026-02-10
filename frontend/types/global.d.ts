/**
 * 全局类型定义
 */

declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  const component: DefineComponent<{}, {}, any>;
  export default component;
}

// 路由元信息
interface RouteMeta {
  title?: string;
  icon?: string;
  permission?: string[];
  keepAlive?: boolean;
  hidden?: boolean;
  orderNo?: number;
}

// 用户信息
interface UserInfo {
  id: number;
  email: string;
  fullName: string;
  role: string;
  avatar?: string;
}

// 登录信息
interface LoginParams {
  email: string;
  password: string;
  rememberMe?: boolean;
}

interface LoginResult {
  accessToken: string;
  tokenType: string;
  user: UserInfo;
}

// 分页请求
interface PaginationParams {
  page?: number;
  pageSize?: number;
  [key: string]: any;
}

// 分页响应
interface PaginationResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

// 宠物信息
interface PetInfo {
  id: number;
  name: string;
  species: string;
  breed: string;
  gender: string;
  birthDate?: string;
  weight?: number;
  color?: string;
  ownerId: number;
  ehrData?: Record<string, any>;
  riskProfile?: Record<string, any>;
}

// 主人信息
interface OwnerInfo {
  id: number;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  creditLevel: number;
  riskProfile?: Record<string, any>;
  lastVisit?: string;
}

// 预约信息
interface AppointmentInfo {
  id: number;
  ownerId: number;
  petId: number;
  doctorId?: number;
  appointTime: string;
  status: 'pending' | 'confirmed' | 'checked_in' | 'in_progress' | 'completed' | 'cancelled' | 'no_show';
  noShowProbability?: number;
  isConfirmed: boolean;
}

// 诊疗记录
interface MedicalRecordInfo {
  id: number;
  petId: number;
  doctorId: number;
  appointmentId?: number;
  symptomsRaw?: string;
  voiceTranscript?: string;
  aiSummary?: string;
  aiImageAnalysis?: Record<string, any>;
  diagnosis?: string;
  treatmentPlan?: string;
  prescriptions?: Record<string, any>;
  imageUrls?: string[];
  createdAt: string;
}

// API响应
interface ApiResponse<T = any> {
  code: number;
  data: T;
  message: string;
  success: boolean;
}
