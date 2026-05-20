/**
 * 自定义安全响应头
 * 补充 helmet 未覆盖的安全头
 */

/**
 * 安全头中间件
 */
function securityHeaders(req, res, next) {
  const isProd = process.env.NODE_ENV === 'production';

  // 防止点击劫持
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');

  // XSS 保护
  res.setHeader('X-XSS-Protection', '1; mode=block');

  // 防止 MIME 类型嗅探
  res.setHeader('X-Content-Type-Options', 'nosniff');

  // 引用来源策略
  res.setHeader('Referrer-Policy', isProd ? 'strict-origin-when-cross-origin' : 'no-referrer-when-downgrade');

  // 权限策略（限制浏览器功能）
  res.setHeader(
    'Permissions-Policy',
    'accelerometer=(), camera=(), document-domain=(), encrypted-media=(), geolocation=(), gyroscope=(), interest-cohort=(), magnetometer=(), microphone=(), midi=(), payment=(), usb=()'
  );

  // API 版本信息（可选，用于调试）
  if (process.env.API_VERSION_HEADER === 'true') {
    res.setHeader('X-API-Version', process.env.npm_package_version || '1.0.0');
  }

  // 安全提示头
  res.setHeader('X-Download-Options', 'noopen');

  // 移除 Express 标识
  res.removeHeader('X-Powered-By');

  // 请求 ID（用于追踪）
  const requestId = generateRequestId();
  res.setHeader('X-Request-Id', requestId);
  req.requestId = requestId;

  next();
}

/**
 * 生成请求 ID
 */
function generateRequestId() {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

module.exports = securityHeaders;
