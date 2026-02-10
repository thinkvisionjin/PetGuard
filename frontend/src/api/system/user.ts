import { post, get } from '@/api';

// 登录
export function loginApi(params: LoginParams) {
  const formData = new FormData();
  formData.append('username', params.email);
  formData.append('password', params.password);
  
  return post<LoginResult>('/auth/login', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
}

// 获取用户信息
export function getUserInfoApi() {
  return get<UserInfo>('/auth/userinfo');
}

// 退出登录
export function logoutApi() {
  return post('/auth/logout');
}
