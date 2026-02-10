# PetGuard AI - 智能宠物医院管理系统

基于 Vue3 + FastAPI + PostgreSQL 的全栈宠物医院SaaS平台。

## 技术栈

- **前端**: Vue 3.0 + Vite + Pinia
- **后端**: FastAPI + SQLAlchemy(async) + PostgreSQL
- **AI**: OpenAI GPT + Celery
- **部署**: Docker + Docker Compose

## 快速开始

### 使用 Docker Compose

1. 克隆项目
```bash
git clone <repository-url>
cd petguard
```

2. 配置环境变量
```bash
cp .env.example .env
# 编辑 .env 文件，配置你的密钥
```

3. 启动服务
```bash
docker-compose up -d
```

4. 访问应用
- 前端: http://localhost:3000
- 后端API: http://localhost:8000
- API文档: http://localhost:8000/docs

### 本地开发

#### 后端

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

#### 前端

```bash
cd frontend
npm install
npm run dev
```

## 功能模块

- ✅ 用户认证与权限管理 (JWT + RBAC)
- ✅ 宠物与主人管理 (EHR电子健康档案)
- ✅ 智能预约排队系统
- ✅ 诊疗记录管理
- ✅ AI预问诊
- ✅ SOAP病历自动生成
- ✅ 药品相互作用检测
- 🚧 更多功能开发中...

## API文档

启动服务后访问: http://localhost:8000/docs

## 测试

```bash
cd backend
pytest
```

## License

MIT
