/* ===========================================================
 * news.js — 资讯（含国家大事/新能源汽车/AI工具/股票资讯）
 * =========================================================== */
(function () {
  const NewsPage = { state: { tab: 'national', date: U.today() } };

  const TABS = [
    { key: 'national', label: '国家大事', icon: '🏛️' },
    { key: 'ev_car',   label: '新能源汽车', icon: '🚗' },
    { key: 'ai',       label: 'AI 工具', icon: '🤖' },
    { key: 'stock',    label: '股票资讯', icon: '📈', isStock: true },
  ];

  NewsPage.render = function () {
    const dates = Store.listNewsDates();
    if (!dates.includes(NewsPage.state.date)) NewsPage.state.date = dates[0] || U.today();
    const stockDates = Store.listStockDates();
    if (!stockDates.includes(NewsPage.state.date)) {
      // 如果该日没生成股票，自动生成（基于当前逻辑，已在 Store 中处理）
      Store.getStock(NewsPage.state.date);
    }

    const html = `
      <div class="page-head">
        <div>
          <h1 class="page-title">📰 资讯</h1>
          <p class="page-sub">每日 8:00 自动更新</p>
        </div>
      </div>

      <div class="tabs-scroll">
        ${TABS.map(t => `
          <button class="tab ${NewsPage.state.tab === t.key ? 'active' : ''}" data-tab="${t.key}">
            ${t.icon} ${t.label}
          </button>
        `).join('')}
      </div>

      <div class="date-bar">
        <button class="btn-icon" data-date-prev>‹</button>
        <div class="date-bar-text">
          <div class="date-bar-date">${formatDate(NewsPage.state.date)}</div>
          <div class="date-bar-week">${U.weekLabel[new Date(NewsPage.state.date).getDay()]}</div>
        </div>
        <button class="btn-icon" data-date-next>›</button>
        <button class="btn ghost ml-md" data-date-today>今天</button>
      </div>

      <div id="newsContent"></div>
    `;
    view.innerHTML = html;

    view.querySelectorAll('[data-tab]').forEach(el => {
      el.addEventListener('click', () => {
        NewsPage.state.tab = el.dataset.tab;
        NewsPage.render();
      });
    });
    view.querySelector('[data-date-prev]').addEventListener('click', () => shiftDate(-1));
    view.querySelector('[data-date-next]').addEventListener('click', () => shiftDate(1));
    view.querySelector('[data-date-today]').addEventListener('click', () => {
      NewsPage.state.date = U.today();
      NewsPage.render();
    });

    renderContent();
  };

  function shiftDate(delta) {
    const d = new Date(NewsPage.state.date);
    d.setDate(d.getDate() + delta);
    NewsPage.state.date = U.today(d);
    NewsPage.render();
  }

  function renderContent() {
    const c = view.querySelector('#newsContent');
    if (NewsPage.state.tab === 'stock') c.innerHTML = renderStock();
    else {
      const data = Store.getNews(NewsPage.state.date);
      const key = NewsPage.state.tab;
      const labels = { national: '国家大事', ev_car: '新能源汽车', ai: 'AI 模型与工具' };
      c.innerHTML = renderNewsList(labels[key], data[key] || []);
    }
    bindContent();
  }

  function renderNewsList(title, list) {
    if (!list || list.length === 0) return `<div class="empty"><div class="empty-icon" data-icon="news"></div><div>暂无内容</div></div>`;
    // 兼容旧数据（字符串数组）
    const items = list.map(it => typeof it === 'string' ? { title: it, desc: '', source_url: '' } : it);
    return `
      <article class="card">
        <h3 class="card-title">${title} <span class="tag orange">${items.length} 条</span></h3>
        <ul class="news-list">
          ${items.map((it, i) => `
            <li class="news-item">
              <span class="news-dot"></span>
              <div class="news-content">
                <div class="news-title">${U.esc(it.title)}</div>
                ${it.desc ? `<div class="news-desc">${U.esc(it.desc)}</div>` : ''}
                <div class="news-meta">
                  <span class="text-soft">#${i + 1}</span>
                  <span class="text-soft">· 综合整理</span>
                  ${it.source_url ? `<a class="news-link" href="${U.esc(it.source_url)}" target="_blank" rel="noopener noreferrer">查看原文 ↗</a>` : ''}
                </div>
              </div>
            </li>
          `).join('')}
        </ul>
        <div class="text-soft mt-md" style="font-size:12px;">
          ⚠️ 内容由自动采集生成，仅供参考，不构成投资建议。
        </div>
      </article>
    `;
  }

  function renderStock() {
    const data = Store.getStock(NewsPage.state.date);
    const briefs = data.briefs || [];
    const review = data.review;
    const updated = data.generated_at ? U.formatTime(new Date(data.generated_at)) : '--';

    return `
      <article class="card">
        <div class="row" style="justify-content: space-between;">
          <h3 class="card-title">📈 股市财经简讯 <span class="tag orange">${briefs.length} 条</span></h3>
          <div class="row gap-sm">
            <span class="text-soft" style="font-size:12px;">最近更新 ${updated}</span>
            <button class="btn ghost" data-stock-refresh>🔄 刷新</button>
          </div>
        </div>
        <ul class="stock-briefs">
          ${briefs.map(b => `
            <li class="stock-brief level-${b.level}">
              <span class="stock-time">${U.esc(b.time)}</span>
              <div class="stock-body">
                <div class="stock-title">${U.esc(b.title)}</div>
                <span class="tag ${b.level === 'high' ? 'red' : (b.level === 'mid' ? 'orange' : 'blue')}">${U.esc(b.impact)}</span>
              </div>
            </li>
          `).join('')}
        </ul>
        <div class="text-soft mt-md" style="font-size:12px;">
          ⏰ 每日 8:00 自动更新；⚠️ 内容仅供股市分析参考，不构成投资建议。
        </div>
      </article>

      ${review ? `
        <article class="card mt-lg">
          <div class="row" style="justify-content: space-between;">
            <h3 class="card-title">🧭 ${U.esc(review.title)}</h3>
            <span class="tag ${review.index.sh.startsWith('+') ? 'green' : 'red'}">${U.esc(review.sentiment)}</span>
          </div>

          <div class="stock-index mt-md">
            <div class="stock-index-item">
              <div class="stock-index-name">上证</div>
              <div class="stock-index-val ${review.index.sh.startsWith('+') ? 'text-green' : 'text-red'}">${U.esc(review.index.sh)}</div>
            </div>
            <div class="stock-index-item">
              <div class="stock-index-name">深证</div>
              <div class="stock-index-val ${review.index.sz.startsWith('+') ? 'text-green' : 'text-red'}">${U.esc(review.index.sz)}</div>
            </div>
            <div class="stock-index-item">
              <div class="stock-index-name">创业板</div>
              <div class="stock-index-val ${review.index.cyb.startsWith('+') ? 'text-green' : 'text-red'}">${U.esc(review.index.cyb)}</div>
            </div>
          </div>

          <div class="mt-md">
            <div class="stock-label">📌 当日行情</div>
            <div class="text-soft" style="font-size:14px;line-height:1.7;">${U.esc(review.summary)}</div>
          </div>

          <div class="mt-md">
            <div class="stock-label">🌡️ 涨跌氛围</div>
            <div class="text-soft" style="font-size:14px;">${U.esc(review.breadth)}</div>
          </div>

          <div class="mt-md">
            <div class="stock-label">🔥 热门板块</div>
            <div class="stock-sectors">
              ${review.sectors.map(s => `
                <span class="stock-sector ${s.change.startsWith('+') ? 'up' : 'down'}">
                  ${U.esc(s.name)} <strong>${U.esc(s.change)}</strong>
                </span>
              `).join('')}
            </div>
          </div>

          <div class="mt-md">
            <div class="stock-label">💰 资金走向</div>
            <div class="text-soft" style="font-size:14px;line-height:1.7;">${U.esc(review.funds)}</div>
          </div>

          <div class="mt-md stock-wrap">
            <div class="stock-label">📝 当日行情总结</div>
            <div class="stock-wrap-body">${U.esc(review.wrap)}</div>
          </div>
        </article>
      ` : ''}
    `;
  }

  function bindContent() {
    const refreshBtn = view.querySelector('[data-stock-refresh]');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => {
        Store.refreshStock(NewsPage.state.date);
        NewsPage.render();
      });
    }
  }

  function formatDate(d) {
    const x = new Date(d);
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  }

  window.NewsPage = NewsPage;
})();