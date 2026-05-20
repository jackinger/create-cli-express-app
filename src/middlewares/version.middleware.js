/**
 * API 版本控制中间件
 * 支持 Header、Query、URL 三种版本指定方式
 */

const API_VERSIONS = ['v1', 'v2'];
const DEFAULT_VERSION = 'v1';

/**
 * 从请求中提取 API 版本
 * 优先级：Header > Query > URL
 */
function getApiVersion(req) {
  // 方式一：从 Header 获取
  // Accept: application/vnd.myapp.v1+json
  const acceptHeader = req.headers.accept || '';
  const matchAccept = acceptHeader.match(/vnd\.myapp\.([\w.]+)/i);
  if (matchAccept) {
    return matchAccept[1].split('+')[0];
  }

  // 方式二：从 Header X-API-Version 获取
  if (req.headers['x-api-version']) {
    return req.headers['x-api-version'];
  }

  // 方式三：从 Query 获取
  // GET /api/v1/users?api_version=v2
  if (req.query.api_version) {
    return req.query.api_version;
  }

  // 方式四：从 URL 路径提取（默认方式）
  // GET /api/v1/users
  const urlMatch = req.originalUrl.match(/\/api\/([\w.]+)\//);
  if (urlMatch) {
    return urlMatch[1];
  }

  return DEFAULT_VERSION;
}

/**
 * 版本控制中间件
 * 验证请求的 API 版本，并将版本信息挂载到 req.apiVersion
 */
function versionMiddleware(req, res, next) {
  const version = getApiVersion(req);
  const cleanVersion = version.replace(/\.[\w.]+$/, '').toLowerCase();

  // 验证版本是否支持
  if (!API_VERSIONS.includes(cleanVersion)) {
    return res.status(400).json({
      success: false,
      code: 'INVALID_API_VERSION',
      message: `不支持的 API 版本: ${version}`,
      supportedVersions: API_VERSIONS,
      timestamp: new Date().toISOString()
    });
  }

  // 将版本信息挂载到请求对象
  req.apiVersion = cleanVersion;
  req.rawApiVersion = version;

  next();
}

/**
 * 获取版本化的路由处理器
 * 根据请求版本返回对应的路由模块
 */
function versionRouter(req, res, next) {
  const version = req.apiVersion;
  const routeKey = `v${version.replace('v', '')}`;

  // 尝试加载对应版本的控制器
  const controllerPath = req.controllerPath;
  if (controllerPath && req.controllerVersions) {
    const versionedController = req.controllerVersions[routeKey];
    if (versionedController) {
      req.controller = versionedController;
    }
  }

  next();
}

/**
 * 创建带版本约束的路由配置
 * @param {Object} routes - 版本路由映射 { v1: Router1, v2: Router2 }
 */
function createVersionedRouter(routes) {
  return versionedRouter;

  function versionedRouter(req, res, next) {
    const version = req.apiVersion;
    const router = routes[version];

    if (!router) {
      return res.status(404).json({
        success: false,
        code: 'VERSION_NOT_FOUND',
        message: `API 版本 ${version} 的路由未定义`,
        supportedVersions: Object.keys(routes)
      });
    }

    // 使用对应版本的路由处理
    router.handle(req, res, next);
  }
}

/**
 * 获取当前支持的 API 版本列表
 */
function getSupportedVersions() {
  return [...API_VERSIONS];
}

/**
 * 获取默认版本
 */
function getDefaultVersion() {
  return DEFAULT_VERSION;
}

module.exports = {
  versionMiddleware,
  versionRouter,
  createVersionedRouter,
  getSupportedVersions,
  getDefaultVersion,
  API_VERSIONS,
  getApiVersion
};
