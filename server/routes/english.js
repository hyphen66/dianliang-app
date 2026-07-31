/* ===========================================================
 * routes/english.js — 英语学习记录
 *   GET  /api/english/history           获取所有学习记录
 *   GET  /api/english/history/dates     获取已学习日期集合
 *   POST /api/english/history           body: { date, type }  标记当日某类型已学
 * =========================================================== */
const express = require('express');
const router = express.Router();
const db = require('../db/database');

router.get('/history', (req, res) => {
  const list = db.prepare('SELECT date, type FROM english_history ORDER BY id DESC').all();
  res.json(list.map(r => `${r.date}|${r.type}`));
});

router.get('/history/dates', (req, res) => {
  const list = db.prepare('SELECT DISTINCT date FROM english_history').all();
  res.json(list.map(r => r.date));
});

router.post('/history', (req, res) => {
  const { date, type } = req.body || {};
  if (!date || !type) return res.status(400).json({ error: '缺少 date 或 type' });
  // 去重
  const exist = db.prepare('SELECT 1 FROM english_history WHERE date = ? AND type = ?').get(date, type);
  if (!exist) {
    db.prepare('INSERT INTO english_history (date, type) VALUES (?, ?)').run(date, type);
  }
  res.json({ ok: true });
});

module.exports = router;