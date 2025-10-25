const express = require('express');
const router = express.Router();

// 健康检查接口
router.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: '决策助手API服务正常运行',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

module.exports = router;
