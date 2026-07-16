const express = require('express');
const router = express.Router();
const { read } = require('../utils/dataStore');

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
  const familyDist = countBy(records, r => r.emotionFamily);
  const avgIntensity = (records.reduce((s, r) => s + (r.intensity || 5), 0) / records.length).toFixed(1);

  // 最近7天趋势
  const sevenDaysAgo = new Date(Date.now() - 7 * 86400000);
  const recent = records.filter(r => new Date(r.timestamp) >= sevenDaysAgo);
  const recentByDay = {};
  recent.forEach(r => {
    const d = getDateStr(r.timestamp);
    if (!recentByDay[d]) recentByDay[d] = { count: 0, emotions: [] };
    recentByDay[d].count++;
    recentByDay[d].emotions.push(r.emotion);
  });

  res.json({
    success: true,
    data: {
      total: records.length,
      recentCount: recent.length,
      avgIntensity: parseFloat(avgIntensity),
      topEmotions: topN(emotionDist, 5),
      familyDistribution: familyDist,
      recentTrend: Object.entries(recentByDay)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([date, info]) => ({ date, ...info }))
    }
  });
});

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

  // 1. 时间模式：什么时间段容易出什么情绪
  const timeSlotPatterns = {};
  records.forEach(r => {
    const slot = getTimeSlot(r.timestamp);
    if (!timeSlotPatterns[slot]) timeSlotPatterns[slot] = {};
    timeSlotPatterns[slot][r.emotion] = (timeSlotPatterns[slot][r.emotion] || 0) + 1;
  });

  // 2. 情境模式：什么活动/社交场景下容易出什么情绪
  const activityPatterns = {};
  records.forEach(r => {
    if (r.activity) {
      if (!activityPatterns[r.activity]) activityPatterns[r.activity] = {};
      activityPatterns[r.activity][r.emotion] = (activityPatterns[r.activity][r.emotion] || 0) + 1;
    }
  });

  // 3. 触发因素聚类
  const triggerFreq = {};
  records.forEach(r => {
    if (r.trigger) {
      triggerFreq[r.trigger] = (triggerFreq[r.trigger] || 0) + 1;
    }
  });

  // 4. 身体感受模式
  const bodyPatterns = {};
  records.forEach(r => {
    (r.bodySensations || []).forEach(s => {
      bodyPatterns[s] = (bodyPatterns[s] || 0) + 1;
    });
  });

  // 5. 情绪强度趋势
  const sortedByTime = [...records].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  const intensityTrend = sortedByTime.map(r => ({
    emotion: r.emotion,
    intensity: r.intensity,
    date: getDateStr(r.timestamp)
  }));

  // 6. 高频情绪的典型场景
  const emotionContexts = {};
  records.forEach(r => {
    if (!emotionContexts[r.emotion]) emotionContexts[r.emotion] = [];
    emotionContexts[r.emotion].push({
      activity: r.activity,
      socialSetting: r.socialSetting,
      trigger: r.trigger,
      bodySensations: r.bodySensations,
      thought: r.thought
    });
  });

  res.json({
    success: true,
    data: {
      totalRecords: records.length,
      timeSlotPatterns,
      activityPatterns,
      topTriggers: topN(triggerFreq, 5),
      topBodySensations: topN(bodyPatterns, 5),
      intensityTrend,
      emotionContexts: Object.fromEntries(
        Object.entries(emotionContexts).map(([emo, ctxs]) => [
          emo,
          { count: ctxs.length, contexts: ctxs.slice(0, 5) }
        ])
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
  const familyDist = countBy(records, r => r.emotionFamily);
  const topEmotions = topN(emotionDist, 3);
  const topFamily = topN(familyDist, 1)[0];
  const avgIntensity = (records.reduce((s, r) => s + (r.intensity || 5), 0) / records.length).toFixed(1);

  // 时间段模式
  const slotEmotions = {};
  records.forEach(r => {
    const slot = getTimeSlot(r.timestamp);
    if (!slotEmotions[slot]) slotEmotions[slot] = {};
    slotEmotions[slot][r.emotion] = (slotEmotions[slot][r.emotion] || 0) + 1;
  });

  // 最频繁时间段
  const topSlot = Object.entries(slotEmotions)
    .map(([slot, emos]) => ({ slot, total: Object.values(emos).reduce((a, b) => a + b, 0) }))
    .sort((a, b) => b.total - a.total)[0];

  // 活动模式
  const activityEmotions = {};
  records.forEach(r => {
    if (r.activity) {
      if (!activityEmotions[r.activity]) activityEmotions[r.activity] = [];
      activityEmotions[r.activity].push(r.emotion);
    }
  });

  // 触发因素
  const triggerFreq = countBy(records.filter(r => r.trigger), r => r.trigger);
  const topTrigger = topN(triggerFreq, 1)[0];

  // 身体感受
  const bodyFreq = {};
  records.forEach(r => {
    (r.bodySensations || []).forEach(s => { bodyFreq[s] = (bodyFreq[s] || 0) + 1; });
  });
  const topBody = topN(bodyFreq, 1)[0];

  let report = {};

  if (day === 7) {
    report = generateDay7Report(records, {
      topEmotions, topFamily, avgIntensity, topSlot, topTrigger, topBody, activityEmotions
    });
  } else if (day === 14) {
    report = generateDay14Report(records, {
      topEmotions, topFamily, avgIntensity, topSlot, topTrigger, topBody, activityEmotions, emotionDist
    });
  } else if (day === 21) {
    report = generateDay21Report(records, {
      topEmotions, topFamily, avgIntensity, topSlot, topTrigger, topBody, activityEmotions, emotionDist
    });
  } else {
    return res.json({ success: false, message: '报告仅在 第7天、第14天、第21天 生成' });
  }

  res.json({ success: true, data: { day, recordsCount: records.length, ...report } });
});

// ============ 报告生成器 ============

function generateDay7Report(records, d) {
  const top1 = d.topEmotions[0] || { key: '未知', count: 0 };
  const top2 = d.topEmotions[1] || { key: '', count: 0 };
  const top3 = d.topEmotions[2] || { key: '', count: 0 };

  // 找出top情绪的典型场景
  const topEmotionRecords = records.filter(r => r.emotion === top1.key);
  const commonActivity = topN(
    countBy(topEmotionRecords.filter(r => r.activity), r => r.activity), 1
  )[0];

  return {
    title: '第7天 · 情绪模式初探',
    subtitle: '你开始看见自己的情绪轮廓',
    sections: [
      {
        type: 'summary',
        title: '过去7天概览',
        content: `过去7天，你共记录了 ${records.length} 次情绪体验。你最常出现的情绪是「${top1.key}」（${top1.count}次）${top2.key ? `，其次是「${top2.key}」（${top2.count}次）` : ''}。情绪平均强度为 ${d.avgIntensity} 分（满分10分）。`
      },
      {
        type: 'pattern',
        title: '情绪与时间的关联',
        content: d.topSlot
          ? `你的情绪最容易在「${d.topSlot.slot}」浮现。这可能意味着这个时间段对你有特殊的意义——也许是能量低谷，也许是外部压力集中的时刻。`
          : '数据不足，继续记录以发现时间模式。'
      },
      {
        type: 'pattern',
        title: '情绪与场景的关联',
        content: commonActivity
          ? `当你「${commonActivity.key}」时，「${top1.key}」最容易出现。这个场景似乎是你情绪的触发场域。`
          : '继续记录活动场景以发现情境模式。'
      },
      {
        type: 'body',
        title: '身体的信号',
        content: d.topBody
          ? `你的身体最常以「${d.topBody.key}」来传递情绪信号。身体是情绪的锚点，学会感知它，你就拥有了情绪的「早期预警系统」。`
          : '记录更多身体感受以发现身体模式。'
      },
      {
        type: 'reflection',
        title: '第7天觉察问句',
        content: `看着这些数据，问自己：\n\n• 「${top1.key}」这个情绪，它在保护你什么？\n• 如果这个情绪是一个信使，它在试图告诉你什么？\n• 这个情绪是你真正想要的反应，还是一种自动模式？`
      }
    ]
  };
}

function generateDay14Report(records, d) {
  const top1 = d.topEmotions[0] || { key: '未知', count: 0 };
  const familyName = d.topFamily ? d.topFamily.key : '未知';

  // 分析触发因素中的关键词，尝试找出信念假设
  const triggers = records.filter(r => r.trigger).map(r => r.trigger);
  const thoughts = records.filter(r => r.thought).map(r => r.thought);

  // 活动与情绪的关联
  const activityEntries = Object.entries(d.activityEmotions)
    .map(([activity, emotions]) => ({
      activity,
      emotions,
      topEmotion: topN(countBy(emotions, e => e), 1)[0]
    }))
    .sort((a, b) => b.emotions.length - a.emotions.length)
    .slice(0, 3);

  // 信念假设生成
  const beliefHypotheses = generateBeliefHypotheses(records, d);

  return {
    title: '第14天 · 行为模式与信念假设',
    subtitle: '从情绪表面，潜入信念深处',
    sections: [
      {
        type: 'summary',
        title: '14天情绪画像',
        content: `14天记录 ${records.length} 次。主导情绪家族是「${familyName}」，核心情绪「${top1.key}」出现 ${top1.count} 次。平均强度 ${d.avgIntensity} 分。`
      },
      {
        type: 'pattern',
        title: '你的行为模式',
        content: activityEntries.length > 0
          ? activityEntries.map(a =>
              `当你在「${a.activity}」时，最常出现「${a.topEmotion ? a.topEmotion.key : '混合情绪'}」。`
            ).join('\n')
          : '继续记录以发现行为模式。'
      },
      {
        type: 'pattern',
        title: '触发因素的共性',
        content: d.topTrigger
          ? `你最常的触发因素是「${d.topTrigger.key}」。这不是偶然——反复出现的触发因素背后，往往藏着一个未被满足的需求或一个根深蒂固的信念。`
          : '记录更多触发因素以发现共性。'
      },
      {
        type: 'insight',
        title: '信念假设',
        content: beliefHypotheses.length > 0
          ? beliefHypotheses.map((b, i) => `${i + 1}. ${b}`).join('\n\n')
          : '继续记录，系统将在第21天给出更完整的信念分析。'
      },
      {
        type: 'reflection',
        title: '第14天觉察问句',
        content: `• 这些反复出现的情绪模式，如果是一部电影，它的剧本是什么？\n• 在这些模式背后，你认为自己「应该是」一个什么样的人？\n• 如果有一个信念在驱动这一切，它可能是：\n  "我必须____，否则____"\n\n试着填一填这个句子。`
      }
    ]
  };
}

function generateDay21Report(records, d) {
  const top1 = d.topEmotions[0] || { key: '未知', count: 0 };
  const top2 = d.topEmotions[1] || { key: '', count: 0 };
  const familyName = d.topFamily ? d.topFamily.key : '未知';

  const beliefHypotheses = generateBeliefHypotheses(records, d);
  const fearHypotheses = generateFearHypotheses(records, d);

  // 情绪强度变化趋势
  const sorted = [...records].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  const firstHalf = sorted.slice(0, Math.floor(sorted.length / 2));
  const secondHalf = sorted.slice(Math.floor(sorted.length / 2));
  const firstAvg = firstHalf.reduce((s, r) => s + r.intensity, 0) / (firstHalf.length || 1);
  const secondAvg = secondHalf.reduce((s, r) => s + r.intensity, 0) / (secondHalf.length || 1);
  const trendDesc = secondAvg < firstAvg
    ? '情绪强度在下降——你可能在变得更加觉察，情绪不再那么容易"绑架"你。'
    : '情绪强度保持稳定或上升——这很正常，觉察本身会先让情绪变得更鲜明，然后才会趋于平稳。';

  return {
    title: '第21天 · 完整信念报告',
    subtitle: '21天的觉察，看见那个驱动你的底层程序',
    sections: [
      {
        type: 'summary',
        title: '21天旅程回顾',
        content: `21天，${records.length} 次记录。主导情绪家族「${familyName}」，核心情绪「${top1.key}」${top2.key ? `与「${top2.key}」` : ''}。${trendDesc}`
      },
      {
        type: 'belief',
        title: '你的底层信念',
        content: beliefHypotheses.length > 0
          ? `通过21天的情绪记录，以下信念模式反复浮现：\n\n${beliefHypotheses.map((b, i) => `${i + 1}. ${b}`).join('\n\n')}\n\n这些信念不是"事实"，而是你大脑长期运行的"假设程序"。它们可能在某个阶段保护过你，但现在可能已经不再服务于你。`
          : '虽然数据不足以做出确定判断，但请回顾你的记录，看看是否有反复出现的主题。'
      },
      {
        type: 'fear',
        title: '你的深层恐惧',
        content: fearHypotheses.length > 0
          ? fearHypotheses.map((f, i) => `${i + 1}. ${f}`).join('\n\n')
          : '深层恐惧的识别需要更长期的专业陪伴。'
      },
      {
        type: 'pattern',
        title: '你的行为模式总结',
        content: `你的情绪最常在「${d.topSlot ? d.topSlot.slot : '不确定时段'}」浮现${d.topTrigger ? `，最常见的触发因素是「${d.topTrigger.key}」` : ''}。这不是你的"问题"，而是你的"模式"——看见模式，就是改变的开始。`
      },
      {
        type: 'guide',
        title: '下一步：从看见到转化',
        content: `你已经完成了21天的情绪觉察之旅，看见了模式和信念的轮廓。但「看见」只是第一步。\n\n真正的转化发生在「实修」中——在安全的陪伴下，重新体验那些触发情绪的场景，在当下做出不同的选择，逐步重塑你的神经回路。\n\n如果你准备好走得更深，我们的实修陪跑项目可以为你提供一对一的专业支持，帮助你在真实生活中转化这些信念和模式。\n\n• 一对一情绪模式深度解析\n• 个性化实修方案设计\n• 全年陪伴式成长\n\n点击「了解实修陪跑」开启下一步旅程。`,
        action: {
          type: 'coaching',
          label: '了解实修陪跑',
          description: '一年制深度陪跑，从觉察到转化'
        }
      }
    ]
  };
}

function generateBeliefHypotheses(records, d) {
  const hypotheses = [];
  const top1 = d.topEmotions[0] || { key: '' };

  // 基于情绪家族生成信念假设
  const familyName = d.topFamily ? d.topFamily.key : '';

  if (familyName === '恐惧' || familyName === '焦虑') {
    hypotheses.push('你可能持有"我必须掌控一切才能安全"的信念。当不确定性出现时，你的情绪系统会发出警报，因为失控对你来说等于危险。');
  }
  if (familyName === '愤怒') {
    hypotheses.push('你可能持有"我的边界不被尊重"或"我应该被公平对待"的信念。当这些预期被打破时，愤怒是你保护自我边界的武器。');
  }
  if (familyName === '悲伤') {
    hypotheses.push('你可能持有"失去了某样东西（关系/认可/价值感），我就不完整"的信念。悲伤可能指向一个未完成的丧失或未被哀悼的失去。');
  }
  if (familyName === '羞耻') {
    hypotheses.push('你可能持有"真实的我不够好/不值得被爱"的信念。羞耻是最深层的情绪之一，它让你在暴露真实自我时感到不安全。');
  }

  // 基于触发因素生成
  if (d.topTrigger) {
    hypotheses.push(`反复被「${d.topTrigger.key}」触发，暗示这个情境触碰到了你的一个核心议题——可能是关于控制、认可、安全感或自我价值。`);
  }

  return hypotheses;
}

function generateFearHypotheses(records, d) {
  const fears = [];
  const familyName = d.topFamily ? d.topFamily.key : '';

  const fearMap = {
    '恐惧': '对不确定性和失控的恐惧——害怕事情不会按预期发展，害怕无法应对未知。',
    '愤怒': '对被忽视和不公平对待的恐惧——害怕自己的需求不被看见，害怕失去关系的平衡。',
    '悲伤': '对失去和分离的恐惧——害怕失去重要的人或事物，害怕面对内心的空洞。',
    '羞耻': '对被拒绝和不被爱的恐惧——害怕真实的自己暴露后会失去他人的接纳。',
    '厌恶': '对被侵入和失去自主权的恐惧——害怕自己的空间和选择被外力剥夺。'
  };

  if (fearMap[familyName]) {
    fears.push(fearMap[familyName]);
  }

  // 添加一个通用的深层恐惧
  fears.push('对"不够好"的恐惧——这可能是驱动你大部分行为的底层动力。你可能在用各种方式证明自己，但内心深处总有一个声音说"还不够"。');

  return fears;
}

module.exports = router;
