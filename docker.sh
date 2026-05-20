#!/bin/bash
# Docker 开发环境管理脚本

set -e

# 颜色输出
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

PROJECT_NAME=${PROJECT_NAME:-my-app}

echo_logo() {
  echo -e "${GREEN}"
  echo "  ██████╗ ███████╗███████╗██╗██╗  ██╗"
  echo "  ██╔══██╗██╔════╝██╔════╝██║╚██╗██╔╝"
  echo "  ██║  ██║█████╗  █████╗  ██║ ╚███╔╝ "
  echo "  ██║  ██║██╔══╝  ██╔══╝  ██║ ██╔██╗ "
  echo "  ██████╔╝███████╗██║     ██║██╔╝ ██╗"
  echo "  ╚═════╝ ╚══════╝╚═╝     ╚═╝╚═╝  ╚═╝"
  echo -e "${NC}"
  echo -e "${YELLOW}  Express + Docker 开发环境${NC}\n"
}

show_help() {
  echo "用法: ./docker.sh [命令]"
  echo ""
  echo "命令:"
  echo "  start       启动开发环境 (生产模式)"
  echo "  dev         启动开发环境 (热更新模式)"
  echo "  stop        停止所有容器"
  echo "  restart     重启容器"
  echo "  logs        查看应用日志"
  echo "  db          连接数据库 (需要 dbclient 或 mysql cli)"
  echo "  prisma      在容器内运行 Prisma 命令"
  echo "  shell       进入应用容器 shell"
  echo "  clean       清理所有容器和数据卷"
  echo "  status      查看容器状态"
  echo "  help        显示帮助信息"
  echo ""
  echo "示例:"
  echo "  ./docker.sh dev          # 启动开发环境"
  echo "  ./docker.sh prisma studio # 在容器内运行 Prisma Studio"
}

# 确保 .env 文件存在
ensure_env() {
  if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  未找到 .env 文件，创建默认配置...${NC}"
    cat > .env << EOF
# 项目配置
PROJECT_NAME=${PROJECT_NAME}
NODE_ENV=development
APP_PORT=3000

# PostgreSQL 数据库配置
DB_PORT=5432
DB_NAME=myapp
DB_USER=appuser
DB_PASSWORD=apppassword
DATABASE_URL="postgresql://\${DB_USER}:\${DB_PASSWORD}@localhost:\${DB_PORT}/\${DB_NAME}?schema=public"

# JWT 配置
JWT_SECRET=your_super_secret_key_change_in_production
JWT_EXPIRES_IN=24h

# Redis 配置
REDIS_PORT=6379
EOF
    echo -e "${GREEN}✓ .env 文件已创建，请根据需要修改${NC}\n"
  fi
}

# 导出 .env 变量
export_env() {
  set -a
  [ -f .env ] && . .env
  set +a
}

cmd_start() {
  echo -e "${GREEN}🚀 启动生产模式...${NC}"
  docker-compose up -d --build app
  echo -e "${GREEN}✓ 应用已启动: http://localhost:${APP_PORT:-3000}${NC}"
}

cmd_dev() {
  echo -e "${GREEN}⚡ 启动开发模式 (热更新)...${NC}"
  docker-compose -f docker-compose.dev.yml up -d --build
  echo -e "${GREEN}✓ 开发服务器已启动: http://localhost:${APP_PORT:-3000}${NC}"
  echo -e "${YELLOW}📝 代码变更将自动重载${NC}"
}

cmd_stop() {
  echo -e "${YELLOW}⏹️  停止容器...${NC}"
  docker-compose down
  docker-compose -f docker-compose.dev.yml down
  echo -e "${GREEN}✓ 所有容器已停止${NC}"
}

cmd_restart() {
  cmd_stop
  cmd_start
}

cmd_logs() {
  docker-compose logs -f app
}

cmd_db() {
  echo -e "${GREEN}🔌 连接 PostgreSQL 数据库...${NC}"
  docker-compose exec db psql -U${DB_USER:-appuser} -d${DB_NAME:-myapp}
}

cmd_prisma() {
  shift
  echo -e "${GREEN}🗄️  运行 Prisma 命令: $@${NC}"
  docker-compose exec app npx prisma $@
}

cmd_shell() {
  echo -e "${GREEN}🐚 进入应用容器...${NC}"
  docker-compose exec app sh
}

cmd_clean() {
  echo -e "${RED}⚠️  清理所有容器和数据卷？${NC}"
  read -p "确认删除所有数据? [y/N] " -n 1 -r
  echo
  if [[ $REPLY =~ ^[Yy]$ ]]; then
    docker-compose down -v
    docker-compose -f docker-compose.dev.yml down -v
    echo -e "${GREEN}✓ 已清理所有容器和数据卷${NC}"
  fi
}

cmd_status() {
  docker-compose ps
  docker-compose -f docker-compose.dev.yml ps
}

# 主入口
echo_logo
ensure_env
export_env

case "${1:-help}" in
  start)  cmd_start ;;
  dev)    cmd_dev ;;
  stop)   cmd_stop ;;
  restart) cmd_restart ;;
  logs)   cmd_logs ;;
  db)     cmd_db ;;
  prisma) cmd_prisma $@ ;;
  shell)  cmd_shell ;;
  clean)  cmd_clean ;;
  status) cmd_status ;;
  help)   show_help ;;
  *)      show_help ;;
esac
