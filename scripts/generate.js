#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import pc from 'picocolors';

const [, , type, name] = process.argv;

if (!type || !name) {
  console.log(pc.red('❌ 错误：参数不足！格式应为: npm run g [type] [name]'));
  console.log(pc.yellow('💡 示例: npm run g controller user'));
  console.log(pc.cyan('可选类型: controller, service, middleware, test, model'));
  process.exit(1);
}

const camelName = name.charAt(0).toLowerCase() + name.slice(1);
const pascalName = name.charAt(0).toUpperCase() + name.slice(1);

// 模拟 Model 字段（实际项目中可以从 prisma schema 或 models.ts 读取）
const mockModelFields = [
  { name: 'id', type: 'number', example: 1 },
  { name: 'name', type: 'string', example: '"示例名称"' },
  { name: 'email', type: 'string', example: '"example@example.com"' },
  { name: 'createdAt', type: 'Date', example: 'new Date()' }
];

function generateStandardJson(dataString) {
  return `{
  success: true,
  code: 200,
  message: 'Operation executed successfully',
  data: ${dataString},
  timestamp: new Date().toISOString()
}`;
}

function writeFile(targetPath, content) {
  const dir = path.dirname(targetPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(targetPath, content, 'utf-8');
  console.log(pc.green(`✔ 已成功创建: ${path.relative(process.cwd(), targetPath)}`));
}

switch (type.toLowerCase()) {
  case 'controller':
    generateController();
    break;
  case 'service':
    generateService();
    break;
  case 'middleware':
    generateMiddleware();
    break;
  case 'test':
    generateTest();
    break;
  case 'model':
    generateModel();
    break;
  default:
    console.log(pc.red(`❌ 错误：不支持的生成类型 "${type}"`));
    console.log(pc.yellow('可选类型: controller, service, middleware, test, model'));
}

function generateController() {
  const targetPath = path.join(process.cwd(), 'src/controllers', `${camelName}.controller.js`);
  const mockJsonData = mockModelFields.map(f => `${f.name}: ${f.example}`).join(',\n      ');
  const responseStructure = generateStandardJson(`{\n      ${mockJsonData}\n    }`);

  const template = `const ${pascalName}Service = require('../services/${camelName}.service');
const ResponseUtil = require('../utils/response');

class ${pascalName}Controller {
  static prefix = '/${camelName}s';

  static routes = {
    get${pascalName}List: {
      method: 'get',
      path: '/',
      roles: ['ADMIN'],
      handler: async (req, res, next) => {
        try {
          const { page = 1, limit = 10 } = req.query;
          const result = await ${pascalName}Service.findMany({
            page: parseInt(page),
            limit: parseInt(limit)
          });
          ResponseUtil.paginate(res, result.data, {
            page: result.page,
            limit: result.limit,
            total: result.total
          });
        } catch (error) {
          next(error);
        }
      }
    },

    get${pascalName}ById: {
      method: 'get',
      path: '/:id',
      roles: [],
      handler: async (req, res, next) => {
        try {
          const ${camelName} = await ${pascalName}Service.findById(req.params.id);
          if (!${camelName}) {
            return ResponseUtil.error(res, '${pascalName} not found', 404);
          }
          ResponseUtil.success(res, ${camelName});
        } catch (error) {
          next(error);
        }
      }
    },

    create${pascalName}: {
      method: 'post',
      path: '/',
      roles: ['ADMIN'],
      handler: async (req, res, next) => {
        try {
          const ${camelName} = await ${pascalName}Service.create(req.body);
          ResponseUtil.success(res, ${camelName}, '${pascalName} created successfully', 201);
        } catch (error) {
          next(error);
        }
      }
    },

    update${pascalName}: {
      method: 'put',
      path: '/:id',
      roles: ['ADMIN'],
      handler: async (req, res, next) => {
        try {
          const ${camelName} = await ${pascalName}Service.update(req.params.id, req.body);
          ResponseUtil.success(res, ${camelName}, '${pascalName} updated successfully');
        } catch (error) {
          next(error);
        }
      }
    },

    delete${pascalName}: {
      method: 'delete',
      path: '/:id',
      roles: ['ADMIN'],
      handler: async (req, res, next) => {
        try {
          await ${pascalName}Service.delete(req.params.id);
          ResponseUtil.success(res, null, '${pascalName} deleted successfully');
        } catch (error) {
          next(error);
        }
      }
    }
  };
}

module.exports = ${pascalName}Controller;
`;

  writeFile(targetPath, template);
}

function generateService() {
  const targetPath = path.join(process.cwd(), 'src/services', `${camelName}.service.js`);

  const template = `const prisma = require('../config/db');

class ${pascalName}Service {
  async findMany({ page = 1, limit = 10 }) {
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      prisma.${camelName}.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' }
      }),
      prisma.${camelName}.count()
    ]);

    return { data, total, page, limit };
  }

  async findById(id) {
    return await prisma.${camelName}.findUnique({
      where: { id: parseInt(id) }
    });
  }

  async create(data) {
    return await prisma.${camelName}.create({ data });
  }

  async update(id, data) {
    return await prisma.${camelName}.update({
      where: { id: parseInt(id) },
      data
    });
  }

  async delete(id) {
    return await prisma.${camelName}.delete({
      where: { id: parseInt(id) }
    });
  }
}

module.exports = new ${pascalName}Service();
`;

  writeFile(targetPath, template);
}

function generateMiddleware() {
  const targetPath = path.join(process.cwd(), 'src/middlewares', `${camelName}.middleware.js`);
  const errorJson = JSON.stringify({
    success: false,
    code: 401,
    message: 'Unauthorized access',
    timestamp: new Date().toISOString()
  });

  const template = `const ${pascalName}Middleware = (req, res, next) => {
  // 在此编写你的拦截校验逻辑
  const isVerified = true;

  if (!isVerified) {
    return res.status(401).json(${errorJson});
  }

  next();
};

module.exports = ${pascalName}Middleware;
`;

  writeFile(targetPath, template);
}

function generateTest() {
  const targetPath = path.join(process.cwd(), 'tests', `${camelName}.test.js`);

  const template = `const request = require('supertest');
const app = require('../src/app');

describe('👤 ${pascalName} 模块自动化测试', () => {
  describe('GET /api/v1/${camelName}s', () => {
    it('✅ 应当返回标准格式的 JSON 数据', async () => {
      const res = await request(app).get('/api/v1/${camelName}s');

      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(res.body).toHaveProperty('timestamp');
      expect(res.body).toHaveProperty('code');
    });
  });

  describe('GET /api/v1/${camelName}s/:id', () => {
    it('✅ 应当返回指定 ID 的数据', async () => {
      const res = await request(app).get('/api/v1/${camelName}s/1');

      expect(res.statusCode).toBeOneOf([200, 404]);
      expect(res.body).toHaveProperty('success');
    });
  });
});

// Jest 扩展：toBeOneOf 断言
expect.extend({
  toBeOneOf(received, validators) {
    const pass = validators.includes(received);
    if (pass) {
      return {
        message: () => \`expected \${received} not to be one of [\${validators}]\`,
        pass: true
      };
    } else {
      return {
        message: () => \`expected \${received} to be one of [\${validators}]\`,
        pass: false
      };
    }
  }
});
`;

  writeFile(targetPath, template);
}

function generateModel() {
  const targetPath = path.join(process.cwd(), 'prisma', `${camelName}.prisma`);

  const fields = mockModelFields.map(f => {
    if (f.name === 'id') return `  id        Int      @id @default(autoincrement())`;
    if (f.type === 'Date') return `  ${f.name}  DateTime @default(now())`;
    if (f.name === 'email') return `  ${f.name}  String   @unique`;
    return `  ${f.name}  String?`;
  }).join('\n');

  const template = `// 请将此内容合并到 prisma/schema.prisma 中

model ${pascalName} {
${fields}
}
`;

  writeFile(targetPath, template);
  console.log(pc.yellow('💡 提示: 请将此模型合并到 prisma/schema.prisma 中'));
}
