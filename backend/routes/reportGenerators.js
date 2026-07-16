// 分阶段报告生成器

function countBy(arr, keyFn) {
  const map = {};
  arr.forEach(item => { const key = keyFn(item); map[key] = (map[key] || 0) + 1; });
  return map;
}

function topN(obj, n) {
  return Object.entries(obj)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([key, count]) => ({ key, count }));
}

function sideText(side) {
  if (side === 'positive') return '偏多';
  if (side === 'negative') return '偏多';
  return '偏中性';
}

function generateDay7Report(records, d) {
  const top1 = d.topEmotions[0] || { key: '未知', count: 0 };
  const top2 = d.topEmotions[1] || { key: '', count: 0 };
  const topEmotionRecords = records.filter(r => r.emotion === top1.key);
  const commonActivity = topN(countBy(topEmotionRecords.filter(r => r.activity), r => r.activity), 1)[0];

  return {
    title: '第7天 · 情绪模式初探',
    subtitle: '你开始看见自己的情绪轮廓',
    sections: [
      {
        type: 'summary',
        title: '过去7天概览',
        content: `过去7天，你共记录了 ${records.length} 次情绪体验。你最常出现的情绪是「${top1.key}」（${top1.count}次）${top2.key ? `，其次是「${top2.key}」（${top2.count}次）` : ''}。情绪平均能量为 ${d.avgScore} 分（范围 -12 到 +12）。你的情绪整体能量${sideText(d.topSide ? d.topSide.key : '')}。`
      },
      {
        type: 'pattern',
        title: '情绪与时间的关联',
        content: d.topSlot ? `你的情绪最容易在「${d.topSlot.slot}」浮现。这可能意味着这个时间段对你有特殊的意义——也许是能量低谷，也许是外部压力集中的时刻。` : '数据不足，继续记录以发现时间模式。'
      },
      {
        type: 'pattern',
        title: '情绪与场景的关联',
        content: commonActivity ? `当你「${commonActivity.key}」时，「${top1.key}」最容易出现。这个场景似乎是你情绪的触发场域。` : '继续记录活动场景以发现情境模式。'
      },
      {
        type: 'body',
        title: '身体的信号',
        content: d.topBody ? `你的身体最常以「${d.topBody.key}」来传递情绪信号。身体是情绪的锚点，学会感知它，你就拥有了情绪的「早期预警系统」。` : '记录更多身体感受以发现身体模式。'
      },
      {
        type: 'belief',
        title: '你记录的信念线索',
        content: d.allBeliefs.length > 0 ? `你在记录中提到了这些信念：\n${d.allBeliefs.slice(0, 5).map(b => `• ${b}`).join('\n')}\n\n它们可能是理解你情绪模式的关键线索。` : '记录时尝试填写"信念"一栏，系统会帮你追踪反复出现的信念模式。'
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
  const activityEntries = Object.entries(d.activityEmotions)
    .map(([activity, emotions]) => ({ activity, emotions, topEmotion: topN(countBy(emotions, e => e), 1)[0] }))
    .sort((a, b) => b.emotions.length - a.emotions.length)
    .slice(0, 3);

  const beliefHypotheses = generateBeliefHypotheses(records, d);

  return {
    title: '第14天 · 行为模式与信念假设',
    subtitle: '从情绪表面，潜入信念深处',
    sections: [
      {
        type: 'summary',
        title: '14天情绪画像',
        content: `14天记录 ${records.length} 次。核心情绪「${top1.key}」出现 ${top1.count} 次。平均情绪能量 ${d.avgScore} 分。`
      },
      {
        type: 'pattern',
        title: '你的行为模式',
        content: activityEntries.length > 0 ? activityEntries.map(a => `当你在「${a.activity}」时，最常出现「${a.topEmotion ? a.topEmotion.key : '混合情绪'}」。`).join('\n') : '继续记录以发现行为模式。'
      },
      {
        type: 'pattern',
        title: '触发因素的共性',
        content: d.topTrigger ? `你最常的触发因素是「${d.topTrigger.key}」。这不是偶然——反复出现的触发因素背后，往往藏着一个未被满足的需求或一个根深蒂固的信念。` : '记录更多触发因素以发现共性。'
      },
      {
        type: 'belief',
        title: '你记录的信念与价值观',
        content: d.allBeliefs.length > 0 || d.allValues.length > 0
          ? `信念：\n${d.allBeliefs.slice(0, 5).map(b => `• ${b}`).join('\n')}${d.allValues.length > 0 ? `\n\n价值观：\n${d.allValues.slice(0, 5).map(v => `• ${v}`).join('\n')}` : ''}\n\n这些内隐规则正在塑造你的情绪反应。`
          : '继续填写信念和价值观字段，它们会帮助你理解情绪的底层驱动。'
      },
      {
        type: 'insight',
        title: '信念假设',
        content: beliefHypotheses.length > 0 ? beliefHypotheses.map((b, i) => `${i + 1}. ${b}`).join('\n\n') : '继续记录，系统将在第21天给出更完整的信念分析。'
      },
      {
        type: 'reflection',
        title: '第14天觉察问句',
        content: '• 这些反复出现的情绪模式，如果是一部电影，它的剧本是什么？\n• 在这些模式背后，你认为自己「应该是」一个什么样的人？\n• 如果有一个信念在驱动这一切，它可能是：\n  "我必须____，否则____"\n\n试着填一填这个句子。'
      }
    ]
  };
}

function generateDay21Report(records, d) {
  const top1 = d.topEmotions[0] || { key: '未知', count: 0 };
  const top2 = d.topEmotions[1] || { key: '', count: 0 };
  const beliefHypotheses = generateBeliefHypotheses(records, d);
  const fearHypotheses = generateFearHypotheses(records, d);

  const sorted = [...records].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  const firstHalf = sorted.slice(0, Math.floor(sorted.length / 2));
  const secondHalf = sorted.slice(Math.floor(sorted.length / 2));
  const firstAvg = firstHalf.reduce((s, r) => s + r.score, 0) / (firstHalf.length || 1);
  const secondAvg = secondHalf.reduce((s, r) => s + r.score, 0) / (secondHalf.length || 1);
  const trendDesc = secondAvg < firstAvg
    ? '情绪能量在下降——你可能在变得更加觉察，情绪不再那么容易"绑架"你。'
    : '情绪能量保持稳定或上升——这很正常，觉察本身会先让情绪变得更鲜明，然后才会趋于平稳。';

  return {
    title: '第21天 · 完整信念报告',
    subtitle: '21天的觉察，看见那个驱动你的底层程序',
    sections: [
      {
        type: 'summary',
        title: '21天旅程回顾',
        content: `21天，${records.length} 次记录。核心情绪「${top1.key}」${top2.key ? `与「${top2.key}」` : ''}。${trendDesc}`
      },
      {
        type: 'belief',
        title: '你的底层信念',
        content: beliefHypotheses.length > 0
          ? `通过21天的情绪记录，以下信念模式反复浮现：\n\n${beliefHypotheses.map((b, i) => `${i + 1}. ${b}`).join('\n\n')}\n\n这些信念不是"事实"，而是你大脑长期运行的"假设程序"。它们可能在某个阶段保护过你，但现在可能已经不再服务于你。`
          : '虽然数据不足以做出确定判断，但请回顾你的记录，看看是否有反复出现的主题。'
      },
      {
        type: 'value',
        title: '你重视的价值观',
        content: d.allValues.length > 0 ? `你在记录中反复提及这些价值：\n${d.allValues.slice(0, 5).map(v => `• ${v}`).join('\n')}\n\n情绪往往是因为这些你看重的东西被触碰、被威胁或被满足。` : '尝试在记录中填写"价值观"字段，这会让报告更深入。'
      },
      {
        type: 'experience',
        title: '过往经历的回响',
        content: d.allPastExperiences.length > 0 ? `你记录中与过去相关的线索：\n${d.allPastExperiences.slice(0, 5).map(e => `• ${e}`).join('\n')}\n\n现在的情绪反应，很可能是过去某些经历在当下的重演。` : '记录过往经历能帮助你理解情绪反应的深层来源。'
      },
      {
        type: 'fear',
        title: '你的深层恐惧',
        content: fearHypotheses.length > 0 ? fearHypotheses.map((f, i) => `${i + 1}. ${f}`).join('\n\n') : '深层恐惧的识别需要更长期的专业陪伴。'
      },
      {
        type: 'pattern',
        title: '你的行为模式总结',
        content: `你的情绪最常在「${d.topSlot ? d.topSlot.slot : '不确定时段'}」浮现${d.topTrigger ? `，最常见的触发因素是「${d.topTrigger.key}」` : ''}。这不是你的"问题"，而是你的"模式"——看见模式，就是改变的开始。`
      },
      {
        type: 'guide',
        title: '下一步：从看见到转化',
        content: '你已经完成了21天的情绪觉察之旅，看见了模式和信念的轮廓。但「看见」只是第一步。\n\n真正的转化发生在「实修」中——在安全的陪伴下，重新体验那些触发情绪的场景，在当下做出不同的选择，逐步重塑你的神经回路。\n\n如果你准备好走得更深，我们的实修陪跑项目可以为你提供一对一的专业支持，帮助你在真实生活中转化这些信念和模式。\n\n• 一对一情绪模式深度解析\n• 个性化实修方案设计\n• 全年陪伴式成长\n\n点击「了解实修陪跑」开启下一步旅程。',
        action: { type: 'coaching', label: '了解实修陪跑', description: '一年制深度陪跑，从觉察到转化' }
      }
    ]
  };
}

function generateBeliefHypotheses(records, d) {
  const hypotheses = [];
  const topSide = d.topSide ? d.topSide.key : '';
  const topEmotion = d.topEmotions[0] ? d.topEmotions[0].key : '';

  if (topSide === 'negative') {
    hypotheses.push('你可能持有"事情常常不会按我期待的方式发展"的信念。当现实和预期不符时，你的情绪系统会发出警报。');
    hypotheses.push('你可能持有"我必须时刻警惕，才能避免不好的事情发生"的信念。这种警觉在过去可能保护过你，但现在可能让你长期处于消耗中。');
  }
  if (topSide === 'positive') {
    hypotheses.push('你可能持有"生活中有值得期待和感恩的事物"的信念。这种信念是你情绪稳定的重要资源。');
  }
  if (topEmotion.includes('焦虑') || topEmotion.includes('恐惧')) {
    hypotheses.push('你可能持有"我必须掌控一切才能安全"的信念。当不确定性出现时，你的情绪系统会发出警报，因为失控对你来说等于危险。');
  }
  if (topEmotion.includes('愤怒')) {
    hypotheses.push('你可能持有"我的边界不被尊重"或"我应该被公平对待"的信念。当这些预期被打破时，愤怒是你保护自我边界的武器。');
  }
  if (topEmotion.includes('悲伤') || topEmotion.includes('悲痛')) {
    hypotheses.push('你可能持有"失去了某样东西（关系/认可/价值感），我就不完整"的信念。悲伤可能指向一个未完成的丧失或未被哀悼的失去。');
  }
  if (topEmotion.includes('内疚') || topEmotion.includes('羞耻')) {
    hypotheses.push('你可能持有"真实的我不够好/不值得被爱"的信念。羞耻是最深层的情绪之一，它让你在暴露真实自我时感到不安全。');
  }
  if (d.topTrigger) {
    hypotheses.push(`反复被「${d.topTrigger.key}」触发，暗示这个情境触碰到了你的一个核心议题——可能是关于控制、认可、安全感或自我价值。`);
  }
  return hypotheses;
}

function generateFearHypotheses(records, d) {
  const fears = [];
  const topEmotion = d.topEmotions[0] ? d.topEmotions[0].key : '';
  const topSide = d.topSide ? d.topSide.key : '';

  if (topEmotion.includes('恐惧') || topEmotion.includes('焦虑')) {
    fears.push('对不确定性和失控的恐惧——害怕事情不会按预期发展，害怕无法应对未知。');
  }
  if (topEmotion.includes('愤怒')) {
    fears.push('对被忽视和不公平对待的恐惧——害怕自己的需求不被看见，害怕失去关系的平衡。');
  }
  if (topEmotion.includes('悲伤') || topEmotion.includes('悲痛')) {
    fears.push('对失去和分离的恐惧——害怕失去重要的人或事物，害怕面对内心的空洞。');
  }
  if (topEmotion.includes('内疚') || topEmotion.includes('羞耻')) {
    fears.push('对被拒绝和不被爱的恐惧——害怕真实的自己暴露后会失去他人的接纳。');
  }
  if (topSide === 'negative') {
    fears.push('对"不够好"的恐惧——这可能是驱动你大部分行为的底层动力。你可能在用各种方式证明自己，但内心深处总有一个声音说"还不够"。');
  }
  if (fears.length === 0) {
    fears.push('深层恐惧的识别需要更长期的专业陪伴。');
  }
  return fears;
}

module.exports = { generateDay7Report, generateDay14Report, generateDay21Report };
