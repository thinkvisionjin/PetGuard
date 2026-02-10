import type { AxiosResponse, AxiosRequestConfig } from 'axios';
import axios from 'axios';
import { message } from 'ant-design-vue';
import { LOGIN_PATH } from '@/settings/siteSetting';
import router from '@/router';

// 创建axios实例
const service = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 是否使用 Mock 数据
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true' || !import.meta.env.VITE_API_BASE_URL;

// Mock 数据导入
const mockHandlers = import.meta.glob('./mock/**/*.ts', { eager: true });

// 请求拦截器
service.interceptors.request.use(
  (config) => {
    // 如果使用 Mock，跳过
    if (USE_MOCK) {
      return config;
    }
    
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Mock 请求处理
async function handleMockRequest(config: AxiosRequestConfig): Promise<any> {
  const { url, method, params, data } = config;
  
  // 导入所有 mock 处理函数
  const handlers = mockHandlers as Record<string, any>;
  const mockList = handlers['./index.ts']?.default || [];
  
  // 查找匹配的 handler
  const handler = mockList.find((h: any) => {
    const urlMatch = typeof h.url === 'string' 
      ? h.url === url 
      : h.url.test(url as string);
    const methodMatch = h.method === method?.toLowerCase();
    return urlMatch && methodMatch;
  });
  
  if (handler) {
    // 模拟延迟
    await new Promise((resolve) => setTimeout(resolve, handler.timeout || 200));
    
    // 处理响应
    if (handler.response) {
      const mockConfig = {
        url,
        method,
        query: params,
        body: data,
        params: params,
      };
      
      return handler.response(mockConfig);
    }
  }
  
  throw new Error('Mock data not found');
}

// 响应拦截器
service.interceptors.response.use(
  async (response) => {
    // Mock 模式处理
    if (USE_MOCK) {
      try {
        return await handleMockRequest(response.config);
      } catch (error: any) {
        message.error(error.message || '请求失败');
        return Promise.reject(error);
      }
    }
    
    const { data } = response;
    
    // 如果返回的是二进制数据，直接返回
    if (response.config.responseType === 'blob') {
      return response;
    }
    
    // 处理业务错误
    if (data.code && data.code !== 200) {
      message.error(data.message || '请求失败');
      return Promise.reject(new Error(data.message || '请求失败'));
    }
    
    return data.data;
  },
  (error) => {
    if (USE_MOCK) {
      message.error(error.message || '请求失败');
      return Promise.reject(error);
    }
    
    const { response } = error;
    
    if (response) {
      switch (response.status) {
        case 401:
          message.error('登录已过期，请重新登录');
          localStorage.removeItem('access_token');
          router.push(LOGIN_PATH);
          break;
        case 403:
          message.error('没有权限访问');
          break;
        case 404:
          message.error('请求的资源不存在');
          break;
        case 500:
          message.error('服务器错误');
          break;
        default:
          message.error(response.data?.message || '请求失败');
      }
    } else {
      message.error('网络错误');
    }
    
    return Promise.reject(error);
  }
);

export default service;

// 封装请求方法
export function request<T = any>(config: AxiosRequestConfig): Promise<T> {
  return service.request(config) as Promise<T>;
}

export function get<T = any>(url: string, params?: any, config?: AxiosRequestConfig): Promise<T> {
  return service.get(url, { params, ...config }) as Promise<T>;
}

export function post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
  return service.post(url, data, config) as Promise<T>;
}

export function put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
  return service.put(url, data, config) as Promise<T>;
}

export function del<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
  return service.delete(url, config) as Promise<T>;
}

export function patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
  return service.patch(url, data, config) as Promise<T>;
}
