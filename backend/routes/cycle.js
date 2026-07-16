const express = require('express');
const router = express.Router();
const { read, write } = require('../utils/dataStore');

// 获取用户当前周期状态
router.get('/status', (req, res) => {
  const userId = req.query.userId || 'default';
  const cycles = read('cycles').filter(c => c.userId === userId);

  if (cycles.length === 0) {
    return res.json({
      success: true,
      data: { hasCycle: false, message: '尚未开始21天旅程' }
    });
  }

  const current = cycles.find(c => c.status === 'active') || cycles[cycles.length - 1];

  if (current.status === 'active') {
    const start = new Date(current.startDate);
    const now = new Date();
    const dayDiff = Math.floor((now - start) / 86400000) + 1;
    current.currentDay = Math.min(dayDiff, 21);

    if (dayDiff > 21) {
      current.status = 'completed';
      write('cycles', read('cycles'));
    }
  }

  // 获取记录数
  const records = read('records').filter(r => r.userId === userId);

  res.json({
    success: true,
    data: {
      hasCycle: true,
      cycleId: current.id,
      startDate: current.startDate,
      endDate: current.endDate,
      currentDay: current.currentDay,
      status: current.status,
      paid: current.paid,
      totalRecords: records.length,
      recordsThisCycle: records.filter(r => r.timestamp >= current.startDate).length,
      milestones: [7, 14, 21].map(day => ({
        day,
        label: day === 7 ? '情绪模式初探' : day === 14 ? '行为模式与信念假设' : '完整信念报告',
        unlocked: current.currentDay >= day
      }))
    }
  });
});

// 开始21天周期
router.post('/start', (req, res) => {
  const { userId = 'default', paymentId } = req.body;
  const cycles = read('cycles');

  // 检查是否已有进行中的周期
  const existing = cycles.find(c => c.userId === userId && c.status === 'active');
  if (existing) {
    return res.json({ success: false, message: '已有进行中的21天周期', data: existing });
  }

  const startDate = new Date().toISOString();
  const endDate = new Date(Date.now() + 21 * 86400000).toISOString();

  const newCycle = {
    id: `cycle_${Date.now()}`,
    userId,
    startDate,
    endDate,
    currentDay: 1,
    status: 'active',
    paid: !!paymentId,
    paymentId: paymentId || null,
    createdAt: startDate
  };

  cycles.push(newCycle);
  write('cycles', cycles);

  res.json({ success: true, data: newCycle });
});

// 获取历史周期
router.get('/history', (req, res) => {
  const userId = req.query.userId || 'default';
  const cycles = read('cycles')
    .filter(c => c.userId === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.json({ success: true, data: cycles });
});

module.exports = router;
