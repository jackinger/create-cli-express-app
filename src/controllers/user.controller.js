const UserService = require('../services/user.service');
const ResponseUtil = require('../utils/response');

class UserController {
  /**
   * 用户注册
   */
  async register(req, res, next) {
    try {
      const { email, password, name } = req.body;
      const user = await UserService.registerUser({ email, password, name });
      ResponseUtil.success(res, user, 'User registered successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  /**
   * 用户登录
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await UserService.loginUser({ email, password });
      ResponseUtil.success(res, result, 'Login successful', 200);
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取用户详情
   */
  async getProfile(req, res, next) {
    try {
      const user = await UserService.getUserById(req.params.id);
      if (!user) {
        return ResponseUtil.error(res, 'User not found', 404);
      }
      ResponseUtil.success(res, user, 'User retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取当前用户信息
   */
  async getCurrentUser(req, res, next) {
    try {
      const user = await UserService.getUserById(req.user.id);
      if (!user) {
        return ResponseUtil.error(res, 'User not found', 404);
      }
      ResponseUtil.success(res, user, 'User retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取用户列表
   */
  async getUserList(req, res, next) {
    try {
      const { page = 1, limit = 10 } = req.query;
      const result = await UserService.getUserList({
        page: parseInt(page),
        limit: parseInt(limit)
      });
      ResponseUtil.paginate(res, result.users, {
        page: result.page,
        limit: result.limit,
        total: result.total
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 更新用户
   */
  async updateUser(req, res, next) {
    try {
      const user = await UserService.updateUser(req.params.id, req.body);
      ResponseUtil.success(res, user, 'User updated successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 删除用户
   */
  async deleteUser(req, res, next) {
    try {
      await UserService.deleteUser(req.params.id);
      ResponseUtil.success(res, null, 'User deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取用户订单（关联查询示例）
   */
  async getUserOrders(req, res, next) {
    try {
      const { page = 1, limit = 10 } = req.query;
      const result = await UserService.getUserOrdersWithPerformance(
        req.params.id,
        parseInt(page),
        parseInt(limit)
      );
      ResponseUtil.success(res, result, 'User orders retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取系统统计（需要 MANAGER 或 ADMIN 权限）
   */
  async getSystemStats(req, res, next) {
    try {
      const stats = await UserService.getComplexDashboardStats();
      ResponseUtil.success(res, stats, 'System stats retrieved successfully');
    } catch (error) {
      next(error);
    }
  }
}

// 导出静态路由配置（支持自动路由注册）
UserController.prefix = '/users';

UserController.routes = {
  register: {
    method: 'post',
    path: '/register',
    roles: [],
    handler: async (req, res, next) => {
      try {
        const { email, password, name } = req.body;
        const user = await UserService.registerUser({ email, password, name });
        res.status(201).json({
          success: true,
          code: 201,
          message: 'User registered successfully',
          data: user,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        next(error);
      }
    }
  },
  login: {
    method: 'post',
    path: '/login',
    roles: [],
    handler: async (req, res, next) => {
      try {
        const { email, password } = req.body;
        const result = await UserService.loginUser({ email, password });
        res.status(200).json({
          success: true,
          code: 200,
          message: 'Login successful',
          data: result,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        next(error);
      }
    }
  },
  getUserList: {
    method: 'get',
    path: '/',
    roles: ['ADMIN'],
    handler: async (req, res, next) => {
      try {
        const { page = 1, limit = 10 } = req.query;
        const result = await UserService.getUserList({
          page: parseInt(page),
          limit: parseInt(limit)
        });
        res.status(200).json({
          success: true,
          code: 200,
          message: 'User list retrieved successfully',
          data: result.users,
          pagination: {
            page: result.page,
            limit: result.limit,
            total: result.total
          },
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        next(error);
      }
    }
  },
  getProfile: {
    method: 'get',
    path: '/:id',
    roles: ['USER', 'MANAGER', 'ADMIN'],
    handler: async (req, res, next) => {
      try {
        const user = await UserService.getUserById(req.params.id);
        if (!user) {
          return res.status(404).json({
            success: false,
            code: 404,
            message: 'User not found',
            timestamp: new Date().toISOString()
          });
        }
        res.status(200).json({
          success: true,
          code: 200,
          message: 'User retrieved successfully',
          data: user,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        next(error);
      }
    }
  },
  updateUser: {
    method: 'put',
    path: '/:id',
    roles: ['USER', 'ADMIN'],
    handler: async (req, res, next) => {
      try {
        const user = await UserService.updateUser(req.params.id, req.body);
        res.status(200).json({
          success: true,
          code: 200,
          message: 'User updated successfully',
          data: user,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        next(error);
      }
    }
  },
  deleteUser: {
    method: 'delete',
    path: '/:id',
    roles: ['ADMIN'],
    handler: async (req, res, next) => {
      try {
        await UserService.deleteUser(req.params.id);
        res.status(200).json({
          success: true,
          code: 200,
          message: 'User deleted successfully',
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        next(error);
      }
    }
  }
};

module.exports = UserController;
