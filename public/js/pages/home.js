/* ===========================================================
 * home.js — 首页仪表盘
 * =========================================================== */
(function () {
  const HomePage = {};

  HomePage.render = async function () {
    const today = U.today();
    const greet = U.greeting();
    const settings = await Store.getSettings();
    const meals = await Store.getMeals(today);
    const todos = await Store.listTodos(today);
    const completed = todos.filter(t => t.completed).length;
    const ratio = todos.length ? Math.round(completed * 100 / todos.length) : 0;

    const html = `
      <section class="home-hero">
        <div class="hero-text">
          <div class="hero-greet">
            <span class="hero-emoji">${greet.emoji}</span>
            <span class="hero-word">${greet.word}, ${U.esc(settings.nickname || '小朋友')}</span>
            <span class="hero-sub">${greet.sub}</span>
          </div>
          <div class="hero-date">${U.formatDateCN()}</div>
          <div class="hero-quote">
            「每一天都值得被认真对待。」 
            <span class="hero-quote-by">— 今天也要电量满满 ☀️</span>
          </div>
        </div>
        <div class="hero-illus">${A.girlWithCat()}</div>
      </section>

      <div class="home-grid">
        <!-- 今日 TODO -->
        <article class="card">
          <h3 class="card-title">✅ 今日 TODO <span class="tag ${ratio === 100 ? 'green' : 'orange'}">完成率 ${ratio}%</span></h3>
          ${renderTodoSummary(todos)}
          <div class="progress mt-md">
            <div class="progress-bar" style="width:${ratio}%"></div>
          </div>
          <div class="row mt-md">
            <a class="btn secondary" href="#/plan">查看全部 →</a>
          </div>
        </article>

        <!-- 今日菜谱 -->
        <article class="card">
          <h3 class="card-title">🍽️ 今日菜谱</h3>
          ${renderMealsSummary(meals)}
          <div class="row mt-md">
            <a class="btn secondary" href="#/plan">去填写 →</a>
          </div>
        </article>
      </div>

      <!-- 快捷入口 -->
      <article class="card mt-lg">
        <h3 class="card-title">⚡ 快捷入口</h3>
        <div class="quick-grid">
          ${quickItem('english', '英语学习', '🗣️', '每日推送')}
          ${quickItem('news', '资讯', '📰', '新闻+股票')}
          ${quickItem('trending', '热门推荐', '🔥', 'B站+小红书')}
          ${quickItem('exercise', '运动计划', '🧘', '打卡日历')}
          ${quickItem('period', '经期记录', '🌙', '周期预测')}
          ${quickItem('plan', '生活计划', '📅', '菜谱+TODO')}
        </div>
      </article>

      <!-- 提示语 -->
      <article class="card mt-lg home-tip">
        <span class="home-tip-emoji">💡</span>
        <span>记得每天给自己充满电，快乐自然会翻倍。</span>
      </article>
    `;

    view.innerHTML = html;

    // 绑定 TODO 勾选
    view.querySelectorAll('[data-todo-check]').forEach(el => {
      el.addEventListener('change', async () => {
        await Store.toggleTodo(today, el.dataset.todoCheck);
        HomePage.render();
      });
    });
  };

  function renderMealsSummary(meals) {
    const slots = [
      { key: 'breakfast', label: '早餐', icon: 'breakfast' },
      { key: 'lunch',     label: '午餐', icon: 'lunch' },
      { key: 'dinner',    label: '晚餐', icon: 'dinner' },
    ];
    return `<div class="meals-grid">
      ${slots.map(s => {
        const m = meals[s.key] || {};
        const filled = m.protein || m.vegetable || m.carb;
        return `
          <div class="meal-item ${filled ? 'filled' : 'empty'}">
            <div class="meal-icon" data-icon="${s.icon}"></div>
            <div class="meal-meta">
              <div class="meal-label">${s.label}</div>
              ${filled
                ? `<div class="meal-text">
                    ${m.protein ? `<span>蛋白质 · ${U.esc(m.protein)}</span>` : ''}
                    ${m.vegetable ? `<span>蔬菜 · ${U.esc(m.vegetable)}</span>` : ''}
                    ${m.carb ? `<span>碳水 · ${U.esc(m.carb)}</span>` : ''}
                  </div>`
                : `<div class="meal-text meal-empty-text">未填写 · <a class="text-orange" href="#/plan">去添加</a></div>`
              }
            </div>
          </div>`;
      }).join('')}
    </div>`;
  }

  function renderTodoSummary(todos) {
    if (todos.length === 0) {
      return `<div class="empty">
        <div class="empty-icon" data-icon="plus"></div>
        <div>今天还没有 TODO</div>
        <a class="btn mt-md" href="#/plan">添加第一条</a>
      </div>`;
    }
    return `<ul class="todo-list">
      ${todos.slice(0, 5).map(t => `
        <li class="todo-item ${t.completed ? 'completed' : ''}">
          <label class="todo-check">
            <input type="checkbox" data-todo-check="${t.id}" ${t.completed ? 'checked' : ''}/>
            <span class="todo-box"></span>
          </label>
          <span class="todo-text">${U.esc(t.text)}</span>
        </li>
      `).join('')}
      ${todos.length > 5 ? `<li class="todo-more">还有 ${todos.length - 5} 项…</li>` : ''}
    </ul>`;
  }

  function quickItem(route, label, emoji, desc) {
    return `
      <a class="quick-item" href="#/${route}">
        <div class="quick-icon">${emoji}</div>
        <div class="quick-text">
          <div class="quick-label">${label}</div>
          <div class="quick-desc">${desc}</div>
        </div>
      </a>`;
  }

  window.HomePage = HomePage;
})();