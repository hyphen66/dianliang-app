/* ===========================================================
 * routes/meals.js — 菜谱 CRUD
 *   GET    /api/meals/:date
 *   PUT    /api/meals/:date       body: { breakfast, lunch, dinner }
 *   PUT    /api/meals/:date/:slot body: { protein, vegetable, carb }
 * =========================================================== */
const express = require('express');
const router = express.Router();
const db = require('../db/database');

// 获取某日菜谱
router.get('/:date', (req, res) => {
  const row = db.prepare('SELECT * FROM meals WHERE date = ?').get(req.params.date);
  if (!row) return res.json({ date: req.params.date, breakfast: {}, lunch: {}, dinner: {} });
  res.json({
    date: row.date,
    breakfast: JSON.parse(row.breakfast || '{}'),
    lunch: JSON.parse(row.lunch || '{}'),
    dinner: JSON.parse(row.dinner || '{}'),
  });
});

// 整体保存某日三餐
router.put('/:date', (req, res) => {
  const { date } = req.params;
  const { breakfast, lunch, dinner } = req.body || {};
  db.prepare(`
    INSERT INTO meals (date, breakfast, lunch, dinner, updated_at)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(date) DO UPDATE SET
      breakfast = excluded.breakfast,
      lunch = excluded.lunch,
      dinner = excluded.dinner,
      updated_at = excluded.updated_at
  `).run(date, JSON.stringify(breakfast || {}), JSON.stringify(lunch || {}), JSON.stringify(dinner || {}), new Date().toISOString());
  res.json({ ok: true });
});

// 单餐单项保存
router.put('/:date/:slot', (req, res) => {
  const { date, slot } = req.params;
  if (!['breakfast', 'lunch', 'dinner'].includes(slot)) {
    return res.status(400).json({ error: 'slot 必须是 breakfast/lunch/dinner' });
  }
  const row = db.prepare('SELECT * FROM meals WHERE date = ?').get(date);
  const cur = row ? JSON.parse(row[slot] || '{}') : {};
  Object.assign(cur, req.body || {});
  db.prepare(`
    INSERT INTO meals (date, ${slot}, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(date) DO UPDATE SET ${slot} = excluded.${slot}, updated_at = excluded.updated_at
  `).run(date, JSON.stringify(cur), new Date().toISOString());
  res.json({ ok: true });
});

module.exports = router;