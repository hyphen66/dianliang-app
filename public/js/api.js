/* ===========================================================
 * api.js — 后端 API 封装（全模块）
 * 所有方法返回 Promise；网络失败时抛错，由 store 降级到 localStorage
 * =========================================================== */
(function (global) {
  const BASE = '';

  async function req(path, opts = {}) {
    const res = await fetch(BASE + path, {
      headers: { 'Content-Type': 'application/json' },
      ...opts,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || `HTTP ${res.status}`);
    }
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('application/json')) return res.json();
    return res;
  }

  const Api = {
    /* ---------- TTS ---------- */
    async tts(text, opts = {}) {
      const res = await fetch(BASE + '/api/tts/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, ...opts }),
      });
      if (!res.ok) throw new Error('TTS 失败');
      return res.blob();
    },

    /* ---------- 菜谱 ---------- */
    meals: {
      get: (date) => req(`/api/meals/${date}`),
      set: (date, data) => req(`/api/meals/${date}`, { method: 'PUT', body: data }),
      setItem: (date, slot, data) => req(`/api/meals/${date}/${slot}`, { method: 'PUT', body: data }),
    },

    /* ---------- TODO ---------- */
    todos: {
      list: (date) => req(`/api/todos/${date}`),
      add: (date, text) => req('/api/todos', { method: 'POST', body: { date, text } }),
      update: (id, data) => req(`/api/todos/${id}`, { method: 'PUT', body: data }),
      remove: (id) => req(`/api/todos/${id}`, { method: 'DELETE' }),
    },

    /* ---------- 英语学习记录 ---------- */
    english: {
      history: () => req('/api/english/history'),
      historyDates: () => req('/api/english/history/dates'),
      mark: (date, type) => req('/api/english/history', { method: 'POST', body: { date, type } }),
    },

    /* ---------- 运动 ---------- */
    exercise: {
      listWeek: (weekStart) => req(`/api/exercise/records?week_start=${weekStart}`),
      listAll: () => req('/api/exercise/records/all'),
      add: (rec) => req('/api/exercise/records', { method: 'POST', body: rec }),
      remove: (id) => req(`/api/exercise/records/${id}`, { method: 'DELETE' }),
      getGoal: (weekStart) => req(`/api/exercise/goal/${weekStart}`),
      setGoal: (weekStart, goal) => req(`/api/exercise/goal/${weekStart}`, { method: 'PUT', body: goal }),
    },

    /* ---------- 经期 ---------- */
    period: {
      list: () => req('/api/period'),
      add: (p) => req('/api/period', { method: 'POST', body: p }),
      remove: (id) => req(`/api/period/${id}`, { method: 'DELETE' }),
    },

    /* ---------- 设置 ---------- */
    settings: {
      get: () => req('/api/settings'),
      set: (s) => req('/api/settings', { method: 'PUT', body: s }),
    },

    /* ---------- 健康 ---------- */
    async health() {
      try { return await req('/api/health'); }
      catch (e) { return { ok: false }; }
    },
  };

  global.Api = Api;
})(window);