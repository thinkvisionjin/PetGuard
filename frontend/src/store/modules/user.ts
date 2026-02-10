import { defineStore } from 'pinia';
import { loginApi, getUserInfoApi } from '@/api/system/user';
import { usePermissionStore } from './permission';
import { router } from '@/router';
import { LOGIN_PATH } from '@/settings/siteSetting';

interface UserState {
  token?: string;
  userInfo: UserInfo | null;
  sessionTimeout?: boolean;
}

export const useUserStore = defineStore({
  id: 'user',
  state: (): UserState => ({
    token: undefined,
    userInfo: null,
    sessionTimeout: false,
  }),
  getters: {
    getToken(): string | undefined {
      return this.token;
    },
    getUserInfo(): UserInfo | null {
      return this.userInfo;
    },
    getSessionTimeout(): boolean {
      return !!this.sessionTimeout;
    },
  },
  actions: {
    setToken(info: string | undefined) {
      this.token = info ? info : '';
    },
    setUserInfo(info: UserInfo | null) {
      this.userInfo = info;
    },
    setSessionTimeout(flag: boolean) {
      this.sessionTimeout = flag;
    },
    resetState() {
      this.token = '';
      this.userInfo = null;
      this.sessionTimeout = false;
    },
    
    // 登录
    async login(params: LoginParams): Promise<UserInfo | null> {
      try {
        const data = await loginApi(params);
        const { accessToken, user } = data;
        
        this.setToken(accessToken);
        this.setUserInfo(user);
        
        return user;
      } catch (error) {
        return Promise.reject(error);
      }
    },
    
    // 获取用户信息
    async fetchUserInfo(): Promise<UserInfo | null> {
      const userInfo = await getUserInfoApi();
      this.setUserInfo(userInfo);
      return userInfo;
    },
    
    // 登出
    async logout(goLogin = false) {
      this.setToken(undefined);
      this.setUserInfo(null);
      this.setSessionTimeout(false);
      
      const permissionStore = usePermissionStore();
      permissionStore.resetState();
      
      if (goLogin) {
        router.push(LOGIN_PATH);
      }
    },
  },
  persist: {
    paths: ['token', 'userInfo'],
  },
});
