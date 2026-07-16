const api = require('../../utils/api.js');

Page({
  data: {
    day: 7,
    report: null,
    loading: true
  },

  onLoad(options) {
    if (options.day) {
      this.setData({ day: parseInt(options.day) });
    }
  },

  onShow() {
    this.loadReport();
  },

  async loadReport() {
    this.setData({ loading: true });
    try {
      const res = await api.getReport(this.data.day);
      if (res.success) {
        this.setData({ report: res.data });
      } else {
        wx.showToast({ title: res.message || '报告生成失败', icon: 'none' });
      }
    } catch (e) {
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
    this.setData({ loading: false });
  }
});
