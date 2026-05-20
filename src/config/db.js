// 首先需要运行: npm install @prisma/client && npx prisma init
const { PrismaClient } = require('@prisma/client');

// 保持全局单例，防止连接池溢出
const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'info', 'warn', 'error'] : ['error'],
});

module.exports = prisma;
