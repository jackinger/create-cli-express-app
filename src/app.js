require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const apiRouter = require('./routes');
const { versionMiddleware, getSupportedVersions } = require('./middlewares/version.middleware');
const securityHeaders = require('./middlewares/security-headers.middleware');

const app = express();
const isProd = process.env.NODE_ENV === 'production';
const isDev = process.env.NODE_ENV === 'development';

// 1. 安全中间件
// Helmet 安全头
app.use(helmet({
  contentSecurityPolicy: isProd ? {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'"]
    }
  } : false,
  crossOriginEmbedderPolicy: isProd
}));
// 自定义安全头
app.use(securityHeaders);

// 2. CORS 配置
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Version', 'X-Request-Id'],
  exposedHeaders: ['X-Request-Id', 'X-API-Version'],
  credentials: true,
  maxAge: 86400
}));

// 3. 请求解析
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 4. 请求日志（开发环境）
if (isDev) {
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    next();
  });
}

// 5. API 版本控制
app.use(versionMiddleware);

// 6. 路由挂载
app.use('/api', apiRouter);

// 7. 根路由
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to Express API',
    version: '1.0.0',
    supportedApiVersions: getSupportedVersions(),
    documentation: '/api-docs'
  });
});

// 4. 404 处理
app.use((req, res, next) => {
  res.status(404).json({ success: false, message: 'API Route Not Found' });
});

// 5. 全局错误处理中间件
app.use((err, req, res, _next) => {
  console.error('⚠️ [Global Error]:', err.stack);

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

module.exports = app;
