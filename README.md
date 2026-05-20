# My Express App

企业级 Express.js HTTP 服务脚手架，基于 MVC 三层架构设计。

## 特性

- 🏗️ **MVC 三层架构** - 路由-控制器-服务层分离
- 🔐 **JWT 认证** - 带角色权限的 Token 鉴权
- 🛡️ **RBAC 权限** - 基于角色的访问控制
- 🔒 **安全中间件** - Helmet + CORS + 安全响应头
- 📌 **API 版本控制** - Header/Query/URL 三种版本指定方式
- 🗄️ **Prisma ORM** - PostgreSQL / MySQL 双数据库支持
- 🐳 **Docker 支持** - 一键搭建开发环境
- ✅ **自动化测试** - Jest + Supertest
- 📊 **覆盖率报告** - 内置 Coverage
- 🎨 **ESLint + Prettier** - 代码质量保证
- ⚡ **代码生成器** - 一键生成 Controller/Service

## 快速开始

### 方式一：Docker (推荐)

```bash
# 复制环境变量配置
cp .env.example .env

# 启动开发环境 (PostgreSQL + Redis + Adminer 自动启动)
./docker.sh dev

# 或者启动生产模式
./docker.sh start
```

### 方式二：本地开发

```bash
# 安装依赖
npm install

# 配置环境变量
cp .env.example .env
# 修改 .env 中的 DATABASE_URL

# 初始化数据库
npx prisma db push

# 启动开发服务器
npm run dev
```

## Docker 环境

### 架构

```
┌─────────────────────────────────────────────────────┐
│                    Docker Network                     │
│                                                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐         │
│  │   App    │──│ Postgres │  │   Redis  │         │
│  │  :3000   │  │  :5432   │  │  :6379   │         │
│  └──────────┘  └──────────┘  └──────────┘         │
│                      │                              │
│                ┌──────────┐                        │
│                │ Adminer  │                        │
│                │  :8080   │                        │
│                └──────────┘                        │
└─────────────────────────────────────────────────────┘
```

### 管理命令

```bash
./docker.sh start    # 启动生产模式
./docker.sh dev     # 启动开发模式 (热更新)
./docker.sh stop     # 停止容器
./docker.sh restart  # 重启容器
./docker.sh logs     # 查看应用日志
./docker.sh db       # 连接数据库
./docker.sh prisma studio  # Prisma 可视化
./docker.sh shell     # 进入容器 shell
./docker.sh clean     # 清理所有容器和数据
./docker.sh status    # 查看容器状态
```

### 访问地址

| 服务 | 地址 |
|------|------|
| 应用 API | http://localhost:3000 |
| Adminer 数据库管理 | http://localhost:8080 |
| PostgreSQL | localhost:5432 |

### Docker 环境变量

在 `.env` 中配置:

```env
PROJECT_NAME=my-app
APP_PORT=3000
DB_PORT=5432
DB_NAME=myapp
DB_USER=appuser
DB_PASSWORD=apppassword
DATABASE_URL="postgresql://appuser:apppassword@db:5432/myapp?schema=public"
REDIS_PORT=6379
ADMINER_PORT=8080
JWT_SECRET=your_secret_key
```

## 项目结构

```
my-express-app/
├── docker/                  # Docker 配置
│   └── mysql/init/          # MySQL 初始化脚本
├── docker.sh               # Docker 管理脚本
├── Dockerfile              # 生产镜像
├── Dockerfile.dev          # 开发镜像
├── Dockerfile.pnpm         # pnpm 优化镜像
├── docker-compose.yml      # 生产环境编排
├── docker-compose.dev.yml  # 开发环境编排
├── prisma/
│   └── schema.prisma      # 数据模型
├── scripts/
│   └── generate.js        # 代码生成器
├── src/
│   ├── config/
│   │   └── db.js          # 数据库连接
│   ├── controllers/        # 控制器层
│   ├── middlewares/        # 鉴权、错误处理、验证
│   ├── routes/             # 路由自动注册
│   ├── services/           # 业务逻辑层
│   ├── utils/              # 工具类
│   ├── app.js             # 应用入口
│   └── server.js          # 服务器入口
├── tests/                  # Jest 测试
├── .env.example           # 环境变量模板
└── package.json
```

## 可用命令

| 命令 | 描述 |
|------|------|
| `npm run dev` | 启动开发服务器 |
| `npm run start` | 生产环境启动 |
| `npm run test` | 运行测试 |
| `npm run test:coverage` | 运行测试并生成覆盖率报告 |
| `npm run lint` | ESLint 检查 |
| `npm run lint:fix` | ESLint 自动修复 |
| `npm run format` | Prettier 格式化 |
| `npm run db:push` | 同步数据库结构 |
| `npm run db:migrate` | 执行数据库迁移 |
| `npm run db:studio` | Prisma 可视化面板 |
| `npm run db:generate` | 生成 Prisma Client |
| `npm run g` | 代码生成器 |

## 代码生成器

```bash
# 生成 Controller
npm run g controller user

# 生成 Service
npm run g service product

# 生成 Middleware
npm run g middleware auth

# 生成测试文件
npm run g test order
```

## API 版本控制

支持三种版本指定方式，优先级：Header > Query > URL

### 版本指定方式

```bash
# 方式一：Header (推荐)
curl -H "X-API-Version: v2" http://localhost:3000/api/users

# 方式二：Accept Header
curl -H "Accept: application/vnd.myapp.v2+json" http://localhost:3000/api/users

# 方式三：Query 参数
curl "http://localhost:3000/api/users?api_version=v2"

# 方式四：URL 路径 (默认)
curl http://localhost:3000/api/v2/users
```

### 版本信息端点

```bash
GET /api/versions
```

返回：
```json
{
  "success": true,
  "supportedVersions": ["v1", "v2"],
  "defaultVersion": "v1",
  "currentVersion": "v1",
  "usage": {
    "header": "X-API-Version: v2",
    "query": "/api/v1/users?api_version=v2",
    "accept": "Accept: application/vnd.myapp.v2+json"
  }
}
```

## 安全中间件

### Helmet 安全头

| 头信息 | 说明 |
|--------|------|
| Content-Security-Policy | 内容安全策略 |
| X-Frame-Options | 防止点击劫持 |
| X-Content-Type-Options | 防止 MIME 嗅探 |
| X-XSS-Protection | XSS 过滤 |
| Strict-Transport-Security | 强制 HTTPS |
| Permissions-Policy | 浏览器功能限制 |

### CORS 配置

| 配置项 | 值 |
|--------|-----|
| 支持方法 | GET, POST, PUT, DELETE, PATCH, OPTIONS |
| 支持头 | Content-Type, Authorization, X-API-Version, X-Request-Id |
| 凭证支持 | true |
| 预检缓存 | 86400s |

### 自定义安全头

- `X-Request-Id`: 请求追踪 ID
- `X-Download-Options`: 防止在浏览器中打开下载文件

## API 路由

### 用户模块 `/api/users`

| 方法 | 路径 | 权限 | 描述 |
|------|------|------|------|
| POST | /register | 公开 | 用户注册 |
| POST | /login | 公开 | 用户登录 |
| GET | / | ADMIN | 获取用户列表 |
| GET | /:id | USER+ | 获取用户详情 |
| PUT | /:id | USER+ | 更新用户 |
| DELETE | /:id | ADMIN | 删除用户 |

## 统一响应格式

```json
{
  "success": true,
  "code": 200,
  "message": "Operation executed successfully",
  "data": { ... },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 角色权限等级

| 角色 | 等级 | 权限 |
|------|------|------|
| USER | 1 | 基础用户 |
| MANAGER | 2 | 管理员 |
| ADMIN | 3 | 超级管理员 |
| SUPER_ADMIN | 4 | 系统管理员 |

## License

MIT
