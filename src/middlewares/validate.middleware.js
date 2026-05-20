/**
 * 请求验证中间件工厂
 * @param {object} schema - 验证模式对象
 */
const validate = (schema) => {
  return (req, res, next) => {
    const errors = [];

    // 验证请求体
    if (schema.body) {
      const { error } = schema.body.validate(req.body);
      if (error) {
        errors.push({ field: 'body', message: error.details[0].message });
      }
    }

    // 验证查询参数
    if (schema.query) {
      const { error } = schema.query.validate(req.query);
      if (error) {
        errors.push({ field: 'query', message: error.details[0].message });
      }
    }

    // 验证路径参数
    if (schema.params) {
      const { error } = schema.params.validate(req.params);
      if (error) {
        errors.push({ field: 'params', message: error.details[0].message });
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        code: 400,
        message: 'Validation failed',
        errors
      });
    }

    next();
  };
};

module.exports = validate;
