/* ===========================================================
 * utils.js — 工具函数
 * =========================================================== */
(function (global) {
  const U = {};

  // 日期：YYYY-MM-DD
  U.today = function (d) {
    const x = d || new Date();
    const y = x.getFullYear();
    const m = String(x.getMonth() + 1).padStart(2, '0');
    const day = String(x.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  U.weekLabel = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  U.formatDateCN = function (d) {
    const x = d || new Date();
    return `${x.getMonth() + 1} 月 ${x.getDate()} 日 · ${U.weekLabel[x.getDay()]}`;
  };

  U.formatTime = function (d) {
    const x = d || new Date();
    return `${String(x.getHours()).padStart(2, '0')}:${String(x.getMinutes()).padStart(2, '0')}`;
  };

  // 时段问候：0-4 凌晨；5-10 早上；11-13 中午；14-17 下午；18-23 晚上
  U.greeting = function (d) {
    const h = (d || new Date()).getHours();
    if (h < 5)  return { word: '夜深啦', emoji: '🌙', sub: '记得早点休息哦' };
    if (h < 11) return { word: '上午好', emoji: '☀️', sub: '新的一天充满活力' };
    if (h < 14) return { word: '中午好', emoji: '🌤️', sub: '记得好好吃饭' };
    if (h < 18) return { word: '下午好', emoji: '🍵', sub: '泡杯茶给自己吧' };
    return { word: '晚上好', emoji: '🌙', sub: '今天辛苦啦' };
  };

  // 周一日期
  U.weekStart = function (d) {
    const x = new Date(d || new Date());
    const day = x.getDay();
    const diff = (day === 0 ? -6 : 1 - day);
    x.setDate(x.getDate() + diff);
    x.setHours(0, 0, 0, 0);
    return x;
  };

  // 月份所有日期
  U.monthGrid = function (year, month) {
    const first = new Date(year, month, 1);
    const startDay = first.getDay(); // 0=Sun
    const lastDate = new Date(year, month + 1, 0).getDate();
    const cells = [];
    // 起始补位（让 1 号落在正确列）
    for (let i = 0; i < startDay; i++) cells.push(null);
    for (let d = 1; d <= lastDate; d++) cells.push(new Date(year, month, d));
    return cells;
  };

  // 简单 hash
  U.hash = function (s) {
    let h = 0;
    for (let i = 0; i < s.length; i++) {
      h = ((h << 5) - h) + s.charCodeAt(i);
      h |= 0;
    }
    return Math.abs(h);
  };

  // 简易 UUID
  U.uuid = function () {
    return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  };

  // 防抖
  U.debounce = function (fn, wait) {
    let t;
    return function (...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), wait);
    };
  };

  // 转义 HTML
  U.esc = function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };

  // 范围随机
  U.randint = function (min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  };
  U.pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };

  // 数组洗牌
  U.shuffle = function (arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  // 数值格式化（万/亿）
  U.fmtNum = function (n) {
    n = Number(n) || 0;
    if (n >= 1e8) return (n / 1e8).toFixed(1).replace(/\.0$/, '') + ' 亿';
    if (n >= 1e4) return (n / 1e4).toFixed(1).replace(/\.0$/, '') + ' 万';
    return String(n);
  };

  global.U = U;
})(window);