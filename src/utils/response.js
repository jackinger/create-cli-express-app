/**
 * 统一响应格式工具
 */
class ResponseUtil {
  /**
   * 成功响应
   * @param {object} res - Express Response 对象
   * @param {object} data - 返回数据
   * @param {string} message - 成功消息
   * @param {number} code - 状态码
   */
  static success(res, data = null, message = 'Operation executed successfully', code = 200) {
    return res.status(code).json({
      success: true,
      code,
      message,
      data,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * 错误响应
   * @param {object} res - Express Response 对象
   * @param {string} message - 错误消息
   * @param {number} code - 状态码
   * @param {object} errors - 详细错误信息
   */
  static error(res, message = 'Operation failed', code = 500, errors = null) {
    const response = {
      success: false,
      code,
      message,
      timestamp: new Date().toISOString()
    };
    if (errors) {
      response.errors = errors;
    }
    return res.status(code).json(response);
  }

  /**
   * 分页响应
   * @param {object} res - Express Response 对象
   * @param {Array} data - 数据列表
   * @param {object} pagination - 分页信息
   */
  static paginate(res, data, pagination) {
    return res.status(200).json({
      success: true,
      code: 200,
      message: 'Operation executed successfully',
      data,
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        total: pagination.total,
        totalPages: Math.ceil(pagination.total / pagination.limit)
      },
      timestamp: new Date().toISOString()
    });
  }
}

module.exports = ResponseUtil;
