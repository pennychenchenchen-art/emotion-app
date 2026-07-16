// pages/course-detail/course-detail.js - 课程详情页
const api = require('../../utils/api.js');

Page({
  data: {
    course: null,
    currentChapter: 0,
    loading: true,
    errorMsg: '',
    showExercise: false
  },

  onLoad(options) {
    if (options.id) {
      this.loadCourse(options.id);
    }
  },

  loadCourse(id) {
    this.setData({ loading: true, errorMsg: '' });
    api.getCourseDetail(id)
      .then(res => {
        this.setData({
          course: res.data,
          loading: false
        });
      })
      .catch(err => {
        this.setData({
          loading: false,
          errorMsg: '课程加载失败'
        });
      });
  },

  // 切换章节
  switchChapter(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({
      currentChapter: index,
      showExercise: false
    });
  },

  // 上一章
  prevChapter() {
    if (this.data.currentChapter > 0) {
      this.setData({
        currentChapter: this.data.currentChapter - 1,
        showExercise: false
      });
    }
  },

  // 下一章
  nextChapter() {
    const course = this.data.course;
    if (this.data.currentChapter < course.chapters.length - 1) {
      this.setData({
        currentChapter: this.data.currentChapter + 1,
        showExercise: false
      });
    } else {
      wx.showToast({
        title: '已是最后一节',
        icon: 'none'
      });
    }
  },

  // 切换练习显示
  toggleExercise() {
    this.setData({
      showExercise: !this.data.showExercise
    });
  }
});
