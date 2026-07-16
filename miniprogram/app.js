// app.js - 小程序入口
App({
  // ★★★ 在这里填写你的 Railway 公网域名 ★★★
  BASE_URL: 'https://emotion-app-production.up.railway.app',

  // 全局数据
  globalData: {
    userInfo: null,
    token: null
  },

  onLaunch() {
    // 检查本地存储中是否有登录信息
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      this.globalData.userInfo = userInfo;
    }
  },

  // 保存用户信息
  saveUserInfo(userInfo) {
    this.globalData.userInfo = userInfo;
    wx.setStorageSync('userInfo', userInfo);
  },

  // 清除用户信息
  clearUserInfo() {
    this.globalData.userInfo = null;
    wx.removeStorageSync('userInfo');
  }
});
