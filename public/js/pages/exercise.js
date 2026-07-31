/* ===========================================================
 * exercise.js — 运动计划（任意日期打卡 + 日历展示运动项目）
 * =========================================================== */
(function () {
  const ExercisePage = { state: { view: 'today', monthDate: new Date() } };
  const TYPES = ['瑜伽', '普拉提', '跑步', '游泳', '其他'];

  ExercisePage.render = async function () {
    const weekStart = U.today(U.weekStart());
    const records = await Store.listExerciseRecords(weekStart);
    const goal = await Store.getExerciseGoal(weekStart);
    const done = records.length;
    const total = goal.goal_count || 1;
    const ratio = Math.min(1, done / total);

    const html = `
      <div class="page-head">
        <div>
          <h1 class="page-title">🧘 运动计划</h1>
          <p class="page-sub">每周动起来，给自己充满电</p>
        </div>
        <button class="btn ghost" data-view-toggle>${ExercisePage.state.view === 'today' ? '📅 月历视图' : '✏️ 打卡视图'}</button>
      </div>

      <article class="card ex-goal-card">
        <div class="row" style="justify-content: space-between; align-items: flex-start;">
          <div>
            <h3 class="card-title">🎯 本周目标</h3>
            <div class="text-soft" style="font-size:13px;">周一开始：${formatDate(weekStart)}</div>
          </div>
          <div class="ex-ring">
            <svg viewBox="0 0 60 60" width="80" height="80">
              <circle cx="30" cy="30" r="26" fill="none" stroke="#FFE3CC" stroke-width="6"/>
              <circle cx="30" cy="30" r="26" fill="none" stroke="${ratio >= 1 ? '#6FBF8B' : '#FF8B47'}" stroke-width="6"
                stroke-dasharray="${2 * Math.PI * 26}"
                stroke-dashoffset="${2 * Math.PI * 26 * (1 - ratio)}"
                stroke-linecap="round"
                transform="rotate(-90 30 30)"/>
              <text x="30" y="34" text-anchor="middle" font-size="14" font-weight="700" fill="#8B5A3C">${done}/${total}</text>
            </svg>
          </div>
        </div>
        <div class="ex-goal-edit row mt-md">
          <label class="label" style="margin: 0;">目标次数</label>
          <input type="number" min="1" max="14" value="${goal.goal_count}" class="input" style="width:80px;" data-goal-input/>
          <span class="text-soft">次 / 周</span>
        </div>
      </article>

      <div id="exContent"><div class="empty"><div class="loading-dot"></div>加载中…</div></div>
    `;
    view.innerHTML = html;

    view.querySelector('[data-view-toggle]').addEventListener('click', () => {
      ExercisePage.state.view = ExercisePage.state.view === 'today' ? 'month' : 'today';
      ExercisePage.render();
    });

    const goalInput = view.querySelector('[data-goal-input]');
    if (goalInput) {
      goalInput.addEventListener('change', async () => {
        const g = await Store.getExerciseGoal(weekStart);
        g.goal_count = Math.max(1, parseInt(goalInput.value) || 2);
        await Store.setExerciseGoal(weekStart, g);
        ExercisePage.render();
      });
    }

    // 渲染主内容
    const c = view.querySelector('#exContent');
    if (ExercisePage.state.view === 'today') {
      c.innerHTML = renderToday(records);
      bindToday();
    } else {
      c.innerHTML = await renderMonth();
      bindMonth();
    }
  };

  /* ---------- 打卡视图 ---------- */
  function renderToday(records) {
    const today = U.today();
    return `
      <article class="card mt-lg">
        <h3 class="card-title">✏️ 打卡记录</h3>
        <p class="text-soft" style="font-size:12px; margin: 0 0 10px;">💡 可选择任意日期补打卡</p>
        <div class="ex-form row">
          <select class="select" id="exType">
            ${TYPES.map(t => `<option value="${t}">${t}</option>`).join('')}
          </select>
          <input type="number" min="5" max="240" class="input" id="exDuration" placeholder="时长(分钟)" value="30" style="width:130px;"/>
          <input type="date" class="input" id="exDate" value="${today}" style="width:160px;"/>
          <button class="btn" data-ex-add>✨ 完成打卡</button>
        </div>

        <h4 class="card-title mt-lg" style="font-size:15px;">📋 本周记录</h4>
        <ul class="ex-list">
          ${records.length === 0 ? `<li class="text-soft center" style="padding: 20px;">本周还没有打卡，加油！</li>` : records.map(r => `
            <li class="ex-item">
              <span class="tag ${typeColor(r.type)}">${U.esc(r.type)}</span>
              <span class="ex-duration">${r.duration} 分钟</span>
              <span class="text-soft">${r.date} · ${U.weekLabel[new Date(r.date).getDay()]}</span>
              <button class="todo-icon-btn ml-auto" data-ex-remove="${r.id}"><span data-icon="trash"></span></button>
            </li>
          `).join('')}
        </ul>
      </article>
    `;
  }

  function bindToday() {
    view.querySelector('[data-ex-add]').addEventListener('click', async () => {
      const type = view.querySelector('#exType').value;
      const dur = parseInt(view.querySelector('#exDuration').value) || 30;
      const date = view.querySelector('#exDate').value || U.today();
      await Store.addExerciseRecord({ id: U.uuid(), date, type, duration: dur });
      toast('打卡成功 🎉');
      ExercisePage.render();
    });
    view.querySelectorAll('[data-ex-remove]').forEach(el => {
      el.addEventListener('click', async () => {
        await Store.removeExerciseRecord(el.dataset.exRemove);
        ExercisePage.render();
      });
    });
    fillIcons(view);
  }

  /* ---------- 月历视图 ---------- */
  async function renderMonth() {
    const d = ExercisePage.state.monthDate;
    const year = d.getFullYear();
    const month = d.getMonth();
    const cells = U.monthGrid(year, month);
    const all = await Store.listAllExerciseRecords();
    // 按日期分组
    const byDate = {};
    all.forEach(r => {
      if (!byDate[r.date]) byDate[r.date] = [];
      byDate[r.date].push(r);
    });

    return `
      <article class="card mt-lg">
        <div class="cal-month-bar row">
          <button class="btn-icon" data-month-prev>‹</button>
          <div class="cal-month-text">${year} 年 ${month + 1} 月</div>
          <button class="btn-icon" data-month-next>›</button>
        </div>
        <div class="text-soft" style="font-size:12px; margin-bottom:10px;">💡 点击有打卡的日期查看详情</div>
        <div class="calendar">
          ${['日','一','二','三','四','五','六'].map(w => `<div class="cal-head">${w}</div>`).join('')}
          ${cells.map(c => {
            if (!c) return `<div class="cal-cell empty"></div>`;
            const ds = U.today(c);
            const recs = byDate[ds] || [];
            const isToday = ds === U.today();
            return `<div class="cal-cell ex-cal-cell ${recs.length ? 'has' : ''} ${isToday ? 'is-today' : ''}" data-ex-date="${ds}" title="${recs.length ? recs.map(r => r.type + ' ' + r.duration + '分钟').join('；') : ''}">
              <span class="cal-day">${c.getDate()}</span>
              ${recs.length ? `<div class="ex-cal-tags">${recs.slice(0, 3).map(r => `<span class="ex-cal-tag ${typeColor(r.type)}">${exTypeEmoji(r.type)}</span>`).join('')}${recs.length > 3 ? `<span class="ex-cal-more">+${recs.length - 3}</span>` : ''}</div>` : ''}
            </div>`;
          }).join('')}
        </div>
        <div class="row mt-md gap-md text-soft" style="font-size:12px; flex-wrap:wrap;">
          ${TYPES.map(t => `<span><span class="ex-cal-tag ${typeColor(t)}">${exTypeEmoji(t)}</span> ${t}</span>`).join('')}
        </div>
        <div id="exDayDetail" class="mt-md"></div>
      </article>
    `;
  }

  function bindMonth() {
    view.querySelector('[data-month-prev]').addEventListener('click', () => {
      const d = new Date(ExercisePage.state.monthDate);
      d.setMonth(d.getMonth() - 1);
      ExercisePage.state.monthDate = d;
      ExercisePage.render();
    });
    view.querySelector('[data-month-next]').addEventListener('click', () => {
      const d = new Date(ExercisePage.state.monthDate);
      d.setMonth(d.getMonth() + 1);
      ExercisePage.state.monthDate = d;
      ExercisePage.render();
    });
    // 点击日期查看详情
    view.querySelectorAll('[data-ex-date]').forEach(el => {
      el.addEventListener('click', async () => {
        const ds = el.dataset.exDate;
        const all = await Store.listAllExerciseRecords();
        const recs = all.filter(r => r.date === ds);
        const detail = view.querySelector('#exDayDetail');
        if (recs.length === 0) {
          detail.innerHTML = `<div class="text-soft" style="font-size:13px;">${ds} 暂无打卡记录</div>`;
        } else {
          detail.innerHTML = `
            <div class="stock-label">📋 ${ds} · ${U.weekLabel[new Date(ds).getDay()]} 打卡详情</div>
            <ul class="ex-list">
              ${recs.map(r => `
                <li class="ex-item">
                  <span class="tag ${typeColor(r.type)}">${U.esc(r.type)}</span>
                  <span class="ex-duration">${r.duration} 分钟</span>
                  <button class="todo-icon-btn ml-auto" data-ex-remove="${r.id}"><span data-icon="trash"></span></button>
                </li>
              `).join('')}
            </ul>
          `;
          fillIcons(detail);
          detail.querySelectorAll('[data-ex-remove]').forEach(btn => {
            btn.addEventListener('click', async () => {
              await Store.removeExerciseRecord(btn.dataset.exRemove);
              ExercisePage.render();
            });
          });
        }
      });
    });
  }

  function exTypeEmoji(t) {
    return ({ '瑜伽': '🧘', '普拉提': '💪', '跑步': '🏃', '游泳': '🏊' })[t] || '⭐';
  }

  function typeColor(t) {
    return ({ '瑜伽': 'pink', '普拉提': 'orange', '跑步': 'green', '游泳': 'blue' })[t] || 'yellow';
  }

  function fillIcons(scope) {
    scope.querySelectorAll('[data-icon]').forEach(el => {
      const n = el.getAttribute('data-icon');
      if (icons[n]) el.innerHTML = icons[n]();
    });
  }

  function formatDate(d) {
    const x = new Date(d);
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  }

  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 250); }, 1200);
  }

  window.ExercisePage = ExercisePage;
})();