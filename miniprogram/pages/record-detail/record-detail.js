const api = require('../../utils/api.js');
const app = getApp();

const DEFAULT_LEVELS = [
  { score: 12, emotion: '极乐&宁静', color: '#FF1493', side: 'positive' },
  { score: 11, emotion: '欢快', color: '#FF33CC', side: 'positive' },
  { score: 10, emotion: '快乐&喜悦', color: '#CC66FF', side: 'positive' },
  { score: 9, emotion: '感恩', color: '#9933CC', side: 'positive' },
  { score: 8, emotion: '欣赏&肯定', color: '#663399', side: 'positive' },
  { score: 7, emotion: '激情', color: '#9933FF', side: 'positive' },
  { score: 6, emotion: '热情', color: '#3366CC', side: 'positive' },
  { score: 5, emotion: '兴奋', color: '#6699CC', side: 'positive' },
  { score: 4, emotion: '正面期望', color: '#99BBE6', side: 'positive' },
  { score: 3, emotion: '乐观', color: '#559922', side: 'positive' },
  { score: 2, emotion: '充满希望', color: '#77BB44', side: 'positive' },
  { score: 1, emotion: '感兴趣', color: '#BBE6BB', side: 'positive' },
  { score: 0, emotion: '被动接纳', color: '#DDDDDD', side: 'neutral' },
  { score: -1, emotion: '无趣', color: '#CCCC66', side: 'negative' },
  { score: -2, emotion: '怀疑', color: '#BBBB33', side: 'negative' },
  { score: -3, emotion: '悲观', color: '#FFFF00', side: 'negative' },
  { score: -4, emotion: '沮丧', color: '#FFEE66', side: 'negative' },
  { score: -5, emotion: '泄气', color: '#FFCC33', side: 'negative' },
  { score: -6, emotion: '失望', color: '#CC9900', side: 'negative' },
  { score: -7, emotion: '愤怒', color: '#DD9900', side: 'negative' },
  { score: -8, emotion: '仇恨&内疚', color: '#FF6600', side: 'negative' },
  { score: -9, emotion: '复仇', color: '#CC4400', side: 'negative' },
  { score: -10, emotion: '悲痛', color: '#BB2200', side: 'negative' },
  { score: -11, emotion: '绝望', color: '#FF0000', side: 'negative' },
  { score: -12, emotion: '恐惧&压抑', color: '#CC0000', side: 'negative' }
];

Page({
  data: {
    levels: [],
    score: 0,
    emotionName: '被动接纳',
    emotionColor: '#DDDDDD',
    trigger: '',
    eventImage: '',
    bodySensations: [],
    selectedBodySensations: [],
    activities: [],
    selectedActivity: '',
    socialSettings: [],
    selectedSocial: '',
    location: '',
    thought: '',
    belief: '',
    value: '',
    pastExperience: '',
    submitting: false
  },

  onLoad() {
    this.loadEmotions();
    this.setData({ emotionName: this.getEmotionByScore(0).emotion });
  },

  async loadEmotions() {
    try {
      const res = await api.getEmotions();
      if (res.success && res.data && res.data.levels) {
        this.setData({
          levels: res.data.levels,
          bodySensations: res.data.bodySensations,
          activities: res.data.activities,
          socialSettings: res.data.socialSettings
        });
      }
    } catch (e) {
      this.setData({
        levels: DEFAULT_LEVELS,
        bodySensations: ['胸口紧','心慌','心跳加速','呼吸急促','手心出汗','胃部翻涌','喉咙堵','肩膀紧绷','面部发热','四肢沉重','身体发冷','头晕','全身无力','身体轻盈','胸口温暖','面部放松','浑身充满力量','身体舒展','没有明显感觉'],
        activities: ['工作中','开会','学习','休息','吃饭','运动','社交','独处','通勤','做家务','看手机','睡觉前','刚起床','刷社交媒体','购物','照顾他人'],
        socialSettings: ['独自一人','和家人','和伴侣','和朋友','和同事','和领导','和陌生人','在一群人中','在线社交']
      });
    }
    this.updateEmotionDisplay();
  },

  getEmotionByScore(score) {
    const levels = this.data.levels.length > 0 ? this.data.levels : DEFAULT_LEVELS;
    return levels.find(l => l.score === score) || DEFAULT_LEVELS.find(l => l.score === 0);
  },

  onScoreChange(e) {
    this.setData({ score: e.detail.value }, () => this.updateEmotionDisplay());
  },

  updateEmotionDisplay() {
    const emo = this.getEmotionByScore(this.data.score);
    this.setData({
      emotionName: emo.emotion,
      emotionColor: emo.color
    });
  },

  onTriggerInput(e) {
    this.setData({ trigger: e.detail.value });
  },

  chooseImage() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempPath = res.tempFiles[0].tempFilePath;
        wx.getFileSystemManager().readFile({
          filePath: tempPath,
          encoding: 'base64',
          success: (fileRes) => {
            const base64 = `data:image/jpeg;base64,${fileRes.data}`;
            this.setData({ eventImage: base64 });
          },
          fail: () => {
            wx.showToast({ title: '图片读取失败', icon: 'none' });
          }
        });
      }
    });
  },

  removeImage() {
    this.setData({ eventImage: '' });
  },

  toggleBodySensation(e) {
    const s = e.currentTarget.dataset.sensation;
    let selected = [...this.data.selectedBodySensations];
    const idx = selected.indexOf(s);
    if (idx > -1) selected.splice(idx, 1);
    else selected.push(s);
    this.setData({ selectedBodySensations: selected });
  },

  onActivityChange(e) {
    this.setData({ selectedActivity: this.data.activities[e.detail.value] });
  },

  onSocialChange(e) {
    this.setData({ selectedSocial: this.data.socialSettings[e.detail.value] });
  },

  onLocationInput(e) { this.setData({ location: e.detail.value }); },
  onThoughtInput(e) { this.setData({ thought: e.detail.value }); },
  onBeliefInput(e) { this.setData({ belief: e.detail.value }); },
  onValueInput(e) { this.setData({ value: e.detail.value }); },
  onPastExperienceInput(e) { this.setData({ pastExperience: e.detail.value }); },

  async submit() {
    if (this.data.submitting) return;
    this.setData({ submitting: true });

    try {
      const res = await api.createRecord({
        score: this.data.score,
        trigger: this.data.trigger,
        eventImage: this.data.eventImage,
        bodySensations: this.data.selectedBodySensations,
        activity: this.data.selectedActivity,
        socialSetting: this.data.selectedSocial,
        location: this.data.location,
        thought: this.data.thought,
        belief: this.data.belief,
        value: this.data.value,
        pastExperience: this.data.pastExperience
      });

      if (res.success) {
        wx.showToast({ title: '记录成功', icon: 'success' });
        setTimeout(() => wx.navigateBack(), 1500);
      } else {
        wx.showToast({ title: res.message || '记录失败', icon: 'none' });
      }
    } catch (e) {
      wx.showToast({ title: '记录失败，请重试', icon: 'none' });
    }

    this.setData({ submitting: false });
  }
});
