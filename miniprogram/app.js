App({
  globalData: {
    userInfo: null,
    userId: 'default',
    baseUrl: 'https://emotion-app-production.up.railway.app'
  },

  onLaunch() {
    // 从本地存储恢复用户信息
    const stored = wx.getStorageSync('userInfo');
    if (stored) {
      this.globalData.userInfo = stored;
      this.globalData.userId = stored.id;
    }
  },

  // 保存用户信息
  setUserInfo(info) {
    this.globalData.userInfo = info;
    this.globalData.userId = info.id;
    wx.setStorageSync('userInfo', info);
  },

  // 清除用户信息
  clearUserInfo() {
    this.globalData.userInfo = null;
    this.globalData.userId = 'default';
    wx.removeStorageSync('userInfo');
  }
});
