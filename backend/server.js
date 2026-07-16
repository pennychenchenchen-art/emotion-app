const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const { ensureFiles } = require('./utils/dataStore');
ensureFiles();

// ============ 路由 ============
app.get('/api/health', (req, res) => {
  res.json({ ok: true, ts: Date.now(), service: 'emotion-tracker' });
});

app.use('/api/records', require('./routes/records'));
app.use('/api/analysis', require('./routes/analysis'));
app.use('/api/cycle', require('./routes/cycle'));
app.use('/api/payment', require('./routes/payment'));
app.use('/api/courses', require('./routes/courses'));
app.use('/api/users', require('./routes/users'));

// 情绪词汇库
app.get('/api/emotions', (req, res) => {
  const { readJSON, FILES } = require('./utils/dataStore');
  const data = readJSON(FILES.emotions);
  res.json({ success: true, data });
});

app.get('/', (req, res) => {
  res.json({
    name: '情绪觉察追踪 API',
    version: '2.0.0',
    endpoints: ['/api/health', '/api/records', '/api/analysis', '/api/cycle', '/api/payment', '/api/courses', '/api/emotions']
  });
});

app.listen(PORT, () => {
  console.log(`Emotion Tracker API running on port ${PORT}`);
});
