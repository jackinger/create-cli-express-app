const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const SALT_ROUNDS = 10;
const JWT_SECRET = process.env.JWT_SECRET || 'your_fallback_secret_key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

const CryptoUtil = {
  // 1. 密码哈希加密
  async hashPassword(password) {
    return await bcrypt.hash(password, SALT_ROUNDS);
  },

  // 2. 密码比对验证
  async comparePassword(password, hashedPassword) {
    return await bcrypt.compare(password, hashedPassword);
  },

  // 3. 生成 JWT Token
  generateToken(payload, expiresIn = JWT_EXPIRES_IN) {
    return jwt.sign(payload, JWT_SECRET, { expiresIn });
  },

  // 4. 验证 JWT Token
  verifyToken(token) {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch (_err) {
      return null;
    }
  }
};

module.exports = CryptoUtil;
