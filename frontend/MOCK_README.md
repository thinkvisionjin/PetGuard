# Mock 测试数据使用指南

## 🚀 快速开始（无需启动后端）

### 1. 进入前端目录
```bash
cd frontend
```

### 2. 安装依赖（如果还未安装）
```bash
pnpm install
```

### 3. 启动开发服务器（自动使用 Mock 数据）
```bash
pnpm dev
```

### 4. 访问应用
打开浏览器访问 http://localhost:3100

## 📝 使用说明

### Mock 模式

- **默认启用**：无需任何配置即可使用 Mock 数据
- **登录账号**：使用任意邮箱和密码即可登录（Mock 会自动验证通过）
- **数据随机**：每次刷新页面都会生成新的随机数据

### 切换到真实后端

如果你已经启动了后端服务（http://localhost:8000），可以切换到真实 API：

编辑 `frontend/.env.development` 文件：
```bash
# 使用 Mock 数据（默认）
VITE_USE_MOCK=true

# 使用真实后端
VITE_USE_MOCK=false
VITE_API_BASE_URL=http://localhost:8000/api
```

修改后重启开发服务器：
```bash
pnpm dev
```

## 📊 Mock 数据包含

| 模块 | 数据类型 |
|------|----------|
| **认证** | 用户登录、用户信息 |
| **宠物** | 宠物列表、宠物详情（含EHR） |
| **主人** | 主人列表、联系方式 |
| **预约** | 预约列表、今日预约 |
| **诊疗** | 诊疗记录、SOAP病历 |
| **AI** | 预问诊、SOAP生成 |
| **统计** | 营收统计、预约统计 |

## 🎨 数据特征

### 宠物数据
- 物种：犬、猫、鸟、兔、仓鼠
- 品种：常见犬种和猫种
- EHR：包含疫苗、过敏源、体检记录
- 风险画像：流失风险、肥胖评估

### 预约数据
- 状态：待确认、已确认、进行中、已完成
- 包含：宠物、主人、医生信息
- AI预测：爽约概率

### AI 数据
- 预问诊：返回可能的疾病、紧急程度、建议检查
- SOAP生成：完整的SOAP格式病历

## 🔧 自定义 Mock 数据

如果需要修改或添加 Mock 数据，编辑以下文件：

- `src/utils/mockData.ts` - 数据生成器
- `src/utils/mockHandlers.ts` - API 处理器
- `mock/index.ts` - Mock 路由配置

### 示例：添加新的 Mock API

1. 在 `mock/index.ts` 中添加：
```typescript
{
  url: '/api/your-endpoint',
  method: 'get',
  timeout: 300,
  response: () => {
    return {
      success: true,
      data: { /* 你的数据 */ }
    };
  },
},
```

2. 在你的组件中使用：
```typescript
import { get } from '@/api';

const data = await get('/your-endpoint');
```

## 📁 文件结构

```
frontend/
├── mock/
│   └── index.ts           # Mock 路由配置
├── src/
│   ├── utils/
│   │   ├── mock.ts        # 工具函数
│   │   ├── mockData.ts    # 数据生成器
│   │   └── mockHandlers.ts # API 处理器
│   └── api/
│       └── index.ts       # API 客户端（自动切换 Mock/真实）
├── .env.development       # 本地开发配置
└── vite.config.ts         # Vite 配置（已配置 mock）
```

## ⚠️ 注意事项

1. **开发阶段**：建议使用 Mock 模式，避免后端依赖
2. **联调阶段**：切换到真实后端进行联调测试
3. **生产环境**：不使用 Mock，使用真实 API
4. **数据持久化**：Mock 数据存储在内存中，刷新后重置

## 🎯 下一步

1. 运行 `pnpm dev` 启动前端
2. 使用任意邮箱密码登录
3. 开始开发你的功能模块
4. 需要真实数据时，切换到真实后端
