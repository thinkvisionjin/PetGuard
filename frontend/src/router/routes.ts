import type { RouteRecordRaw } from 'vue-router';
import type { Menu } from '@/router/types';

// 路由配置
export const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: {
      title: '登录',
      hidden: true,
    },
  },
  {
    path: '/',
    name: 'Root',
    component: () => import('@/layout/index.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: '/dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: {
          title: '控制台',
          icon: 'DashboardOutlined',
          keepAlive: true,
        },
      },
      {
        path: '/pet',
        name: 'Pet',
        redirect: '/pet/list',
        meta: {
          title: '宠物管理',
          icon: 'HeartOutlined',
        },
        children: [
          {
            path: '/pet/list',
            name: 'PetList',
            component: () => import('@/views/pet/list/index.vue'),
            meta: {
              title: '宠物列表',
              keepAlive: true,
            },
          },
          {
            path: '/pet/detail/:id',
            name: 'PetDetail',
            component: () => import('@/views/pet/detail/index.vue'),
            meta: {
              title: '宠物详情',
              hidden: true,
            },
          },
        ],
      },
      {
        path: '/owner',
        name: 'Owner',
        redirect: '/owner/list',
        meta: {
          title: '主人管理',
          icon: 'UserOutlined',
        },
        children: [
          {
            path: '/owner/list',
            name: 'OwnerList',
            component: () => import('@/views/owner/list/index.vue'),
            meta: {
              title: '主人列表',
              keepAlive: true,
            },
          },
          {
            path: '/owner/detail/:id',
            name: 'OwnerDetail',
            component: () => import('@/views/owner/detail/index.vue'),
            meta: {
              title: '主人详情',
              hidden: true,
            },
          },
        ],
      },
      {
        path: '/appointment',
        name: 'Appointment',
        redirect: '/appointment/list',
        meta: {
          title: '预约管理',
          icon: 'CalendarOutlined',
        },
        children: [
          {
            path: '/appointment/list',
            name: 'AppointmentList',
            component: () => import('@/views/appointment/list/index.vue'),
            meta: {
              title: '预约列表',
              keepAlive: true,
            },
          },
          {
            path: '/appointment/calendar',
            name: 'AppointmentCalendar',
            component: () => import('@/views/appointment/calendar/index.vue'),
            meta: {
              title: '预约日历',
              keepAlive: true,
            },
          },
        ],
      },
      {
        path: '/medical',
        name: 'Medical',
        redirect: '/medical/record',
        meta: {
          title: '诊疗管理',
          icon: 'MedicineBoxOutlined',
        },
        children: [
          {
            path: '/medical/record',
            name: 'MedicalRecord',
            component: () => import('@/views/medical/record/index.vue'),
            meta: {
              title: '诊疗记录',
              keepAlive: true,
            },
          },
          {
            path: '/medical/create',
            name: 'MedicalCreate',
            component: () => import('@/views/medical/create/index.vue'),
            meta: {
              title: '新建病历',
              keepAlive: true,
            },
          },
        ],
      },
      {
        path: '/ai',
        name: 'AI',
        redirect: '/ai/pre-diagnosis',
        meta: {
          title: 'AI助手',
          icon: 'RobotOutlined',
        },
        children: [
          {
            path: '/ai/pre-diagnosis',
            name: 'AIPreDiagnosis',
            component: () => import('@/views/ai/pre-diagnosis/index.vue'),
            meta: {
              title: 'AI预问诊',
              keepAlive: true,
            },
          },
          {
            path: '/ai/settings',
            name: 'AISettings',
            component: () => import('@/views/ai/settings/index.vue'),
            meta: {
              title: 'AI设置',
              keepAlive: true,
            },
          },
        ],
      },
      {
        path: '/inventory',
        name: 'Inventory',
        redirect: '/inventory/medicine',
        meta: {
          title: '库存管理',
          icon: 'MedicineBoxOutlined',
        },
        children: [
          {
            path: '/inventory/medicine',
            name: 'InventoryMedicine',
            component: () => import('@/views/inventory/medicine/index.vue'),
            meta: {
              title: '药品库存',
              keepAlive: true,
            },
          },
          {
            path: '/inventory/alerts',
            name: 'InventoryAlerts',
            component: () => import('@/views/inventory/alerts/index.vue'),
            meta: {
              title: '库存告警',
              keepAlive: true,
            },
          },
        ],
      },
      {
        path: '/system',
        name: 'System',
        redirect: '/system/user',
        meta: {
          title: '系统管理',
          icon: 'SettingOutlined',
          permission: ['admin'],
        },
        children: [
          {
            path: '/system/user',
            name: 'SystemUser',
            component: () => import('@/views/system/user/index.vue'),
            meta: {
              title: '用户管理',
              keepAlive: true,
            },
          },
          {
            path: '/system/role',
            name: 'SystemRole',
            component: () => import('@/views/system/role/index.vue'),
            meta: {
              title: '角色管理',
              keepAlive: true,
            },
          },
        ],
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/error/404.vue'),
    meta: {
      title: '404',
      hidden: true,
    },
  },
];

// 菜单配置
export const menus: Menu[] = [
  {
    path: '/dashboard',
    name: 'Dashboard',
    title: '控制台',
    icon: 'DashboardOutlined',
  },
  {
    path: '/pet',
    name: 'Pet',
    title: '宠物管理',
    icon: 'HeartOutlined',
    children: [
      {
        path: '/pet/list',
        name: 'PetList',
        title: '宠物列表',
      },
    ],
  },
  {
    path: '/owner',
    name: 'Owner',
    title: '主人管理',
    icon: 'UserOutlined',
    children: [
      {
        path: '/owner/list',
        name: 'OwnerList',
        title: '主人列表',
      },
    ],
  },
  {
    path: '/appointment',
    name: 'Appointment',
    title: '预约管理',
    icon: 'CalendarOutlined',
    children: [
      {
        path: '/appointment/list',
        name: 'AppointmentList',
        title: '预约列表',
      },
      {
        path: '/appointment/calendar',
        name: 'AppointmentCalendar',
        title: '预约日历',
      },
    ],
  },
  {
    path: '/medical',
    name: 'Medical',
    title: '诊疗管理',
    icon: 'MedicineBoxOutlined',
    children: [
      {
        path: '/medical/record',
        name: 'MedicalRecord',
        title: '诊疗记录',
      },
      {
        path: '/medical/create',
        name: 'MedicalCreate',
        title: '新建病历',
      },
    ],
  },
  {
    path: '/inventory',
    name: 'Inventory',
    title: '库存管理',
    icon: 'MedicineBoxOutlined',
    children: [
      {
        path: '/inventory/medicine',
        name: 'InventoryMedicine',
        title: '药品库存',
      },
      {
        path: '/inventory/alerts',
        name: 'InventoryAlerts',
        title: '库存告警',
      },
    ],
  },
  {
    path: '/ai',
    name: 'AI',
    title: 'AI助手',
    icon: 'RobotOutlined',
    children: [
      {
        path: '/ai/pre-diagnosis',
        name: 'AIPreDiagnosis',
        title: 'AI预问诊',
      },
      {
        path: '/ai/settings',
        name: 'AISettings',
        title: 'AI设置',
      },
    ],
  },
  {
    path: '/system',
    name: 'System',
    title: '系统管理',
    icon: 'SettingOutlined',
    permission: ['admin'],
    children: [
      {
        path: '/system/user',
        name: 'SystemUser',
        title: '用户管理',
      },
      {
        path: '/system/role',
        name: 'SystemRole',
        title: '角色管理',
      },
    ],
  },
];
