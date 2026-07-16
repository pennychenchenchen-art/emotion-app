const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');

const FILES = {
  records: path.join(DATA_DIR, 'records.json'),
  users: path.join(DATA_DIR, 'users.json'),
  cycles: path.join(DATA_DIR, 'cycles.json'),
  orders: path.join(DATA_DIR, 'orders.json'),
  courses: path.join(DATA_DIR, 'courses.json'),
  emotions: path.join(DATA_DIR, 'emotions.json')
};

function ensureFiles() {
  Object.entries(FILES).forEach(([key, filePath]) => {
    if (!fs.existsSync(filePath)) {
      const defaultContent = (key === 'courses' || key === 'emotions') ? null : [];
      if (defaultContent !== null) {
        fs.writeFileSync(filePath, JSON.stringify(defaultContent, null, 2));
      }
    }
  });
}

function read(key) {
  ensureFiles();
  try {
    return JSON.parse(fs.readFileSync(FILES[key], 'utf-8'));
  } catch (e) {
    return [];
  }
}

function write(key, data) {
  ensureFiles();
  fs.writeFileSync(FILES[key], JSON.stringify(data, null, 2));
}

function readJSON(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch (e) {
    return null;
  }
}

function getEmotionData() {
  const data = readJSON(FILES.emotions) || {};
  return data.levels || [];
}

function getEmotionByScore(score) {
  const levels = getEmotionData();
  const parsed = parseInt(score, 10);
  const found = levels.find(l => l.score === parsed);
  return found || { score: parsed, emotion: '未知', color: '#999', side: 'neutral', description: '' };
}

function getEmotionByName(emotionName) {
  const levels = getEmotionData();
  const found = levels.find(l => l.emotion === emotionName);
  return found || { score: 0, emotion: emotionName || '未知', color: '#999', side: 'neutral', description: '' };
}

function getEmotionFamily(emotionName) {
  const emo = getEmotionByName(emotionName);
  return {
    family: emo.emotion,
    color: emo.color,
    icon: emo.side === 'positive' ? '🌱' : emo.side === 'negative' ? '🌊' : '⚪'
  };
}

module.exports = { read, write, readJSON, getEmotionByScore, getEmotionByName, getEmotionFamily, FILES, ensureFiles };
