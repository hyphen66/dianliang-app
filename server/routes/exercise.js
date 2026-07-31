/* ===========================================================
 * routes/exercise.js — 运动打卡 + 目标
 *   GET    /api/exercise/records?week_start=...
 *   GET    /api/exercise/records/all
 *   POST   /api/exercise/records        body: { id, date, type, duration }
 *   DELETE /api/exercise/records/:id
 *   GET    /api/exercise/goal/:week_start
 *   PUT    /api/exercise/goal/:week_start  body: { goal_count, types }
 * =========================================================== */
const express = require('express');
const router = express.Router();
const db = require('../db/database');

// 当周记录
router.get('/records', (req, res) => {
  const { week_start } = req.query;
  if (!week_start) return res.status(400).json({ error: '缺少 week_start' });
  const end = new Date(week_start);
  end.setDate(end.getDate() + 7);
  const endStr = end.toISOString().slice(0, 10);
  const list = db.prepare('SELECT * FROM exercise_records WHERE date >= ? AND date < ? ORDER BY date DESC').all(week_start, endStr);
  res.json(list);
});

router.get('/records/all', (req, res) => {
  res.json(db.prepare('SELECT * FROM exercise_records ORDER BY date DESC').all());
});

router.post('/records', (req, res) => {
  const { id, date, type, duration } = req.body || {};
  if (!id || !date || !type) return res.status(400).json({ error: '缺少字段' });
  db.prepare('INSERT INTO exercise_records (id, date, type, duration) VALUES (?, ?, ?, ?)').run(id, date, type, duration || 0);
  res.json({ ok: true });
});

router.delete('/records/:id', (req, res) => {
  db.prepare('DELETE FROM exercise_records WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// 目标
router.get('/goal/:week_start', (req, res) => {
  const row = db.prepare('SELECT * FROM exercise_goals WHERE week_start = ?').get(req.params.week_start);
  if (!row) return res.json({ week_start: req.params.week_start, goal_count: 2, types: ['瑜伽', '普拉提', '跑步', '游泳'] });
  res.json({ ...row, types: JSON.parse(row.types || '[]') });
});

router.put('/goal/:week_start', (req, res) => {
  const { goal_count, types } = req.body || {};
  db.prepare(`
    INSERT INTO exercise_goals (week_start, goal_count, types)
    VALUES (?, ?, ?)
    ON CONFLICT(week_start) DO UPDATE SET goal_count = excluded.goal_count, types = excluded.types
  `).run(req.params.week_start, goal_count || 2, JSON.stringify(types || []));
  res.json({ ok: true });
});

module.exports = router;