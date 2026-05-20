/**
 * 全局错误处理中间件
 */
const errorHandler = (err, req, res, _next) => {
  console.error('⚠️ [Global Error]:', err.stack);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    code: statusCode,
    message,
    errors: process.env.NODE_ENV === 'development' ? err.errors : undefined,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
};

/**
 * 404 处理中间件
 */
const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    code: 404,
    message: 'Resource Not Found'
  });
};

/**
 * 异步错误包装器
 * 使用方法: const asyncHandler = require('../middlewares/error.middleware').asyncHandler;
 * 然后: router.get('/path', asyncHandler(async (req, res) => { ... }))
 */
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = {
  errorHandler,
  notFoundHandler,
  asyncHandler
};
