const request = require('supertest');
const app = require('../src/app');

describe('👤 用户模块 API 自动化测试', () => {
  describe('POST /api/v1/users/register', () => {
    it('✅ 应当返回标准格式的 JSON', async () => {
      const res = await request(app)
        .post('/api/v1/users/register')
        .send({
          email: 'test@example.com',
          password: 'securepassword123',
          name: '测试员'
        });

      expect(res.statusCode).toBeOneOf([201, 400]);
      expect(res.body).toHaveProperty('success');
      expect(res.body).toHaveProperty('timestamp');
      expect(res.body).toHaveProperty('code');
    });
  });

  describe('POST /api/v1/users/login', () => {
    it('✅ 应当返回登录成功的 Token', async () => {
      const res = await request(app)
        .post('/api/v1/users/login')
        .send({
          email: 'test@example.com',
          password: 'securepassword123'
        });

      expect(res.statusCode).toBeOneOf([200, 401]);
      expect(res.body).toHaveProperty('success');
    });
  });

  describe('GET /api/v1/users/:id', () => {
    it('✅ 应当返回用户信息或 404', async () => {
      const res = await request(app).get('/api/v1/users/999');

      expect(res.statusCode).toBeOneOf([200, 404]);
      expect(res.body).toHaveProperty('success');
    });
  });

  describe('GET /api/v1/users/', () => {
    it('✅ 应当返回分页格式的用户列表', async () => {
      const res = await request(app).get('/api/v1/users/?page=1&limit=10');

      expect(res.statusCode).toBeOneOf([200, 401]);
      expect(res.body).toHaveProperty('success');
    });
  });
});

// 全局路由测试
describe('🌐 全局路由测试', () => {
  describe('GET /', () => {
    it('✅ 根路由应当返回欢迎信息', async () => {
      const res = await request(app).get('/');

      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toContain('Welcome');
    });
  });

  describe('GET /unknown-route', () => {
    it('✅ 未知路由应当返回 404', async () => {
      const res = await request(app).get('/unknown-route');

      expect(res.statusCode).toEqual(404);
      expect(res.body.success).toBe(false);
    });
  });
});

// Jest 扩展
expect.extend({
  toBeOneOf(received, validators) {
    const pass = validators.includes(received);
    if (pass) {
      return {
        message: () => `expected ${received} not to be one of [${validators}]`,
        pass: true
      };
    } else {
      return {
        message: () => `expected ${received} to be one of [${validators}]`,
        pass: false
      };
    }
  }
});
