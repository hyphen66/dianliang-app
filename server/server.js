/* ===========================================================
 * server.js — 入口：Express 服务
 *   - REST API: /api/tts (Edge TTS), 其他模块预留
 *   - 静态文件托管 public/
 * =========================================================== */
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const ttsRoute = require('./routes/tts');
const mealsRoute = require('./routes/meals');
const todosRoute = require('./routes/todos');
const englishRoute = require('./routes/english');
const exerciseRoute = require('./routes/exercise');
const periodRoute = require('./routes/period');
const settingsRoute = require('./routes/settings');

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

// 静态文件
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
app.use(express.static(PUBLIC_DIR));

// API 路由
app.use('/api/tts', ttsRoute);
app.use('/api/meals', mealsRoute);
app.use('/api/todos', todosRoute);
app.use('/api/english', englishRoute);
app.use('/api/exercise', exerciseRoute);
app.use('/api/period', periodRoute);
app.use('/api/settings', settingsRoute);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'dianliang-server', version: '1.0.0', time: new Date().toISOString() });
});

// SPA fallback：所有非 API、非静态文件请求返回 index.html
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  const file = path.join(PUBLIC_DIR, req.path);
  if (fs.existsSync(file) && fs.statSync(file).isFile()) return res.sendFile(file);
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

// 错误处理
app.use((err, req, res, next) => {
  console.error('[ERROR]', err);
  res.status(500).json({ error: '服务器内部错误', message: err.message });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[dianliang-server] running on http://0.0.0.0:${PORT}`);
  console.log(`[dianliang-server] public dir: ${PUBLIC_DIR}`);
});
