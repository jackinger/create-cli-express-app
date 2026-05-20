/**
 * 日期时间格式化工具
 */
class DateUtil {
  /**
   * 格式化日期为 YYYY-MM-DD
   * @param {Date|string} date
   */
  static formatDate(date) {
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  }

  /**
   * 格式化时间为 HH:mm:ss
   * @param {Date|string} date
   */
  static formatTime(date) {
    const d = new Date(date);
    return d.toTimeString().split(' ')[0];
  }

  /**
   * 格式化为完整日期时间
   * @param {Date|string} date
   */
  static formatDateTime(date) {
    return new Date(date).toISOString();
  }

  /**
   * 获取相对时间
   * @param {Date|string} date
   */
  static fromNow(date) {
    const now = new Date();
    const target = new Date(date);
    const diff = now - target;

    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days} day(s) ago`;
    if (hours > 0) return `${hours} hour(s) ago`;
    if (minutes > 0) return `${minutes} minute(s) ago`;
    return `${seconds} second(s) ago`;
  }
}

module.exports = DateUtil;
