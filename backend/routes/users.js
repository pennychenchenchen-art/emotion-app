const express = require('express');
const router = express.Router();
const { read, write } = require('../utils/dataStore');

// 用户注册
router.post('/register', (req, res) => {
  const { username, password, nickname } = req.body;
  if (!username || !password) {
    return res.status(400).json({ success: false, message: '用户名和密码是必填项' });
  }
  const users = read('users');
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
  write('users', users);
  res.json({ success: true, data: { id: newUser.id, username: newUser.username, nickname: newUser.nickname } });
});

// 用户登录
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ success: false, message: '用户名和密码是必填项' });
  }
  const users = read('users');
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) {
    return res.status(401).json({ success: false, message: '用户名或密码错误' });
  }
  res.json({ success: true, data: { id: user.id, username: user.username, nickname: user.nickname } });
});

module.exports = router;
