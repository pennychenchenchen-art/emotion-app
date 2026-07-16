// pages/profile/profile.js - 个人中心
const api = require('../../utils/api.js');
const app = getApp();

Page({
  data: {
    userInfo: null,
    showLogin: false,
    loginMode: 'login', // 'login' or 'register'
    username: '',
    password: '',
    nickname: '',
    submitting: false
  },

  onLoad() {
    this.checkLogin();
  },

  onShow() {
    this.checkLogin();
  },

  checkLogin() {
    const userInfo = app.globalData.userInfo;
    this.setData({ userInfo });
  },

  // 打开登录界面
  openLogin() {
    this.setData({ showLogin: true, loginMode: 'login' });
  },

  // 切换登录/注册
  switchMode() {
    this.setData({
      loginMode: this.data.loginMode === 'login' ? 'register' : 'login'
    });
  },

  // 输入
  inputUsername(e) {
    this.setData({ username: e.detail.value });
  },

  inputPassword(e) {
    this.setData({ password: e.detail.value });
  },

  inputNickname(e) {
    this.setData({ nickname: e.detail.value });
  },

  // 提交登录/注册
  submitAuth() {
    if (!this.data.username || !this.data.password) {
      wx.showToast({ title: '请填写用户名和密码', icon: 'none' });
      return;
    }

    this.setData({ submitting: true });

    const mode = this.data.loginMode;
    const data = {
      username: this.data.username,
      password: this.data.password
    };

    if (mode === 'register') {
      data.nickname = this.data.nickname || this.data.username;
    }

    const apiCall = mode === 'login' ? api.login(data) : api.register(data);

    apiCall.then(res => {
      if (res.success) {
        app.saveUserInfo(res.data);
        this.setData({
          userInfo: res.data,
          showLogin: false,
          submitting: false,
          username: '',
          password: '',
          nickname: ''
        });
        wx.showToast({
          title: mode === 'login' ? '登录成功' : '注册成功',
          icon: 'success'
        });
      }
    }).catch(err => {
      this.setData({ submitting: false });
      wx.showToast({
        title: (err && err.message) || '操作失败',
        icon: 'none'
      });
    });
  },

  // 退出登录
  logout() {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          app.clearUserInfo();
          this.setData({ userInfo: null });
          wx.showToast({ title: '已退出', icon: 'none' });
        }
      }
    });
  },

  // 检查后端连接
  checkBackend() {
    wx.showLoading({ title: '检测中...' });
    api.healthCheck()
      .then(res => {
        wx.hideLoading();
        wx.showToast({
          title: '后端连接正常 ✓',
          icon: 'none'
        });
      })
      .catch(err => {
        wx.hideLoading();
        wx.showToast({
          title: '后端连接失败 ✗',
          icon: 'none'
        });
      });
  }
});
