const express = require('express');
const router = express.Router();
const { read } = require('../utils/dataStore');
const { generateDay7Report, generateDay14Report, generateDay21Report } = require('./reportGenerators');

// ============ 工具函数 ============

function getTimeSlot(timestamp) {
  const h = new Date(timestamp).getHours();
  if (h < 6) return '凌晨';
  if (h < 12) return '上午';
  if (h < 14) return '中午';
  if (h < 18) return '下午';
  if (h < 22) return '晚上';
  return '深夜';
}

function getDateStr(timestamp) {
  return new Date(timestamp).toISOString().split('T')[0];
}

function countBy(arr, keyFn) {
  const map = {};
  arr.forEach(item => {
    const key = keyFn(item);
    map[key] = (map[key] || 0) + 1;
  });
  return map;
}

function topN(obj, n) {
  return Object.entries(obj)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([key, count]) => ({ key, count }));
}

function getWeekStart(date, weekOffset = 0) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (weekOffset * 7);
  const start = new Date(d.setDate(diff));
  start.setHours(0, 0, 0, 0);
  return start.toISOString().split('T')[0];
}

function getWeekEnd(weekStart) {
  const start = new Date(weekStart);
  const end = new Date(start.getTime() + 6 * 86400000);
  return end.toISOString().split('T')[0];
}

function getWeekRecords(records, weekOffset = 0) {
  const start = getWeekStart(new Date(), weekOffset);
  const end = getWeekEnd(start) + 'T23:59:59.999Z';
  return records.filter(r => r.timestamp >= start && r.timestamp <= end);
}

// ============ 总览统计 ============
router.get('/overview', (req, res) => {
  const userId = req.query.userId || 'default';
  const records = read('records').filter(r => r.userId === userId);

  if (records.length === 0) {
    return res.json({
      success: true,
      data: { total: 0, message: '还没有记录，开始你的第一次情绪觉察吧' }
    });
  }

  const emotionDist = countBy(records, r => r.emotion);
  const avgScore = (records.reduce((s, r) => s + (r.score || 0), 0) / records.length).toFixed(1);
  const positiveCount = records.filter(r => r.score > 0).length;
  const negativeCount = records.filter(r => r.score < 0).length;
  const neutralCount = records.filter(r => r.score === 0).length;

  const sevenDaysAgo = new Date(Date.now() - 7 * 86400000);
  const recent = records.filter(r => new Date(r.timestamp) >= sevenDaysAgo);
  const recentByDay = {};
  recent.forEach(r => {
    const d = getDateStr(r.timestamp);
    if (!recentByDay[d]) recentByDay[d] = { count: 0, totalScore: 0 };
    recentByDay[d].count++;
    recentByDay[d].totalScore += r.score;
  });

  res.json({
    success: true,
    data: {
      total: records.length,
      recentCount: recent.length,
      avgScore: parseFloat(avgScore),
      positiveCount,
      negativeCount,
      neutralCount,
      topEmotions: topN(emotionDist, 5),
      recentTrend: Object.entries(recentByDay)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([date, info]) => ({
          date,
          count: info.count,
          avgScore: parseFloat((info.totalScore / info.count).toFixed(1))
        }))
    }
  });
});

// ============ 每周总结 ============
router.get('/weekly', (req, res) => {
  const userId = req.query.userId || 'default';
  const weekOffset = parseInt(req.query.weekOffset || '0', 10);
  const records = read('records').filter(r => r.userId === userId);
  const weeklyRecords = getWeekRecords(records, weekOffset);

  const weekStart = getWeekStart(new Date(), weekOffset);
  const weekEnd = getWeekEnd(weekStart);

  if (weeklyRecords.length === 0) {
    return res.json({
      success: true,
      data: { weekStart, weekEnd, recordCount: 0, message: '这一周还没有记录，继续觉察吧' }
    });
  }

  const avgScore = (weeklyRecords.reduce((s, r) => s + r.score, 0) / weeklyRecords.length).toFixed(1);
  const highest = weeklyRecords.reduce((max, r) => r.score > max.score ? r : max, weeklyRecords[0]);
  const lowest = weeklyRecords.reduce((min, r) => r.score < min.score ? r : min, weeklyRecords[0]);
  const positiveCount = weeklyRecords.filter(r => r.score > 0).length;
  const negativeCount = weeklyRecords.filter(r => r.score < 0).length;
  const neutralCount = weeklyRecords.filter(r => r.score === 0).length;

  const dailyMap = {};
  const weekdayNames = ['日', '一', '二', '三', '四', '五', '六'];
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];
    dailyMap[dateStr] = { date: dateStr, weekday: weekdayNames[d.getDay()], records: [] };
  }
  weeklyRecords.forEach(r => {
    const d = getDateStr(r.timestamp);
    if (dailyMap[d]) dailyMap[d].records.push(r);
  });

  const dailyStats = Object.values(dailyMap).map(day => {
    if (day.records.length === 0) {
      return { ...day, avgScore: null, highScore: null, lowScore: null };
    }
    const scores = day.records.map(r => r.score);
    return {
      ...day,
      avgScore: parseFloat((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)),
      highScore: Math.max(...scores),
      lowScore: Math.min(...scores)
    };
  });

  const triggerWords = {};
  weeklyRecords.filter(r => r.trigger).forEach(r => {
    r.trigger.split(/[，。！？\s,!?]+/).filter(w => w.length >= 2).forEach(w => {
      triggerWords[w] = (triggerWords[w] || 0) + 1;
    });
  });

  const triggerSentences = weeklyRecords
    .filter(r => r.trigger)
    .map(r => r.trigger)
    .reduce((map, trigger) => {
      map[trigger] = (map[trigger] || 0) + 1;
      return map;
    }, {});

  const topTriggers = topN(triggerSentences, 5).map(t => ({
    ...t,
    relatedRecords: weeklyRecords.filter(r => r.trigger === t.key).map(r => ({
      id: r.id, score: r.score, emotion: r.emotion, timestamp: r.timestamp
    }))
  }));

  const beliefs = [...new Set(weeklyRecords.filter(r => r.belief).map(r => r.belief))];
  const values = [...new Set(weeklyRecords.filter(r => r.value).map(r => r.value))];
  const pastExperiences = [...new Set(weeklyRecords.filter(r => r.pastExperience).map(r => r.pastExperience))];

  const summary = generateWeeklySummary(weeklyRecords, dailyStats, topTriggers);

  res.json({
    success: true,
    data: {
      weekStart, weekEnd, recordCount: weeklyRecords.length,
      avgScore: parseFloat(avgScore),
      highest: { score: highest.score, emotion: highest.emotion, trigger: highest.trigger },
      lowest: { score: lowest.score, emotion: lowest.emotion, trigger: lowest.trigger },
      positiveCount, negativeCount, neutralCount, dailyStats,
      topTriggers, triggerKeywords: topN(triggerWords, 8),
      beliefs, values, pastExperiences, summary
    }
  });
});

function generateWeeklySummary(records, dailyStats, topTriggers) {
  const positiveDays = dailyStats.filter(d => d.avgScore !== null && d.avgScore > 0).length;
  const negativeDays = dailyStats.filter(d => d.avgScore !== null && d.avgScore < 0).length;
  const avgScore = parseFloat((records.reduce((s, r) => s + r.score, 0) / records.length).toFixed(1));

  let tone = '';
  if (avgScore >= 4) tone = '这周整体情绪能量较高，你处于比较扩张和创造的状态。';
  else if (avgScore >= 1) tone = '这周整体情绪偏正面，但仍有起伏。';
  else if (avgScore >= -1) tone = '这周情绪整体中性，波澜不惊，也可能是一种潜在的疲惫或麻木。';
  else if (avgScore >= -4) tone = '这周情绪整体偏负面，有不少收缩和防御的时刻。';
  else tone = '这周情绪能量较低，你可能经历了很多压力和挑战。';

  let pattern = '';
  if (positiveDays > negativeDays) {
    pattern = `${positiveDays} 天的情绪偏正面，说明你的生活中存在稳定滋养你的资源。`;
  } else if (negativeDays > positiveDays) {
    pattern = `${negativeDays} 天的情绪偏负面，这些日子里可能有一些反复出现的触发因素。`;
  } else {
    pattern = '正负情绪天数相当，你的情绪起伏比较明显。';
  }

  let triggerInsight = '';
  if (topTriggers.length > 0) {
    const top = topTriggers[0];
    triggerInsight = `本周最频繁出现的触发事件是「${top.key}」（${top.count} 次），这值得你停下来想一想：这个事件反复触碰到了你的什么信念或过往经历？`;
  }

  return { tone, pattern, triggerInsight, reflection: '下周可以带着这份觉察继续记录：当类似事件再次出现时，你能否比上周更早一点觉察到那个"自动反应"？' };
}

// ============ 模式分析 ============
router.get('/patterns', (req, res) => {
  const userId = req.query.userId || 'default';
  const records = read('records').filter(r => r.userId === userId);

  if (records.length < 3) {
    return res.json({
      success: true,
      data: { message: '至少需要3条记录才能进行模式分析，继续记录吧', patterns: null }
    });
  }

  const timeSlotPatterns = {};
  records.forEach(r => {
    const slot = getTimeSlot(r.timestamp);
    if (!timeSlotPatterns[slot]) timeSlotPatterns[slot] = {};
    timeSlotPatterns[slot][r.emotion] = (timeSlotPatterns[slot][r.emotion] || 0) + 1;
  });

  const activityPatterns = {};
  records.forEach(r => {
    if (r.activity) {
      if (!activityPatterns[r.activity]) activityPatterns[r.activity] = {};
      activityPatterns[r.activity][r.emotion] = (activityPatterns[r.activity][r.emotion] || 0) + 1;
    }
  });

  const triggerFreq = {};
  records.forEach(r => { if (r.trigger) triggerFreq[r.trigger] = (triggerFreq[r.trigger] || 0) + 1; });

  const bodyPatterns = {};
  records.forEach(r => {
    (r.bodySensations || []).forEach(s => { bodyPatterns[s] = (bodyPatterns[s] || 0) + 1; });
  });

  const sortedByTime = [...records].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  const scoreTrend = sortedByTime.map(r => ({ emotion: r.emotion, score: r.score, date: getDateStr(r.timestamp) }));

  const emotionContexts = {};
  records.forEach(r => {
    if (!emotionContexts[r.emotion]) emotionContexts[r.emotion] = [];
    emotionContexts[r.emotion].push({
      activity: r.activity, socialSetting: r.socialSetting, trigger: r.trigger,
      bodySensations: r.bodySensations, thought: r.thought,
      belief: r.belief, value: r.value, pastExperience: r.pastExperience
    });
  });

  res.json({
    success: true,
    data: {
      totalRecords: records.length, timeSlotPatterns, activityPatterns,
      topTriggers: topN(triggerFreq, 5), topBodySensations: topN(bodyPatterns, 5),
      scoreTrend,
      emotionContexts: Object.fromEntries(
        Object.entries(emotionContexts).map(([emo, ctxs]) => [emo, { count: ctxs.length, contexts: ctxs.slice(0, 5) }])
      )
    }
  });
});

// ============ 分阶段报告 ============
router.get('/report/:day', (req, res) => {
  const userId = req.query.userId || 'default';
  const day = parseInt(req.params.day);
  const records = read('records').filter(r => r.userId === userId);

  if (records.length === 0) {
    return res.json({ success: false, message: '还没有记录数据' });
  }

  const emotionDist = countBy(records, r => r.emotion);
  const sideDist = countBy(records, r => r.side || 'neutral');
  const topEmotions = topN(emotionDist, 3);
  const topSide = topN(sideDist, 1)[0];
  const avgScore = (records.reduce((s, r) => s + (r.score || 0), 0) / records.length).toFixed(1);

  const slotEmotions = {};
  records.forEach(r => {
    const slot = getTimeSlot(r.timestamp);
    if (!slotEmotions[slot]) slotEmotions[slot] = {};
    slotEmotions[slot][r.emotion] = (slotEmotions[slot][r.emotion] || 0) + 1;
  });
  const topSlot = Object.entries(slotEmotions)
    .map(([slot, emos]) => ({ slot, total: Object.values(emos).reduce((a, b) => a + b, 0) }))
    .sort((a, b) => b.total - a.total)[0];

  const activityEmotions = {};
  records.forEach(r => {
    if (r.activity) {
      if (!activityEmotions[r.activity]) activityEmotions[r.activity] = [];
      activityEmotions[r.activity].push(r.emotion);
    }
  });

  const triggerFreq = countBy(records.filter(r => r.trigger), r => r.trigger);
  const topTrigger = topN(triggerFreq, 1)[0];

  const bodyFreq = {};
  records.forEach(r => { (r.bodySensations || []).forEach(s => { bodyFreq[s] = (bodyFreq[s] || 0) + 1; }); });
  const topBody = topN(bodyFreq, 1)[0];

  const allBeliefs = records.filter(r => r.belief).map(r => r.belief);
  const allValues = records.filter(r => r.value).map(r => r.value);
  const allPastExperiences = records.filter(r => r.pastExperience).map(r => r.pastExperience);

  let report = {};
  const ctx = { topEmotions, topSide, avgScore, topSlot, topTrigger, topBody, activityEmotions, allBeliefs, allValues, allPastExperiences };

  if (day === 7) report = generateDay7Report(records, ctx);
  else if (day === 14) report = generateDay14Report(records, ctx);
  else if (day === 21) report = generateDay21Report(records, ctx);
  else return res.json({ success: false, message: '报告仅在 第7天、第14天、第21天 生成' });

  res.json({ success: true, data: { day, recordsCount: records.length, ...report } });
});

module.exports = router;
