-- PostgreSQL 初始化脚本
-- 此目录下的 .sql 文件会在容器首次启动时自动执行

-- 启用 UUID 扩展 (可选)
-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 设置默认时区
-- SET timezone = 'Asia/Shanghai';

-- 示例：创建自定义函数
-- CREATE OR REPLACE FUNCTION update_updated_at_column()
-- RETURNS TRIGGER AS $$
-- BEGIN
--     NEW.updated_at = NOW();
--     RETURN NEW;
-- END;
-- $$ language 'plpgsql';
