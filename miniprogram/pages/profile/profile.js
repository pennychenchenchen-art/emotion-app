const api = require('../../utils/api.js');
const app = getApp();

Page({
  data: {
    userInfo: null,
    showLogin: false,
    loginMode: 'login',
    username: '',
    password: '',
    nickname: '',
    submitting: false,
    cycle: null,
    serverConnected: false
  },

  onShow() {
    this.setData({ userInfo: app.globalData.userInfo });
    if (app.globalData.userInfo) {
      this.loadCycleStatus();
      this.checkServer();
    }
  },

  async loadCycleStatus() {
    try {
      const res = await api.getCycleStatus();
      if (res.success) {
        this.setData({ cycle: res.data });
      }
    } catch (e) {}
  },

  async checkServer() {
    try {
      await api.healthCheck();
      this.setData({ serverConnected: true });
    } catch (e) {
      this.setData({ serverConnected: false });
    }
  },

  openLogin() {
    this.setData({ showLogin: true, loginMode: 'login' });
  },

  closeLogin() {
    this.setData({ showLogin: false });
  },

  switchMode() {
    this.setData({ loginMode: this.data.loginMode === 'login' ? 'register' : 'login' });
  },

  inputUsername(e) { this.setData({ username: e.detail.value }); },
  inputPassword(e) { this.setData({ password: e.detail.value }); },
  inputNickname(e) { this.setData({ nickname: e.detail.value }); },

  async submitAuth() {
    if (!this.data.username || !this.data.password) {
      wx.showToast({ title: '请填写用户名和密码', icon: 'none' });
      return;
    }

    this.setData({ submitting: true });
    try {
      const mode = this.data.loginMode;
      const data = { username: this.data.username, password: this.data.password };
      if (mode === 'register') data.nickname = this.data.nickname || this.data.username;

      const res = mode === 'login' ? await api.login(data.username, data.password) : await api.register(data.username, data.password, data.nickname);

      if (res.success) {
        app.setUserInfo(res.data);
        this.setData({
          userInfo: res.data,
          showLogin: false,
          submitting: false,
          username: '', password: '', nickname: ''
        });
        wx.showToast({ title: mode === 'login' ? '登录成功' : '注册成功', icon: 'success' });
        this.loadCycleStatus();
        this.checkServer();
      }
    } catch (err) {
      this.setData({ submitting: false });
      wx.showToast({ title: (err && err.message) || '操作失败', icon: 'none' });
    }
  },

  logout() {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          app.clearUserInfo();
          this.setData({ userInfo: null, cycle: null });
          wx.showToast({ title: '已退出', icon: 'none' });
        }
      }
    });
  },

  async startJourney() {
    if (!app.globalData.userInfo) {
      this.openLogin();
      return;
    }

    wx.showLoading({ title: '创建订单...' });
    try {
      const res = await api.createPayment();
      if (res.success && res.data.devMode) {
        // 开发模式：直接确认
        wx.hideLoading();
        wx.showModal({
          title: '开启21天旅程',
          content: '当前为开发模式，点击确认即可开始21天情绪觉察之旅。',
          success: async (r) => {
            if (r.confirm) {
              wx.showLoading({ title: '处理中...' });
              const confirmRes = await api.devConfirmPayment(res.data.orderId);
              wx.hideLoading();
              if (confirmRes.success) {
                wx.showToast({ title: '旅程已开启', icon: 'success' });
                this.loadCycleStatus();
              }
            }
          }
        });
      }
    } catch (e) {
      wx.hideLoading();
      wx.showToast({ title: '操作失败', icon: 'none' });
    }
  },

  learnCoaching() {
    wx.showModal({
      title: '实修陪跑',
      content: '一年制深度陪跑项目，从情绪觉察走向真实转化。\n\n· 一对一情绪模式深度解析\n· 个性化实修方案设计\n· 全年陪伴式成长\n\n如需了解更多，请添加微信咨询。',
      showCancel: true,
      cancelText: '稍后再说',
      confirmText: '我感兴趣',
      success: (res) => {
        if (res.confirm) {
          wx.setClipboardData({
            data: 'emotion-coaching-wechat',
            success: () => {
              wx.showToast({ title: '微信号已复制', icon: 'none' });
            }
          });
        }
      }
    });
  }
});
