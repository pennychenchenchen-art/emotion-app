// pages/mood/mood.js - 情绪记录页
const api = require('../../utils/api.js');
const app = getApp();

// 情绪选项
const EMOTIONS = [
  { value: '平静', emoji: '😌', color: '#00B894' },
  { value: '开心', emoji: '😄', color: '#FDCB6E' },
  { value: '兴奋', emoji: '🤩', color: '#E17055' },
  { value: '感恩', emoji: '🥰', color: '#FD79A8' },
  { value: '焦虑', emoji: '😰', color: '#0984E3' },
  { value: '沮丧', emoji: '😔', color: '#636E72' },
  { value: '愤怒', emoji: '😠', color: '#D63031' },
  { value: '疲惫', emoji: '😮‍💨', color: '#B2BEC3' },
  { value: '迷茫', emoji: '🤔', color: '#A29BFE' },
  { value: '羞愧', emoji: '😳', color: '#FDCB6E' }
];

Page({
  data: {
    emotions: EMOTIONS,
    selectedEmotion: '',
    selectedEmoji: '',
    selectedColor: '',
    intensity: 5,
    note: '',
    trigger: '',
    records: [],
    stats: null,
    showHistory: false,
    submitting: false
  },

  onLoad() {
    const userInfo = app.globalData.userInfo;
    this.setData({ userId: userInfo ? userInfo.id : 'default' });
    this.loadStats();
  },

  onShow() {
    this.loadStats();
  },

  // 选择情绪
  selectEmotion(e) {
    const { value, emoji, color } = e.currentTarget.dataset;
    this.setData({
      selectedEmotion: value,
      selectedEmoji: emoji,
      selectedColor: color
    });
  },

  // 调整强度
  changeIntensity(e) {
    this.setData({ intensity: e.detail.value });
  },

  // 输入笔记
  inputNote(e) {
    this.setData({ note: e.detail.value });
  },

  // 输入触发因素
  inputTrigger(e) {
    this.setData({ trigger: e.detail.value });
  },

  // 提交记录
  submitMood() {
    if (!this.data.selectedEmotion) {
      wx.showToast({ title: '请先选择一个情绪', icon: 'none' });
      return;
    }

    this.setData({ submitting: true });

    api.recordMood({
      userId: this.data.userId,
      emotion: this.data.selectedEmotion,
      intensity: this.data.intensity,
      note: this.data.note,
      trigger: this.data.trigger
    }).then(res => {
      wx.showToast({ title: '记录成功', icon: 'success' });
      this.setData({
        selectedEmotion: '',
        selectedEmoji: '',
        note: '',
        trigger: '',
        intensity: 5,
        submitting: false
      });
      this.loadStats();
    }).catch(err => {
      this.setData({ submitting: false });
      wx.showToast({ title: '记录失败，请重试', icon: 'none' });
    });
  },

  // 加载统计
  loadStats() {
    api.getMoodStats(this.data.userId)
      .then(res => {
        this.setData({ stats: res.data });
      })
      .catch(() => {});
  },

  // 切换历史记录显示
  toggleHistory() {
    if (!this.data.showHistory) {
      this.loadRecords();
    }
    this.setData({ showHistory: !this.data.showHistory });
  },

  // 加载历史记录
  loadRecords() {
    api.getMoodRecords(this.data.userId)
      .then(res => {
        this.setData({ records: (res.data || []).reverse() });
      })
      .catch(() => {});
  }
});
