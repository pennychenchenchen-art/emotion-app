const express = require('express');
const router = express.Router();
const { read, write, getEmotionByScore } = require('../utils/dataStore');

// 创建情绪记录
router.post('/', (req, res) => {
  const {
    userId = 'default',
    score = 0,
    trigger = '',
    eventImage = '',
    bodySensations = [],
    activity = '',
    socialSetting = '',
    location = '',
    thought = '',
    belief = '',
    value = '',
    pastExperience = ''
  } = req.body;

  const scoreNum = parseInt(score, 10);
  if (isNaN(scoreNum) || scoreNum < -12 || scoreNum > 12) {
    return res.status(400).json({ success: false, message: '情绪分数需要在 -12 到 +12 之间' });
  }

  const emoInfo = getEmotionByScore(scoreNum);
  const records = read('records');

  const newRecord = {
    id: Date.now().toString(),
    userId,
    score: scoreNum,
    emotion: emoInfo.emotion,
    side: emoInfo.side,
    color: emoInfo.color,
    trigger,
    eventImage,
    bodySensations,
    activity,
    socialSetting,
    location,
    thought,
    belief,
    value,
    pastExperience,
    timestamp: new Date().toISOString()
  };

  records.push(newRecord);
  write('records', records);

  res.json({ success: true, data: newRecord });
});

// 获取用户所有记录（支持日期筛选）
router.get('/', (req, res) => {
  const userId = req.query.userId || 'default';
  const startDate = req.query.startDate;
  const endDate = req.query.endDate;

  let records = read('records').filter(r => r.userId === userId);

  if (startDate) {
    records = records.filter(r => r.timestamp >= startDate);
  }
  if (endDate) {
    records = records.filter(r => r.timestamp <= endDate);
  }

  records.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  res.json({ success: true, data: records });
});

// 获取今日记录
router.get('/today', (req, res) => {
  const userId = req.query.userId || 'default';
  const today = new Date().toISOString().split('T')[0];

  const records = read('records')
    .filter(r => r.userId === userId && r.timestamp.startsWith(today))
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  res.json({ success: true, data: records, count: records.length });
});

// 删除记录
router.delete('/:id', (req, res) => {
  const userId = req.query.userId || 'default';
  const records = read('records');
  const idx = records.findIndex(r => r.id === req.params.id && r.userId === userId);

  if (idx === -1) {
    return res.status(404).json({ success: false, message: '记录不存在' });
  }

  records.splice(idx, 1);
  write('records', records);
  res.json({ success: true, message: '已删除' });
});

module.exports = router;
