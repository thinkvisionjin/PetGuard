import { post, get } from '@/api';

// 登录
export function loginApi(params: LoginParams) {
  // 使用 JSON 格式，更可靠
  return post<LoginResult>('/auth/login', {
    email: params.email,
    password: params.password,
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
