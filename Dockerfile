# 阶段一：构建依赖层
FROM node:20-alpine AS deps

WORKDIR /app

# 复制 package 文件
COPY package*.json ./

# 安装生产依赖
RUN npm ci --only=production

# 阶段二：构建开发层
FROM node:20-alpine AS deps-dev

WORKDIR /app

COPY package*.json ./

# 安装所有依赖（包括开发依赖）
RUN npm install

# 阶段三：构建生产镜像
FROM node:20-alpine AS builder

WORKDIR /app

# 从 deps-dev 层复制 node_modules
COPY --from=deps-dev /app/node_modules ./node_modules
COPY . .

# 生成 Prisma Client
RUN npx prisma generate

# 构建 TypeScript (如果有)
# RUN npm run build

# 阶段四：生产运行镜像
FROM node:20-alpine AS runner

WORKDIR /app

# 创建非 root 用户
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 appuser

# 从 builder 层复制必要文件
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/src ./src
COPY --from=builder /app/package*.json ./

# 复制 env 文件 (生产环境使用)
COPY --from=builder /app/.env .env

# 设置用户权限
RUN chown -R appuser:nodejs /app
USER appuser

# 暴露端口
EXPOSE 3000

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/ || exit 1

# 启动命令
CMD ["node", "src/server.js"]
