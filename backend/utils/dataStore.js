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

function getEmotionFamily(emotionName) {
  const emotionData = readJSON(FILES.emotions);
  if (!emotionData) return { family: '未知', color: '#999', icon: '❓' };
  for (const fam of emotionData.families) {
    if (fam.emotions.includes(emotionName)) {
      return { family: fam.name, color: fam.color, icon: fam.icon };
    }
  }
  return { family: '未知', color: '#999', icon: '❓' };
}

module.exports = { read, write, readJSON, getEmotionFamily, FILES, ensureFiles };
