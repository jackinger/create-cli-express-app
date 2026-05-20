const express = require('express');
const router = express.Router();
const { authenticate, requireRole } = require('../middlewares/auth.middleware');

// 导入所有控制器
const UserController = require('../controllers/user.controller');

// 控制器列表
const controllers = [UserController];

// 自动路由注册器
controllers.forEach((Controller) => {
  const prefix = Controller.prefix || '/';

  Object.keys(Controller.routes).forEach((key) => {
    const route = Controller.routes[key];
    const middlewares = [];

    // 自动注入权限中间件
    if (route.roles && route.roles.length > 0) {
      middlewares.push(authenticate);
      middlewares.push(requireRole(route.roles));
    }

    // 动态挂载路由
    router[route.method](
      `${prefix}${route.path}`,
      ...middlewares,
      async (req, res, next) => {
        try {
          await route.handler(req, res, next);
        } catch (error) {
          next(error);
        }
      }
    );
  });
});

// API 版本信息端点
router.get('/versions', (req, res) => {
  const { getSupportedVersions, getDefaultVersion } = require('../middlewares/version.middleware');
  res.json({
    success: true,
    supportedVersions: getSupportedVersions(),
    defaultVersion: getDefaultVersion(),
    currentVersion: req.apiVersion,
    usage: {
      header: 'X-API-Version: v2',
      query: '/api/v1/users?api_version=v2',
      accept: 'Accept: application/vnd.myapp.v2+json'
    }
  });
});

module.exports = router;
