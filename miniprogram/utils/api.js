const app = getApp();
const BASE_URL = app.globalData.baseUrl;

function request(path, method = 'GET', data = {}) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${BASE_URL}/api${path}`,
      method,
      data,
      header: { 'Content-Type': 'application/json' },
      success(res) {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data);
        } else {
          reject(res.data);
        }
      },
      fail(err) {
        reject(err);
      }
    });
  });
}

module.exports = {
  // 情绪记录
  createRecord(data) {
    data.userId = app.globalData.userId;
    return request('/records', 'POST', data);
  },
  getRecords(startDate, endDate) {
    let path = `/records?userId=${app.globalData.userId}`;
    if (startDate) path += `&startDate=${startDate}`;
    if (endDate) path += `&endDate=${endDate}`;
    return request(path);
  },
  getTodayRecords() {
    return request(`/records/today?userId=${app.globalData.userId}`);
  },
  deleteRecord(id) {
    return request(`/records/${id}?userId=${app.globalData.userId}`, 'DELETE');
  },

  // 模式分析
  getOverview() {
    return request(`/analysis/overview?userId=${app.globalData.userId}`);
  },
  getPatterns() {
    return request(`/analysis/patterns?userId=${app.globalData.userId}`);
  },
  getReport(day) {
    return request(`/analysis/report/${day}?userId=${app.globalData.userId}`);
  },
  getWeeklySummary(weekOffset = 0) {
    return request(`/analysis/weekly?userId=${app.globalData.userId}&weekOffset=${weekOffset}`);
  },

  // 21天周期
  getCycleStatus() {
    return request(`/cycle/status?userId=${app.globalData.userId}`);
  },
  startCycle(paymentId) {
    return request('/cycle/start', 'POST', {
      userId: app.globalData.userId,
      paymentId
    });
  },

  // 支付
  createPayment() {
    return request('/payment/create', 'POST', {
      userId: app.globalData.userId
    });
  },
  devConfirmPayment(orderId) {
    return request(`/payment/dev-confirm/${orderId}`, 'POST');
  },

  // 情绪词汇库
  getEmotions() {
    return request('/emotions');
  },

  // 课程
  getCourses() {
    return request('/courses');
  },
  getCourse(id) {
    return request(`/courses/${id}`);
  },

  // 用户
  register(username, password, nickname) {
    return request('/users/register', 'POST', { username, password, nickname });
  },
  login(username, password) {
    return request('/users/login', 'POST', { username, password });
  },

  // 健康检查
  healthCheck() {
    return request('/health');
  }
};
