/* ===========================================================
 * app.js — 主壳、路由、侧边栏交互
 * =========================================================== */
(function () {
  const view = document.getElementById('view');
  const sidebar = document.getElementById('sidebar');
  const mask = document.getElementById('sidebarMask');
  const menuBtn = document.getElementById('menuBtn');
  const toggleBtn = document.getElementById('toggleSidebar');

  const PAGES = {
    home:     { title: '首页',     render: () => HomePage.render() },
    plan:     { title: '生活计划', render: () => PlanPage.render() },
    english:  { title: '英语学习', render: () => EnglishPage.render() },
    news:     { title: '资讯',     render: () => NewsPage.render() },
    trending: { title: '热门推荐', render: () => TrendingPage.render() },
    exercise: { title: '运动计划', render: () => ExercisePage.render() },
    period:   { title: '经期记录', render: () => PeriodPage.render() },
    settings: { title: '设置',     render: () => SettingsPage.render() },
  };

  function currentRoute() {
    const hash = location.hash.replace(/^#\/?/, '');
    return hash || 'home';
  }

  async function render() {
    const route = currentRoute();
    const page = PAGES[route] || PAGES.home;
    // 渲染
    view.innerHTML = '<div class="view-loading"><div class="loading-dot"></div></div>';
    try {
      await page.render();
    } catch (e) {
      console.error('[render] page error:', e);
      view.innerHTML = `<div class="empty"><div class="empty-icon">⚠️</div><div>加载失败：${U.esc(e.message || '未知错误')}</div><button class="btn mt-md" onclick="location.reload()">刷新重试</button></div>`;
    }
    // 滚动顶部
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    // 更新导航高亮
    document.querySelectorAll('.nav-item').forEach(el => {
      el.classList.toggle('active', el.dataset.route === route);
    });
    // 移动端关闭抽屉
    if (window.innerWidth <= 768) {
      sidebar.classList.remove('open');
      mask.classList.remove('show');
    }
    // 头部标题
    document.querySelector('.topbar-title').textContent = '电量加满 · ' + page.title;
  }

  // 路由变化
  window.addEventListener('hashchange', render);

  // 侧边栏导航点击
  document.querySelectorAll('.nav-item[data-route]').forEach(el => {
    el.addEventListener('click', () => {
      location.hash = '#/' + el.dataset.route;
    });
  });

  // 移动端汉堡
  menuBtn.addEventListener('click', () => {
    sidebar.classList.add('open');
    mask.classList.add('show');
  });
  mask.addEventListener('click', () => {
    sidebar.classList.remove('open');
    mask.classList.remove('show');
  });

  // 桌面端折叠
  toggleBtn.addEventListener('click', async () => {
    sidebar.classList.toggle('collapsed');
    const s = await Store.getSettings();
    s.sidebarCollapsed = sidebar.classList.contains('collapsed');
    await Store.setSettings(s);
  });

  // 应用初始折叠状态（先用 localStorage 缓存立即显示，再 async 同步后端）
  const localSettings = JSON.parse(localStorage.getItem('dianliang.v1.settings') || '{"nickname":"小朋友","sidebarCollapsed":false}');
  if (localSettings.sidebarCollapsed && window.innerWidth > 768) {
    sidebar.classList.add('collapsed');
  }
  // 头像
  const avatar = document.getElementById('topbarAvatar');
  avatar.textContent = (localSettings.nickname || '我').charAt(0);
  // async 同步后端设置
  Store.getSettings().then(s => {
    if (s.sidebarCollapsed !== localSettings.sidebarCollapsed) {
      if (s.sidebarCollapsed && window.innerWidth > 768) sidebar.classList.add('collapsed');
      else sidebar.classList.remove('collapsed');
    }
    avatar.textContent = (s.nickname || '我').charAt(0);
  }).catch(() => {});

  // 首次加载
  if (!location.hash) location.hash = '#/home';
  render();
})();