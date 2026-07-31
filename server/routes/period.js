/* ===========================================================
 * routes/period.js — 经期记录 CRUD
 *   GET    /api/period              获取全部记录（按开始日期升序）
 *   POST   /api/period              body: { id, start_date, end_date }
 *   DELETE /api/period/:id
 * =========================================================== */
const express = require('express');
const router = express.Router();
const db = require('../db/database');

router.get('/', (req, res) => {
  const list = db.prepare('SELECT * FROM period_records ORDER BY start_date ASC').all();
  res.json(list);
});

router.post('/', (req, res) => {
  const { id, start_date, end_date } = req.body || {};
  if (!id || !start_date || !end_date) return res.status(400).json({ error: '缺少字段' });
  db.prepare('INSERT INTO period_records (id, start_date, end_date) VALUES (?, ?, ?)').run(id, start_date, end_date);
  res.json({ ok: true });
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM period_records WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

module.exports = router;