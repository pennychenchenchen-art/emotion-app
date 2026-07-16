const express = require('express');
const router = express.Router();
const { read, write } = require('../utils/dataStore');
const crypto = require('crypto');

// 微信支付配置（需要用户填入自己的商户信息）
const WX_PAY_CONFIG = {
  appid: process.env.WX_APPID || '',
  mchid: process.env.WX_MCHID || '',
  serialNo: process.env.WX_SERIAL_NO || '',
  privateKey: process.env.WX_PRIVATE_KEY || '',
  apiV3Key: process.env.WX_APIV3_KEY || '',
  notifyUrl: process.env.WX_NOTIFY_URL || ''
};

// 创建支付订单
router.post('/create', (req, res) => {
  const { userId = 'default' } = req.body;

  if (!WX_PAY_CONFIG.appid || !WX_PAY_CONFIG.mchid) {
    // 未配置微信支付，返回模拟订单（开发模式）
    const order = {
      orderId: `order_${Date.now()}`,
      userId,
      amount: 2100, // 21元 = 2100分
      description: '情绪觉察21天旅程',
      status: 'pending',
      createdAt: new Date().toISOString(),
      devMode: true
    };

    const orders = read('orders') || [];
    orders.push(order);
    write('orders', orders);

    return res.json({
      success: true,
      data: {
        ...order,
        message: '微信支付尚未配置，当前为开发模式。支付成功后将自动开始21天周期。',
        devPayUrl: `/api/payment/dev-confirm/${order.orderId}`
      }
    });
  }

  // TODO: 实际微信支付V3 API 调用
  // 当用户配置了 WX_APPID 等环境变量后，这里实现真实的微信支付下单
  res.json({
    success: false,
    message: '微信支付集成需要配置商户信息，请参考 README 中的说明'
  });
});

// 开发模式：确认支付（模拟）
router.post('/dev-confirm/:orderId', (req, res) => {
  const orders = read('orders') || [];
  const order = orders.find(o => o.orderId === req.params.orderId);

  if (!order) {
    return res.status(404).json({ success: false, message: '订单不存在' });
  }

  order.status = 'paid';
  order.paidAt = new Date().toISOString();
  write('orders', orders);

  // 自动开始21天周期
  const cycles = read('cycles');
  const existing = cycles.find(c => c.userId === order.userId && c.status === 'active');
  if (!existing) {
    const startDate = new Date().toISOString();
    cycles.push({
      id: `cycle_${Date.now()}`,
      userId: order.userId,
      startDate,
      endDate: new Date(Date.now() + 21 * 86400000).toISOString(),
      currentDay: 1,
      status: 'active',
      paid: true,
      paymentId: order.orderId,
      createdAt: startDate
    });
    write('cycles', cycles);
  }

  res.json({ success: true, message: '支付成功，21天旅程已开启', data: { cycleStarted: true } });
});

// 微信支付回调（真实环境）
router.post('/callback', (req, res) => {
  // TODO: 实现微信支付V3回调验签和处理
  // 当配置了真实的微信支付后，这里处理支付结果通知
  res.json({ code: 'SUCCESS' });
});

module.exports = router;
