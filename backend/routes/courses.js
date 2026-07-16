const express = require('express');
const path = require('path');
const fs = require('fs');

const router = express.Router();
const COURSES_FILE = path.join(__dirname, '..', 'data', 'courses.json');

// 获取所有课程
router.get('/', (req, res) => {
  const courses = JSON.parse(fs.readFileSync(COURSES_FILE, 'utf-8'));
  res.json({ success: true, data: courses });
});

// 获取单个课程详情
router.get('/:id', (req, res) => {
  const courses = JSON.parse(fs.readFileSync(COURSES_FILE, 'utf-8'));
  const course = courses.find(c => c.id === req.params.id);
  if (!course) {
    return res.status(404).json({ success: false, message: '课程不存在' });
  }
  res.json({ success: true, data: course });
});

module.exports = router;
