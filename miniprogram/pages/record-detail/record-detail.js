const api = require('../../utils/api.js');
const app = getApp();

Page({
  data: {
    families: [],
    selectedFamily: null,
    selectedEmotion: '',
    intensity: 5,
    trigger: '',
    bodySensations: [],
    selectedBodySensations: [],
    activities: [],
    selectedActivity: '',
    socialSettings: [],
    selectedSocial: '',
    location: '',
    thought: '',
    submitting: false,
    familyIndex: -1
  },

  onLoad() {
    this.loadEmotions();
  },

  async loadEmotions() {
    try {
      const res = await api.getEmotions();
      if (res.success && res.data) {
        this.setData({
          families: res.data.families,
          bodySensations: res.data.bodySensations,
          activities: res.data.activities,
          socialSettings: res.data.socialSettings
        });
      }
    } catch (e) {
      // 离线兜底数据
      this.setData({
        families: [
          { name: '恐惧', color: '#6C5CE7', icon: '😰', emotions: ['不安','担忧','焦虑','紧张','害怕','恐惧','惊恐','恐慌'] },
          { name: '愤怒', color: '#E17055', icon: '😤', emotions: ['烦躁','恼怒','不满','委屈','愤慨','愤怒','暴怒','狂怒'] },
          { name: '悲伤', color: '#0984E3', icon: '😢', emotions: ['失落','沮丧','难过','低落','悲伤','哀痛','绝望','空洞'] },
          { name: '喜悦', color: '#00B894', icon: '😊', emotions: ['平静','满足','开心','愉快','高兴','兴奋','狂喜','陶醉'] },
          { name: '羞耻', color: '#FDCB6E', icon: '😳', emotions: ['尴尬','不好意思','羞愧','愧疚','自责','羞耻','无地自容'] },
          { name: '惊讶', color: '#00CEC9', icon: '😲', emotions: ['意外','惊讶','震惊','困惑','茫然','不可思议'] }
        ],
        bodySensations: ['胸口紧','心慌','心跳加速','呼吸急促','手心出汗','胃部翻涌','喉咙堵','肩膀紧绷','面部发热','四肢沉重','身体发冷','头晕','全身无力','身体轻盈','胸口温暖','没有明显感觉'],
        activities: ['工作中','开会','学习','休息','吃饭','运动','社交','独处','通勤','做家务','看手机','睡觉前','刚起床'],
        socialSettings: ['独自一人','和家人','和伴侣','和朋友','和同事','和领导','和陌生人','在一群人中']
      });
    }
  },

  selectFamily(e) {
    const idx = e.currentTarget.dataset.idx;
    const fam = this.data.families[idx];
    this.setData({
      familyIndex: idx,
      selectedFamily: fam,
      selectedEmotion: ''
    });
  },

  selectEmotion(e) {
    this.setData({ selectedEmotion: e.currentTarget.dataset.emotion });
  },

  onIntensityChange(e) {
    this.setData({ intensity: e.detail.value });
  },

  onTriggerInput(e) {
    this.setData({ trigger: e.detail.value });
  },

  toggleBodySensation(e) {
    const s = e.currentTarget.dataset.sensation;
    let selected = [...this.data.selectedBodySensations];
    const idx = selected.indexOf(s);
    if (idx > -1) {
      selected.splice(idx, 1);
    } else {
      selected.push(s);
    }
    this.setData({ selectedBodySensations: selected });
  },

  onActivityChange(e) {
    this.setData({ selectedActivity: this.data.activities[e.detail.value] });
  },

  onSocialChange(e) {
    this.setData({ selectedSocial: this.data.socialSettings[e.detail.value] });
  },

  onLocationInput(e) {
    this.setData({ location: e.detail.value });
  },

  onThoughtInput(e) {
    this.setData({ thought: e.detail.value });
  },

  async submit() {
    if (!this.data.selectedEmotion) {
      wx.showToast({ title: '请选择情绪', icon: 'none' });
      return;
    }

    this.setData({ submitting: true });

    try {
      const res = await api.createRecord({
        emotion: this.data.selectedEmotion,
        intensity: this.data.intensity,
        trigger: this.data.trigger,
        bodySensations: this.data.selectedBodySensations,
        activity: this.data.selectedActivity,
        socialSetting: this.data.selectedSocial,
        location: this.data.location,
        thought: this.data.thought
      });

      if (res.success) {
        wx.showToast({ title: '记录成功', icon: 'success' });
        setTimeout(() => wx.navigateBack(), 1500);
      }
    } catch (e) {
      wx.showToast({ title: '记录失败，请重试', icon: 'none' });
    }

    this.setData({ submitting: false });
  }
});
