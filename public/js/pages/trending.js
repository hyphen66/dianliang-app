/* ===========================================================
 * trending.js — 热门推荐（B站 + 小红书）
 * =========================================================== */
(function () {
  const TrendingPage = { state: { tab: 'bilibili', date: U.today() } };

  TrendingPage.render = function () {
    const html = `
      <div class="page-head">
        <div>
          <h1 class="page-title">🔥 热门推荐</h1>
          <p class="page-sub">每日采集当下热点</p>
        </div>
      </div>

      <div class="tabs">
        <button class="tab ${TrendingPage.state.tab === 'bilibili' ? 'active' : ''}" data-tab="bilibili">📺 B站热门</button>
        <button class="tab ${TrendingPage.state.tab === 'xiaohongshu' ? 'active' : ''}" data-tab="xiaohongshu">📕 小红书热门</button>
      </div>

      <div class="date-bar">
        <button class="btn-icon" data-date-prev>‹</button>
        <div class="date-bar-text">
          <div class="date-bar-date">${formatDate(TrendingPage.state.date)}</div>
          <div class="date-bar-week">${U.weekLabel[new Date(TrendingPage.state.date).getDay()]}</div>
        </div>
        <button class="btn-icon" data-date-next>›</button>
        <button class="btn ghost ml-md" data-date-today>今天</button>
      </div>

      <div id="trendContent"></div>
    `;
    view.innerHTML = html;

    view.querySelectorAll('[data-tab]').forEach(el => {
      el.addEventListener('click', () => {
        TrendingPage.state.tab = el.dataset.tab;
        TrendingPage.render();
      });
    });
    view.querySelector('[data-date-prev]').addEventListener('click', () => shiftDate(-1));
    view.querySelector('[data-date-next]').addEventListener('click', () => shiftDate(1));
    view.querySelector('[data-date-today]').addEventListener('click', () => {
      TrendingPage.state.date = U.today();
      TrendingPage.render();
    });

    renderContent();
  };

  function shiftDate(delta) {
    const d = new Date(TrendingPage.state.date);
    d.setDate(d.getDate() + delta);
    TrendingPage.state.date = U.today(d);
    TrendingPage.render();
  }

  function renderContent() {
    const data = Store.getTrending(TrendingPage.state.date);
    const list = data[TrendingPage.state.tab] || [];
    const c = view.querySelector('#trendContent');

    if (!list.length) {
      c.innerHTML = `<div class="empty"><div class="empty-icon" data-icon="trending"></div><div>暂无内容</div></div>`;
      return;
    }

    const isBili = TrendingPage.state.tab === 'bilibili';
    c.innerHTML = `
      <article class="card">
        <h3 class="card-title">${isBili ? 'B站热门视频' : '小红书热门'} <span class="tag orange">${list.length} 条</span></h3>
        <div class="trend-grid">
          ${list.map((item, i) => `
            <a class="trend-card" href="${U.esc(item.jump_url || (isBili ? 'https://www.bilibili.com' : 'https://www.xiaohongshu.com'))}" target="_blank" rel="noopener noreferrer">
              <div class="trend-cover">
                ${A.cover(item.title, i + (isBili ? 0 : 4))}
                <span class="trend-rank">#${i + 1}</span>
                <span class="trend-jump">↗ 查看原文</span>
              </div>
              <div class="trend-info">
                <div class="trend-title">${U.esc(item.title)}</div>
                <div class="trend-meta">
                  <span>👤 ${U.esc(isBili ? item.up : item.author)}</span>
                </div>
                <div class="trend-stats">
                  ${isBili
                    ? `<span class="trend-stat"><span data-icon="play"></span> ${U.fmtNum(item.play)}</span>
                       <span class="trend-stat"><span data-icon="heart"></span> ${U.fmtNum(item.like)}</span>`
                    : `<span class="trend-stat"><span data-icon="heart"></span> ${U.fmtNum(item.like)}</span>
                       <span class="trend-stat"><span data-icon="star"></span> ${U.fmtNum(item.collect)}</span>`
                  }
                </div>
              </div>
            </a>
          `).join('')}
        </div>
        <div class="text-soft mt-md" style="font-size:12px;">
          ⚠️ 数据来源为第三方接口采集，仅供参考；点击卡片可跳转至对应平台查看。
        </div>
      </article>
    `;

    // 填充图标
    c.querySelectorAll('[data-icon]').forEach(el => {
      const name = el.getAttribute('data-icon');
      if (icons[name]) el.innerHTML = icons[name]();
    });
  }

  function formatDate(d) {
    const x = new Date(d);
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  }

  window.TrendingPage = TrendingPage;
})();