/* ===========================================================
 * routes/todos.js — TODO CRUD
 *   GET    /api/todos/:date
 *   POST   /api/todos            body: { date, text }
 *   PUT    /api/todos/:id        body: { completed?, text? }
 *   DELETE /api/todos/:id
 * =========================================================== */
const express = require('express');
const router = express.Router();
const db = require('../db/database');
const crypto = require('crypto');

function uuid() {
  return crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

router.get('/:date', (req, res) => {
  const list = db.prepare('SELECT * FROM todos WHERE date = ? ORDER BY created_at ASC').all(req.params.date);
  res.json(list.map(r => ({ ...r, completed: !!r.completed })));
});

router.post('/', (req, res) => {
  const { date, text } = req.body || {};
  if (!date || !text) return res.status(400).json({ error: '缺少 date 或 text' });
  const id = uuid();
  const created_at = Date.now();
  db.prepare('INSERT INTO todos (id, date, text, completed, created_at) VALUES (?, ?, ?, 0, ?)').run(id, date, text, created_at);
  res.json({ id, date, text, completed: 0, created_at });
});

router.put('/:id', (req, res) => {
  const { completed, text } = req.body || {};
  const row = db.prepare('SELECT * FROM todos WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: '未找到' });
  const next = {
    completed: completed != null ? (completed ? 1 : 0) : row.completed,
    text: text != null ? text : row.text,
  };
  db.prepare('UPDATE todos SET completed = ?, text = ? WHERE id = ?').run(next.completed, next.text, req.params.id);
  res.json({ ok: true, ...next });
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM todos WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

module.exports = router;