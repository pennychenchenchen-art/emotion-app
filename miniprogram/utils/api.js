// utils/api.js - API 请求封装

const app = getApp();

// 通用请求方法
function request(url, method = 'GET', data = {}) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: app.BASE_URL + url,
      method: method,
      data: data,
      header: {
        'Content-Type': 'application/json'
      },
      success(res) {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data);
        } else {
          reject(res.data || { message: '请求失败' });
        }
      },
      fail(err) {
        reject(err);
      }
    });
  });
}

// API 接口
const api = {
  // 课程
  getCourses() {
    return request('/api/courses');
  },

  getCourseDetail(id) {
    return request('/api/courses/' + id);
  },

  // 情绪记录
  getMoodRecords(userId) {
    return request('/api/mood?userId=' + (userId || 'default'));
  },

  recordMood(data) {
    return request('/api/mood', 'POST', data);
  },

  getMoodStats(userId) {
    return request('/api/mood/stats?userId=' + (userId || 'default'));
  },

  // 用户
  register(data) {
    return request('/api/users/register', 'POST', data);
  },

  login(data) {
    return request('/api/users/login', 'POST', data);
  },

  // 健康检查
  healthCheck() {
    return request('/api/health');
  }
};

module.exports = api;
