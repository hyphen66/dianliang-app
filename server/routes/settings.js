/* ===========================================================
 * routes/settings.js — 用户设置
 *   GET /api/settings
 *   PUT /api/settings   body: { nickname, sidebar_collapsed }
 * =========================================================== */
const express = require('express');
const router = express.Router();
const db = require('../db/database');

router.get('/', (req, res) => {
  const row = db.prepare('SELECT * FROM settings WHERE id = 1').get();
  if (!row) return res.json({ nickname: '小朋友', sidebar_collapsed: false });
  res.json({ nickname: row.nickname, sidebar_collapsed: !!row.sidebar_collapsed });
});

router.put('/', (req, res) => {
  const { nickname, sidebar_collapsed } = req.body || {};
  db.prepare(`
    INSERT INTO settings (id, nickname, sidebar_collapsed)
    VALUES (1, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      nickname = excluded.nickname,
      sidebar_collapsed = excluded.sidebar_collapsed
  `).run(nickname || '小朋友', sidebar_collapsed ? 1 : 0);
  res.json({ ok: true });
});

module.exports = router;