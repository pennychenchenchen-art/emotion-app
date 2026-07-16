const api = require('../../utils/api.js');
const app = getApp();

Page({
  data: {
    weekOffset: 0,
    loading: false,
    summary: null,
    hasData: false,
    canvasWidth: 0,
    canvasHeight: 240
  },

  onLoad(options) {
    const offset = parseInt(options.weekOffset || '0', 10);
    this.setData({ weekOffset: offset });
    this.loadSummary();
  },

  async loadSummary() {
    this.setData({ loading: true });
    try {
      const res = await api.getWeeklySummary(this.data.weekOffset);
      if (res.success && res.data) {
        const hasData = (res.data.recordCount || 0) > 0;
        this.setData({ summary: res.data, hasData, loading: false }, () => {
          if (hasData) this.drawWaveChart();
        });
      }
    } catch (e) {
      this.setData({ loading: false });
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  prevWeek() {
    this.setData({ weekOffset: this.data.weekOffset - 1 }, () => this.loadSummary());
  },

  nextWeek() {
    this.setData({ weekOffset: this.data.weekOffset + 1 }, () => this.loadSummary());
  },

  drawWaveChart() {
    const query = wx.createSelectorQuery().in(this);
    query.select('#waveCanvas').fields({ node: true, size: true }).exec((res) => {
      if (!res[0]) return;
      const canvas = res[0].node;
      const ctx = canvas.getContext('2d');
      const dpr = wx.getSystemInfoSync().pixelRatio;
      const width = res[0].width;
      const height = res[0].height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);

      this.setData({ canvasWidth: width });

      const padding = { top: 30, bottom: 40, left: 40, right: 20 };
      const chartW = width - padding.left - padding.right;
      const chartH = height - padding.top - padding.bottom;
      const dailyStats = this.data.summary.dailyStats;

      // 清空
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);

      // 网格线
      ctx.strokeStyle = '#F0F0F0';
      ctx.lineWidth = 1;
      [-12, -6, 0, 6, 12].forEach(score => {
        const y = padding.top + chartH - ((score + 12) / 24) * chartH;
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(width - padding.right, y);
        ctx.stroke();
      });

      // 坐标轴标签
      ctx.fillStyle = '#999';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'right';
      [-12, -6, 0, 6, 12].forEach(score => {
        const y = padding.top + chartH - ((score + 12) / 24) * chartH + 3;
        ctx.fillText(score.toString(), padding.left - 8, y);
      });

      // 零线
      ctx.strokeStyle = '#DDD';
      ctx.lineWidth = 2;
      const zeroY = padding.top + chartH - (0.5 * chartH);
      ctx.beginPath();
      ctx.moveTo(padding.left, zeroY);
      ctx.lineTo(width - padding.right, zeroY);
      ctx.stroke();

      // 数据点
      const points = dailyStats.map((day, idx) => {
        const x = padding.left + (idx / 6) * chartW;
        const y = day.avgScore === null ? null : padding.top + chartH - ((day.avgScore + 12) / 24) * chartH;
        return { x, y, score: day.avgScore, weekday: day.weekday, date: day.date };
      }).filter(p => p.y !== null);

      if (points.length === 0) return;

      // 填充区域渐变
      const gradient = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartH);
      gradient.addColorStop(0, 'rgba(255, 20, 147, 0.2)');
      gradient.addColorStop(0.5, 'rgba(200, 200, 200, 0.1)');
      gradient.addColorStop(1, 'rgba(204, 0, 0, 0.2)');

      // 填充区域
      ctx.beginPath();
      ctx.moveTo(points[0].x, zeroY);
      points.forEach(p => ctx.lineTo(p.x, p.y));
      ctx.lineTo(points[points.length - 1].x, zeroY);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();

      // 波线
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      points.forEach(p => ctx.lineTo(p.x, p.y));
      ctx.strokeStyle = '#6C5CE7';
      ctx.lineWidth = 3;
      ctx.stroke();

      // 数据点
      points.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = p.score > 0 ? '#FF1493' : p.score < 0 ? '#CC0000' : '#999';
        ctx.fill();
        ctx.strokeStyle = '#FFF';
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      // 星期标签
      ctx.fillStyle = '#666';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      dailyStats.forEach((day, idx) => {
        const x = padding.left + (idx / 6) * chartW;
        ctx.fillText(day.weekday, x, height - 12);
      });
    });
  }
});
