import type { App } from 'vue';
import type { RouteRecordRaw } from 'vue-router';
import { createRouter, createWebHistory } from 'vue-router';
import { routes } from './routes';
import { useUserStore } from '@/store/modules/user';
import { usePermissionStore } from '@/store/modules/permission';
import { LOGIN_PATH } from '@/settings/siteSetting';
import NProgress from 'nprogress';
import 'nprogress/nprogress.css';

// 配置NProgress
NProgress.configure({ showSpinner: false });

// 白名单路由
const whitePathList: string[] = [LOGIN_PATH];

export const router = createRouter({
  history: createWebHistory(),
  routes: routes as RouteRecordRaw[],
  scrollBehavior: () => ({ left: 0, top: 0 }),
});

// 路由守卫
router.beforeEach(async (to, from, next) => {
  NProgress.start();

  const userStore = useUserStore();
  const permissionStore = usePermissionStore();
  const token = userStore.getToken;

  // 如果是白名单路由，直接放行
  if (whitePathList.includes(to.path)) {
    if (to.path === LOGIN_PATH && token) {
      // 已登录用户访问登录页，跳转到首页
      next('/');
    } else {
      next();
    }
    return;
  }

  // 如果没有token，重定向到登录页
  if (!token) {
    next({
      path: LOGIN_PATH,
      query: { redirect: to.fullPath },
    });
    return;
  }

  // 如果已经获取了用户信息
  if (userStore.getUserInfo) {
    next();
    return;
  }

  try {
    // 获取用户信息和菜单
    await userStore.fetchUserInfo();
    const menus = permissionStore.generateMenus();
    
    // 动态添加路由
    menus.forEach((menu) => {
      if (menu.component) {
        router.addRoute(menu as unknown as RouteRecordRaw);
      }
    });

    // 确保添加路由后跳转
    next({ ...to, replace: true });
  } catch (error) {
    // 发生错误，登出并重定向
    await userStore.logout();
    next({
      path: LOGIN_PATH,
      query: { redirect: to.fullPath },
    });
  }
});

router.afterEach((to) => {
  // 设置页面标题
  const appTitle = 'PetGuard AI';
  const pageTitle = to.meta?.title as string;
  document.title = pageTitle ? `${pageTitle} - ${appTitle}` : appTitle;
  
  NProgress.done();
});

export function setupRouter(app: App<Element>) {
  app.use(router);
}

export default router;
