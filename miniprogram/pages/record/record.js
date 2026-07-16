const api = require('../../utils/api.js');
const app = getApp();

Page({
  data: {
    cycle: null,
    todayRecords: [],
    loading: true,
    hasCycle: false
  },

  onShow() {
    this.loadCycleStatus();
    this.loadTodayRecords();
  },

  async loadCycleStatus() {
    try {
      const res = await api.getCycleStatus();
      if (res.success) {
        this.setData({ cycle: res.data, hasCycle: res.data.hasCycle });
      }
    } catch (e) {
      console.error('loadCycleStatus', e);
    }
    this.setData({ loading: false });
  },

  async loadTodayRecords() {
    try {
      const res = await api.getTodayRecords();
      if (res.success) {
        this.setData({ todayRecords: res.data });
      }
    } catch (e) {
      console.error('loadTodayRecords', e);
    }
  },

  goRecord() {
    if (!app.globalData.userInfo) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      setTimeout(() => {
        wx.switchTab({ url: '/pages/profile/profile' });
      }, 800);
      return;
    }
    wx.navigateTo({ url: '/pages/record-detail/record-detail' });
  },

  startJourney() {
    if (!app.globalData.userInfo) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      setTimeout(() => {
        wx.switchTab({ url: '/pages/profile/profile' });
      }, 800);
      return;
    }
    // 已登录，直接跳到「我的」页面开始旅程
    wx.switchTab({ url: '/pages/profile/profile' });
  },

  onPullDownRefresh() {
    this.loadCycleStatus();
    this.loadTodayRecords();
    wx.stopPullDownRefresh();
  }
});
