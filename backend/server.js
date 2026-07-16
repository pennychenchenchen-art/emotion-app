const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());

// 数据存储路径
const DATA_DIR = path.join(__dirname, 'data');
const MOOD_FILE = path.join(DATA_DIR, 'mood_records.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// 确保数据文件存在
function ensureDataFile(filePath, defaultContent) {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultContent, null, 2));
  }
}
ensureDataFile(MOOD_FILE, []);
ensureDataFile(USERS_FILE, []);

// ============ 路由 ============

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ ok: true, ts: Date.now() });
});

// 课程数据
const coursesRouter = require('./routes/courses');
app.use('/api/courses', coursesRouter);

// 情绪记录
app.get('/api/mood', (req, res) => {
  const userId = req.query.userId || 'default';
  const records = JSON.parse(fs.readFileSync(MOOD_FILE, 'utf-8'));
  const userRecords = records.filter(r => r.userId === userId);
  res.json({ success: true, data: userRecords });
});

app.post('/api/mood', (req, res) => {
  const { userId = 'default', emotion, intensity, note, trigger } = req.body;
  if (!emotion) {
    return res.status(400).json({ success: false, message: 'emotion 是必填项' });
  }
  const records = JSON.parse(fs.readFileSync(MOOD_FILE, 'utf-8'));
  const newRecord = {
    id: Date.now().toString(),
    userId,
    emotion,
    intensity: intensity || 5,
    note: note || '',
    trigger: trigger || '',
    createdAt: new Date().toISOString()
  };
  records.push(newRecord);
  fs.writeFileSync(MOOD_FILE, JSON.stringify(records, null, 2));
  res.json({ success: true, data: newRecord });
});

// 情绪统计
app.get('/api/mood/stats', (req, res) => {
  const userId = req.query.userId || 'default';
  const records = JSON.parse(fs.readFileSync(MOOD_FILE, 'utf-8'));
  const userRecords = records.filter(r => r.userId === userId);

  // 按情绪类型统计
  const emotionCount = {};
  userRecords.forEach(r => {
    emotionCount[r.emotion] = (emotionCount[r.emotion] || 0) + 1;
  });

  // 最近7天记录
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const recentRecords = userRecords.filter(r => new Date(r.createdAt) >= sevenDaysAgo);

  res.json({
    success: true,
    data: {
      total: userRecords.length,
      recentCount: recentRecords.length,
      emotionDistribution: emotionCount,
      recentRecords: recentRecords.slice(-7).reverse()
    }
  });
});

// 用户注册
app.post('/api/users/register', (req, res) => {
  const { username, password, nickname } = req.body;
  if (!username || !password) {
    return res.status(400).json({ success: false, message: '用户名和密码是必填项' });
  }
  const users = JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8'));
  if (users.find(u => u.username === username)) {
    return res.status(409).json({ success: false, message: '用户名已存在' });
  }
  const newUser = {
    id: Date.now().toString(),
    username,
    password,
    nickname: nickname || username,
    createdAt: new Date().toISOString()
  };
  users.push(newUser);
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
  res.json({ success: true, data: { id: newUser.id, username: newUser.username, nickname: newUser.nickname } });
});

// 用户登录
app.post('/api/users/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ success: false, message: '用户名和密码是必填项' });
  }
  const users = JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8'));
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) {
    return res.status(401).json({ success: false, message: '用户名或密码错误' });
  }
  res.json({ success: true, data: { id: user.id, username: user.username, nickname: user.nickname } });
});

// 根路径
app.get('/', (req, res) => {
  res.json({ name: '情绪认知课程 API', version: '1.0.0', health: '/api/health' });
});

// 启动服务
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
