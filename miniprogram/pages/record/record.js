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
      wx.navigateTo({ url: '/pages/profile/profile' });
      return;
    }
    wx.navigateTo({ url: '/pages/record-detail/record-detail' });
  },

  startJourney() {
    if (!app.globalData.userInfo) {
      wx.navigateTo({ url: '/pages/profile/profile' });
      return;
    }
    wx.navigateTo({ url: '/pages/profile/profile' });
  },

  onPullDownRefresh() {
    this.loadCycleStatus();
    this.loadTodayRecords();
    wx.stopPullDownRefresh();
  }
});
