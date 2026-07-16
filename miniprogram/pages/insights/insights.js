const api = require('../../utils/api.js');

Page({
  data: {
    loading: true,
    overview: null,
    patterns: null,
    cycle: null,
    activeReport: null,
    reportDay: 0
  },

  onShow() {
    this.loadData();
  },

  async loadData() {
    this.setData({ loading: true });
    try {
      const [overviewRes, patternsRes, cycleRes] = await Promise.all([
        api.getOverview().catch(() => ({ success: false })),
        api.getPatterns().catch(() => ({ success: false })),
        api.getCycleStatus().catch(() => ({ success: false }))
      ]);

      this.setData({
        overview: overviewRes.success ? overviewRes.data : null,
        patterns: patternsRes.success ? patternsRes.data : null,
        cycle: cycleRes.success ? cycleRes.data : null,
        loading: false
      });
    } catch (e) {
      this.setData({ loading: false });
    }
  },

  goRecord() {
    wx.switchTab({ url: '/pages/record/record' });
  },

  goWeeklySummary() {
    wx.navigateTo({ url: '/pages/weekly-summary/weekly-summary?weekOffset=0' });
  },

  async viewReport(e) {
    const day = e.currentTarget.dataset.day;
    const unlocked = e.currentTarget.dataset.unlocked;

    if (!unlocked) {
      wx.showToast({ title: `第${day}天解锁`, icon: 'none' });
      return;
    }

    wx.navigateTo({ url: `/pages/report/report?day=${day}` });
  },

  onPullDownRefresh() {
    this.loadData();
    wx.stopPullDownRefresh();
  }
});
