const CryptoUtil = require('../utils/crypto');

// 角色权重映射
const roleLevels = {
  USER: 1,
  MANAGER: 2,
  ADMIN: 3,
  SUPER_ADMIN: 4
};

const AuthMiddleware = {
  // 1. 基础鉴权：验证并解析 Token
  authenticate: (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        code: 401,
        message: 'Access token missing or invalid'
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = CryptoUtil.verifyToken(token);

    if (!decoded) {
      return res.status(401).json({
        success: false,
        code: 401,
        message: 'Token expired or altered'
      });
    }

    req.user = decoded;
    next();
  },

  // 2. 多级权限/角色拦截器 (支持垂直级联权限)
  requireRole: (allowedRoles) => {
    return (req, res, next) => {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          code: 401,
          message: 'Unauthenticated'
        });
      }

      const userRole = req.user.role;

      // 方案 A：严格角色匹配
      if (allowedRoles.includes(userRole)) {
        return next();
      }

      // 方案 B：级联数字等级匹配
      const minRequiredLevel = Math.max(...allowedRoles.map(r => roleLevels[r] || 0));
      if (req.user.clearLevel >= minRequiredLevel) {
        return next();
      }

      return res.status(403).json({
        success: false,
        code: 403,
        message: 'Forbidden: Insufficient permission level'
      });
    };
  }
};

module.exports = AuthMiddleware;
