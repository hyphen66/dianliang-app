/* ===========================================================
 * db/database.js — SQLite 连接 + 建表
 * 文件级存储：server/data/app.db
 * =========================================================== */
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// 支持环境变量指定数据目录（Render 持久磁盘挂载点）
const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(__dirname, '..', 'data');
try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch (e) {}

const DB_PATH = path.join(DATA_DIR, 'app.db');
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

// 建表
db.exec(`
  -- 菜谱：按日期存
  CREATE TABLE IF NOT EXISTS meals (
    date      TEXT PRIMARY KEY,
    breakfast TEXT,  -- JSON {protein, vegetable, carb}
    lunch     TEXT,
    dinner    TEXT,
    updated_at TEXT
  );

  -- TODO
  CREATE TABLE IF NOT EXISTS todos (
    id         TEXT PRIMARY KEY,
    date       TEXT,
    text       TEXT,
    completed  INTEGER DEFAULT 0,
    created_at INTEGER
  );
  CREATE INDEX IF NOT EXISTS idx_todos_date ON todos(date);

  -- 英语学习记录
  CREATE TABLE IF NOT EXISTS english_history (
    id    INTEGER PRIMARY KEY AUTOINCREMENT,
    date  TEXT,
    type  TEXT   -- phrase / pronunciation / listening
  );
  CREATE INDEX IF NOT EXISTS idx_eng_date ON english_history(date);

  -- 运动打卡
  CREATE TABLE IF NOT EXISTS exercise_records (
    id       TEXT PRIMARY KEY,
    date     TEXT,
    type     TEXT,
    duration INTEGER
  );
  CREATE INDEX IF NOT EXISTS idx_ex_date ON exercise_records(date);

  -- 运动目标（按周）
  CREATE TABLE IF NOT EXISTS exercise_goals (
    week_start TEXT PRIMARY KEY,
    goal_count INTEGER,
    types      TEXT  -- JSON
  );

  -- 经期记录
  CREATE TABLE IF NOT EXISTS period_records (
    id         TEXT PRIMARY KEY,
    start_date TEXT,
    end_date   TEXT
  );

  -- 设置（单行）
  CREATE TABLE IF NOT EXISTS settings (
    id                 INTEGER PRIMARY KEY CHECK (id = 1),
    nickname           TEXT,
    sidebar_collapsed  INTEGER DEFAULT 0
  );
`);

// 默认设置
const setSettings = db.prepare('INSERT OR IGNORE INTO settings (id, nickname, sidebar_collapsed) VALUES (1, ?, 0)');
setSettings.run('小朋友');

module.exports = db;