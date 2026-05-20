/**
 * 安全中间件配置
 * 集中管理所有安全相关的中间件配置
 */

const securityHeaders = require('./security-headers.middleware');

/**
 * 安全中间件集合
 */
const securityMiddleware = {
  /**
   * 基础安全配置（由 helmet 提供）
   */
  helmet: require('helmet'),

  /**
   * 自定义安全响应头
   */
  securityHeaders,

  /**
   * 完整的开发环境安全配置
   */
  devSecurity: [
    require('helmet')({
      contentSecurityPolicy: false, // 开发环境关闭 CSP
      crossOriginEmbedderPolicy: false
    }),
    securityHeaders
  ],

  /**
   * 完整的生产环境安全配置
   */
  prodSecurity: [
    require('helmet')({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", 'data:', 'https:'],
          connectSrc: ["'self'"],
          fontSrc: ["'self'"],
          objectSrc: ["'none'"],
          mediaSrc: ["'self'"],
          frameSrc: ["'none'"]
        }
      },
      crossOriginEmbedderPolicy: true,
      crossOriginOpenerPolicy: true,
      crossOriginResourcePolicy: { policy: 'same-origin' },
      dnsPrefetchControl: { allow: false },
      frameguard: { action: 'deny' },
      hidePoweredBy: true,
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
      },
      ieNoOpen: true,
      noSniff: true,
      originAgentCluster: true,
      permittedCrossDomainPolicies: { permittedPolicies: 'none' },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      xssFilter: true
    }),
    securityHeaders
  ]
};

module.exports = securityMiddleware;
