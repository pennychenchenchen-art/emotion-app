// pages/index/index.js - 课程列表首页
const api = require('../../utils/api.js');

Page({
  data: {
    courses: [],
    loading: true,
    errorMsg: ''
  },

  onLoad() {
    this.loadCourses();
  },

  onPullDownRefresh() {
    this.loadCourses();
  },

  loadCourses() {
    this.setData({ loading: true, errorMsg: '' });
    api.getCourses()
      .then(res => {
        this.setData({
          courses: res.data || [],
          loading: false
        });
        wx.stopPullDownRefresh();
      })
      .catch(err => {
        this.setData({
          loading: false,
          errorMsg: '加载失败，请检查网络或后端服务'
        });
        wx.stopPullDownRefresh();
      });
  },

  goToCourse(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/pages/course-detail/course-detail?id=' + id
    });
  }
});
