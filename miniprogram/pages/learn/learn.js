const api = require('../../utils/api.js');

Page({
  data: {
    courses: [],
    loading: true
  },

  onShow() {
    this.loadCourses();
  },

  async loadCourses() {
    try {
      const res = await api.getCourses();
      if (res.success) {
        this.setData({ courses: res.data });
      }
    } catch (e) {
      console.error('loadCourses', e);
    }
    this.setData({ loading: false });
  },

  goCourse(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/course-detail/course-detail?id=${id}` });
  }
});
