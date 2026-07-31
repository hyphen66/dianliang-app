/* ===========================================================
 * plan.js — 生活计划（菜谱周视图 + TODO）
 * =========================================================== */
(function () {
  const PlanPage = { state: { tab: 'meals', date: U.today() } };

  const FOOD_PROTEIN = ['鸡胸肉', '鸡蛋', '豆腐', '鱼肉', '虾', '牛肉', '鸭肉', '猪里脊', '三文鱼', '奶酪'];
  const FOOD_VEG     = ['西兰花', '菠菜', '生菜', '番茄', '胡萝卜', '黄瓜', '茄子', '青椒', '南瓜', '蘑菇', '芦笋', '白菜'];
  const FOOD_CARB    = ['米饭', '糙米', '意面', '红薯', '土豆', '燕麦', '玉米', '全麦面包', '藜麦', '小米粥'];

  const SLOTS = [
    { key: 'breakfast', label: '早', icon: 'breakfast', tip: '蛋白+碳水' },
    { key: 'lunch',     label: '午', icon: 'lunch',     tip: '三类均衡' },
    { key: 'dinner',    label: '晚', icon: 'dinner',    tip: '清淡少油' },
  ];
  const FIELDS = [
    { key: 'protein',   label: '蛋白质', list: FOOD_PROTEIN, icon: '🥩' },
    { key: 'vegetable', label: '蔬菜',   list: FOOD_VEG,     icon: '🥦' },
    { key: 'carb',      label: '碳水',   list: FOOD_CARB,    icon: '🍚' },
  ];

  PlanPage.render = async function () {
    const showWeekBar = PlanPage.state.tab === 'meals';
    const html = `
      <div class="page-head">
        <div>
          <h1 class="page-title">📅 生活计划</h1>
          <p class="page-sub">为自己安排好每一餐、每一天</p>
        </div>
      </div>

      <div class="tabs">
        <button class="tab ${PlanPage.state.tab === 'meals' ? 'active' : ''}" data-tab="meals">🍽️ 菜谱（一周）</button>
        <button class="tab ${PlanPage.state.tab === 'todos' ? 'active' : ''}" data-tab="todos">✅ TODO</button>
      </div>

      ${showWeekBar ? `
        <div class="date-bar">
          <button class="btn-icon" data-week-prev aria-label="上一周">‹</button>
          <div class="date-bar-text">
            <div class="date-bar-date">${formatWeekRange(PlanPage.state.date)}</div>
            <div class="date-bar-week">连续 7 天菜谱</div>
          </div>
          <button class="btn-icon" data-week-next aria-label="下一周">›</button>
          <button class="btn ghost ml-md" data-date-today>本周</button>
        </div>
      ` : `
        <div class="date-bar">
          <button class="btn-icon" data-date-prev aria-label="前一天">‹</button>
          <div class="date-bar-text">
            <div class="date-bar-date">${formatDate(PlanPage.state.date)}</div>
            <div class="date-bar-week">${U.weekLabel[new Date(PlanPage.state.date).getDay()]}</div>
          </div>
          <button class="btn-icon" data-date-next aria-label="后一天">›</button>
          <button class="btn ghost ml-md" data-date-today>今天</button>
        </div>
      `}

      <div id="planContent"><div class="empty"><div class="loading-dot"></div>加载中…</div></div>
    `;
    view.innerHTML = html;

    view.querySelectorAll('[data-tab]').forEach(el => {
      el.addEventListener('click', () => {
        PlanPage.state.tab = el.dataset.tab;
        PlanPage.render();
      });
    });
    const prevBtn = view.querySelector('[data-week-prev], [data-date-prev]');
    const nextBtn = view.querySelector('[data-week-next], [data-date-next]');
    if (prevBtn) prevBtn.addEventListener('click', () => shiftDate(PlanPage.state.tab === 'meals' ? -7 : -1));
    if (nextBtn) nextBtn.addEventListener('click', () => shiftDate(PlanPage.state.tab === 'meals' ? 7 : 1));
    view.querySelector('[data-date-today]').addEventListener('click', () => {
      PlanPage.state.date = U.today();
      PlanPage.render();
    });

    await renderContent();
  };

  function shiftDate(delta) {
    const d = new Date(PlanPage.state.date);
    d.setDate(d.getDate() + delta);
    PlanPage.state.date = U.today(d);
    PlanPage.render();
  }

  async function renderContent() {
    const c = view.querySelector('#planContent');
    if (PlanPage.state.tab === 'meals') {
      c.innerHTML = await renderMealsWeek();
    } else {
      c.innerHTML = await renderTodos();
    }
    bindContent();
  }

  /* ---------- 菜谱周视图 ---------- */
  async function renderMealsWeek() {
    // 以当前 date 为起点，连续 7 天
    const start = new Date(PlanPage.state.date);
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      days.push(U.today(d));
    }

    // 并行加载 7 天菜谱
    const mealsList = await Promise.all(days.map(d => Store.getMeals(d)));

    return `
      <article class="card meals-week-card">
        <div class="row" style="justify-content: space-between;">
          <h3 class="card-title">🍽️ 一周三餐</h3>
          <button class="btn secondary" data-action="randomize-week">🎲 一键生成本周示例</button>
        </div>

        <div class="meals-week-grid">
          ${days.map((date, idx) => {
            const meals = mealsList[idx];
            const d = new Date(date);
            const isToday = date === U.today();
            return `
              <div class="meals-day-col ${isToday ? 'is-today' : ''}">
                <div class="meals-day-head">
                  <div class="meals-day-date">${d.getMonth() + 1}/${d.getDate()}</div>
                  <div class="meals-day-week">${U.weekLabel[d.getDay()]}</div>
                  ${isToday ? '<span class="tag orange">今天</span>' : ''}
                </div>
                ${SLOTS.map(s => {
                  const m = meals[s.key] || {};
                  const filled = m.protein || m.vegetable || m.carb;
                  return `
                    <div class="meals-day-slot">
                      <div class="meals-slot-label"><span data-icon="${s.icon}"></span> ${s.label}</div>
                      ${FIELDS.map(f => `
                        <input class="input meals-week-input" list="dl-${s.key}-${f.key}"
                          data-date="${date}" data-slot="${s.key}" data-field="${f.key}"
                          value="${U.esc(m[f.key] || '')}" placeholder="${f.label}"/>
                      `).join('')}
                    </div>
                  `;
                }).join('')}
              </div>
            `;
          }).join('')}
        </div>

        <!-- 共享 datalist -->
        ${FIELDS.map(f => `
          <datalist id="dl-breakfast-${f.key}">${f.list.map(x => `<option value="${U.esc(x)}">`).join('')}</datalist>
          <datalist id="dl-lunch-${f.key}">${f.list.map(x => `<option value="${U.esc(x)}">`).join('')}</datalist>
          <datalist id="dl-dinner-${f.key}">${f.list.map(x => `<option value="${U.esc(x)}">`).join('')}</datalist>
        `).join('')}

        <div class="text-soft mt-md" style="font-size:13px;">
          💡 营养小贴士：每日蔬菜不少于 400g、蛋白质 60-80g、碳水适量；少油少盐，多喝水。修改自动保存到后台。
        </div>
      </article>
    `;
  }

  /* ---------- TODO ---------- */
  async function renderTodos() {
    const todos = await Store.listTodos(PlanPage.state.date);
    const completed = todos.filter(t => t.completed).length;
    return `
      <article class="card">
        <div class="row" style="justify-content: space-between;">
          <h3 class="card-title">✅ 今日 TODO <span class="tag ${completed === todos.length && todos.length ? 'green' : 'orange'}">${completed} / ${todos.length}</span></h3>
        </div>

        <div class="todo-add">
          <input id="todoInput" class="input" placeholder="想做点什么？例如：阅读 30 分钟"/>
          <button class="btn" data-action="addTodo">添加</button>
        </div>

        ${todos.length === 0 ? `
          <div class="empty">
            <div class="empty-icon" data-icon="plus"></div>
            <div>今天还没有待办，从第一条开始</div>
          </div>
        ` : `
          <ul class="todo-list todo-list-edit">
            ${todos.map(t => `
              <li class="todo-item ${t.completed ? 'completed' : ''}">
                <label class="todo-check">
                  <input type="checkbox" data-todo-check="${t.id}" ${t.completed ? 'checked' : ''}/>
                  <span class="todo-box"></span>
                </label>
                <span class="todo-text" data-todo-text="${t.id}">${U.esc(t.text)}</span>
                <button class="todo-icon-btn" data-todo-edit="${t.id}" title="编辑"><span data-icon="edit"></span></button>
                <button class="todo-icon-btn" data-todo-remove="${t.id}" title="删除"><span data-icon="trash"></span></button>
              </li>
            `).join('')}
          </ul>
        `}
      </article>
    `;
  }

  function bindContent() {
    if (PlanPage.state.tab === 'meals') {
      // 菜谱输入：自动保存
      view.querySelectorAll('.meals-week-input').forEach(inp => {
        inp.addEventListener('change', async () => {
          await Store.setMealItem(inp.dataset.date, inp.dataset.slot, inp.dataset.field, inp.value.trim());
          toast('已保存 ✓');
        });
      });
      // 一键生成本周
      const randBtn = view.querySelector('[data-action="randomize-week"]');
      if (randBtn) {
        randBtn.addEventListener('click', async () => {
          const inputs = view.querySelectorAll('.meals-week-input');
          for (const inp of inputs) {
            const f = inp.dataset.field;
            let arr = [];
            if (f === 'protein') arr = FOOD_PROTEIN;
            if (f === 'vegetable') arr = FOOD_VEG;
            if (f === 'carb') arr = FOOD_CARB;
            const val = arr[Math.floor(Math.random() * arr.length)];
            inp.value = val;
            await Store.setMealItem(inp.dataset.date, inp.dataset.slot, f, val);
          }
          toast('已生成本周示例菜谱 🎲');
        });
      }
      // 填充图标
      view.querySelectorAll('[data-icon]').forEach(el => {
        const n = el.getAttribute('data-icon');
        if (icons[n]) el.innerHTML = icons[n]();
      });
    } else {
      const input = view.querySelector('#todoInput');
      view.querySelector('[data-action="addTodo"]').addEventListener('click', async () => {
        const v = input.value.trim();
        if (!v) return;
        await Store.addTodo(PlanPage.state.date, v);
        input.value = '';
        await renderContent();
      });
      input.addEventListener('keydown', e => {
        if (e.key === 'Enter') view.querySelector('[data-action="addTodo"]').click();
      });
      view.querySelectorAll('[data-todo-check]').forEach(el => {
        el.addEventListener('change', async () => {
          await Store.toggleTodo(PlanPage.state.date, el.dataset.todoCheck);
          await renderContent();
        });
      });
      view.querySelectorAll('[data-todo-remove]').forEach(el => {
        el.addEventListener('click', async () => {
          await Store.removeTodo(PlanPage.state.date, el.dataset.todoRemove);
          await renderContent();
        });
      });
      view.querySelectorAll('[data-todo-edit]').forEach(el => {
        el.addEventListener('click', async () => {
          const id = el.dataset.todoEdit;
          const list = await Store.listTodos(PlanPage.state.date);
          const cur = list.find(x => x.id === id);
          if (!cur) return;
          const next = prompt('修改待办', cur.text);
          if (next != null && next.trim()) {
            await Store.editTodo(PlanPage.state.date, id, next.trim());
            await renderContent();
          }
        });
      });
    }
  }

  function formatDate(d) {
    const x = new Date(d);
    return `${x.getFullYear()} 年 ${x.getMonth() + 1} 月 ${x.getDate()} 日`;
  }
  function formatWeekRange(d) {
    const start = new Date(d);
    const end = new Date(d);
    end.setDate(end.getDate() + 6);
    return `${start.getMonth() + 1}/${start.getDate()} - ${end.getMonth() + 1}/${end.getDate()}`;
  }

  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 250); }, 1200);
  }

  window.PlanPage = PlanPage;
})();