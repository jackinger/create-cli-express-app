const prisma = require('../config/db');
const CryptoUtil = require('../utils/crypto');

class UserService {
  /**
   * 注册新用户
   */
  async registerUser({ email, password, name }) {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      const error = new Error('Email already registered');
      error.statusCode = 400;
      throw error;
    }

    const hashedPassword = await CryptoUtil.hashPassword(password);

    return await prisma.user.create({
      data: { email, password: hashedPassword, name },
      select: { id: true, email: true, name: true, role: true, createdAt: true }
    });
  }

  /**
   * 用户登录
   */
  async loginUser({ email, password }) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      const error = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }

    const isValid = await CryptoUtil.comparePassword(password, user.password);
    if (!isValid) {
      const error = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }

    // 生成 Token，包含用户角色和权限等级
    const token = CryptoUtil.generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
      clearLevel: this._getRoleLevel(user.role)
    });

    return { user, token };
  }

  /**
   * 根据ID获取用户
   */
  async getUserById(id) {
    return await prisma.user.findUnique({
      where: { id: parseInt(id) },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true
      }
    });
  }

  /**
   * 获取用户列表（分页）
   */
  async getUserList({ page = 1, limit = 10 }) {
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          createdAt: true
        }
      }),
      prisma.user.count()
    ]);

    return { users, total, page, limit };
  }

  /**
   * 更新用户
   */
  async updateUser(id, data) {
    const { password, ...updateData } = data;

    if (password) {
      updateData.password = await CryptoUtil.hashPassword(password);
    }

    return await prisma.user.update({
      where: { id: parseInt(id) },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        updatedAt: true
      }
    });
  }

  /**
   * 删除用户
   */
  async deleteUser(id) {
    return await prisma.user.delete({
      where: { id: parseInt(id) }
    });
  }

  /**
   * 高性能关联查询（获取用户及其订单信息）
   */
  async getUserOrdersWithPerformance(userId, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    return await prisma.user.findUnique({
      where: { id: parseInt(userId) },
      select: {
        id: true,
        name: true,
        email: true,
        orders: {
          where: { status: 'COMPLETED' },
          take: limit,
          skip,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            totalAmount: true,
            status: true,
            createdAt: true
          }
        }
      }
    });
  }

  /**
   * 获取仪表盘统计数据（原生SQL聚合查询）
   */
  async getComplexDashboardStats() {
    return await prisma.$queryRaw`
      SELECT
        u.role,
        COUNT(u.id) as total_users,
        SUM(COALESCE(o.total_amount, 0)) as total_revenue
      FROM users u
      LEFT JOIN orders o ON u.id = o.user_id
      GROUP BY u.role;
    `;
  }

  _getRoleLevel(role) {
    const levels = { USER: 1, MANAGER: 2, ADMIN: 3, SUPER_ADMIN: 4 };
    return levels[role] || 1;
  }
}

module.exports = new UserService();
