/* ===========================================================
 * period.js — 经期记录
 *   - 单日历选区间（点选开始 → 点选结束，高亮区间）
 *   - 历史记录展示本次周期天数 + 与上次间隔
 * =========================================================== */
(function () {
  const PeriodPage = {
    state: {
      date: new Date(),        // 日历当前展示月份
      pickStart: null,         // 正在选择的开始日期
      pickEnd: null,           // 正在选择的结束日期
      picking: false,          // 是否处于选择中
      hoverDate: null,         // 鼠标 hover 的日期（预览区间）
    }
  };

  PeriodPage.render = async function () {
    const all = await Store.listPeriod();      // 升序
    const list = all.slice().reverse();         // 倒序：最新在前
    const avg = await Store.avgCycle();
    const next = await Store.predictedNext();
    const calHtml = await renderMonthCalendar();

    const html = `
      <div class="page-head">
        <div>
          <h1 class="page-title">🌙 经期记录</h1>
          <p class="page-sub">了解身体节奏，温柔对待自己</p>
        </div>
      </div>

      <div class="row period-stats-row">
        <article class="card period-stat">
          <div class="text-soft">平均周期</div>
          <div class="period-stat-num">${avg ? avg + ' 天' : '—'}</div>
        </article>
        <article class="card period-stat">
          <div class="text-soft">下次预测</div>
          <div class="period-stat-num">${next || '—'}</div>
        </article>
        <article class="card period-stat">
          <div class="text-soft">已记录次数</div>
          <div class="period-stat-num">${list.length}</div>
        </article>
      </div>

      <article class="card mt-lg">
        <div class="row" style="justify-content: space-between; align-items: center;">
          <h3 class="card-title">📅 选择经期区间</h3>
          <div class="period-pick-hint" id="pickHint">${PeriodPage.state.picking ? '点击结束日期' : '点击日历选择开始日期'}</div>
        </div>
        <p class="text-soft" style="font-size:12px; margin: 0 0 10px;">
          💡 在日历上先点选<strong>开始日期</strong>，再点选<strong>结束日期</strong>，系统会自动记录本次经期。
        </p>
        ${calHtml}
        <div class="row mt-md" style="gap:8px;">
          <button class="btn" id="confirmPick" ${PeriodPage.state.picking ? 'disabled' : ''}>✓ 确认添加</button>
          <button class="btn ghost" id="resetPick">↺ 重置选择</button>
        </div>
      </article>

      <article class="card mt-lg">
        <h3 class="card-title">📋 历史记录 <span class="tag orange">${list.length}</span></h3>
        ${list.length === 0
          ? `<div class="empty"><div class="empty-icon" data-icon="period"></div><div>暂无记录</div></div>`
          : `<ul class="period-list">
              ${list.map((p, i) => {
                const days = daysBetween(p.start_date, p.end_date) + 1;
                // 与上一次（更早的）的间隔
                const prev = list[i + 1];
                const gap = prev ? daysBetween(prev.start_date, p.start_date) : null;
                return `
                  <li class="period-item period-item-rich">
                    <div class="period-item-main">
                      <span class="tag pink">${U.esc(p.start_date)}</span>
                      <span class="text-soft">→</span>
                      <span class="tag pink">${U.esc(p.end_date)}</span>
                    </div>
                    <div class="period-item-meta">
                      <span class="period-days">本次 ${days} 天</span>
                      ${gap != null ? `<span class="period-gap">距上次 ${gap} 天</span>` : '<span class="period-gap period-first">首次记录</span>'}
                    </div>
                    <button class="todo-icon-btn ml-auto" data-pd-remove="${p.id}"><span data-icon="trash"></span></button>
                  </li>
                `;
              }).join('')}
            </ul>`}
      </article>
    `;
    view.innerHTML = html;

    // 重新填充图标
    view.querySelectorAll('[data-icon]').forEach(el => {
      const n = el.getAttribute('data-icon');
      if (icons[n]) el.innerHTML = icons[n]();
    });

    // 确认 / 重置
    view.querySelector('#confirmPick').addEventListener('click', confirmPick);
    view.querySelector('#resetPick').addEventListener('click', resetPick);

    // 日历单元格点击
    view.querySelectorAll('[data-cal-day]').forEach(el => {
      el.addEventListener('click', () => onDayClick(el.dataset.calDay));
      el.addEventListener('mouseenter', () => {
        if (PeriodPage.state.picking) {
          PeriodPage.state.hoverDate = el.dataset.calDay;
          updateCalendarPreview();
        }
      });
    });

    // 月份切换
    view.querySelector('[data-month-prev]').addEventListener('click', () => shiftMonth(-1));
    view.querySelector('[data-month-next]').addEventListener('click', () => shiftMonth(1));
  };

  /* ---------- 日历 ---------- */
  async function renderMonthCalendar() {
    const d = PeriodPage.state.date;
    const year = d.getFullYear();
    const month = d.getMonth();
    const cells = U.monthGrid(year, month);

    // 已记录的经期
    const list = await Store.listPeriod();
    const periodSet = new Set();
    list.forEach(p => {
      const s = new Date(p.start_date);
      const e = new Date(p.end_date);
      for (let dt = new Date(s); dt <= e; dt.setDate(dt.getDate() + 1)) {
        periodSet.add(U.today(dt));
      }
    });
    // 预测日
    const predictedSet = new Set();
    const next = await Store.predictedNext();
    if (next) {
      const nd = new Date(next);
      if (nd.getFullYear() === year && nd.getMonth() === month) {
        for (let i = 0; i < 5; i++) {
          const x = new Date(nd);
          x.setDate(x.getDate() + i);
          if (x.getFullYear() === year && x.getMonth() === month) predictedSet.add(U.today(x));
        }
      }
    }

    const { pickStart, pickEnd, picking, hoverDate } = PeriodPage.state;
    // 当前选择区间（含 hover 预览）
    const pickRange = new Set();
    if (pickStart) {
      const end = pickEnd || (picking && hoverDate ? hoverDate : null);
      if (end) {
        const s = new Date(pickStart), e = new Date(end);
        if (s > e) { const t = s; s.setDate(s.getDate()); e.setDate(e.getDate()); }
        const realS = pickStart < end ? new Date(pickStart) : new Date(end);
        const realE = pickStart < end ? new Date(end) : new Date(pickStart);
        for (let dt = new Date(realS); dt <= realE; dt.setDate(dt.getDate() + 1)) {
          pickRange.add(U.today(dt));
        }
      } else {
        pickRange.add(pickStart);
      }
    }

    return `
      <div class="cal-month-bar row">
        <button class="btn-icon" data-month-prev>‹</button>
        <div class="cal-month-text">${year} 年 ${month + 1} 月</div>
        <button class="btn-icon" data-month-next>›</button>
      </div>
      <div class="calendar mt-md">
        ${['日','一','二','三','四','五','六'].map(w => `<div class="cal-head">${w}</div>`).join('')}
        ${cells.map(c => {
          if (!c) return `<div class="cal-cell empty"></div>`;
          const ds = U.today(c);
          const isPeriod = periodSet.has(ds);
          const isPred = predictedSet.has(ds);
          const isPickStart = pickStart === ds;
          const isPickEnd = pickEnd === ds;
          const isPickRange = pickRange.has(ds);
          const isToday = ds === U.today();
          return `<div class="cal-cell ${isPeriod ? 'period' : ''} ${isPred ? 'predicted' : ''} ${isPickRange ? 'pick-range' : ''} ${isPickStart ? 'pick-start' : ''} ${isPickEnd ? 'pick-end' : ''} ${isToday ? 'is-today' : ''}"
                     data-cal-day="${ds}">
            <span class="cal-day">${c.getDate()}</span>
            ${isPeriod ? '<span class="cal-tag">经期</span>' : ''}
            ${isPred ? '<span class="cal-tag pred">预测</span>' : ''}
            ${isPickStart ? '<span class="cal-tag pick">起</span>' : ''}
            ${isPickEnd ? '<span class="cal-tag pick">止</span>' : ''}
          </div>`;
        }).join('')}
      </div>
      <div class="row mt-md gap-md text-soft" style="font-size:12px; flex-wrap: wrap;">
        <span><span class="legend-dot" style="background:#FFB3B3;"></span> 经期</span>
        <span><span class="legend-dot" style="background:#B3E5FC;"></span> 预测</span>
        <span><span class="legend-dot" style="background:#FFC857;"></span> 选择中</span>
        <span><span class="legend-dot" style="background:#FF8B47;"></span> 今天</span>
      </div>
    `;
  }

  function onDayClick(ds) {
    if (!PeriodPage.state.picking) {
      // 第一次点击：选开始
      PeriodPage.state.pickStart = ds;
      PeriodPage.state.pickEnd = null;
      PeriodPage.state.picking = true;
    } else {
      // 第二次点击：选结束
      if (ds < PeriodPage.state.pickStart) {
        // 反了，把较小的作为开始
        PeriodPage.state.pickEnd = PeriodPage.state.pickStart;
        PeriodPage.state.pickStart = ds;
      } else {
        PeriodPage.state.pickEnd = ds;
      }
      PeriodPage.state.picking = false;
    }
    PeriodPage.render();
  }

  function updateCalendarPreview() {
    // 只更新日历部分，避免整页重渲染
    const calWrap = view.querySelector('.calendar');
    if (!calWrap) return;
    // 简单方案：重新渲染整个页面（hover 频率不高，可接受）
    // 为性能考虑，这里只更新 pick-range 类
    const { pickStart, hoverDate, picking } = PeriodPage.state;
    view.querySelectorAll('[data-cal-day]').forEach(el => {
      const ds = el.dataset.calDay;
      el.classList.remove('pick-range', 'pick-start', 'pick-end');
      if (pickStart && picking && hoverDate) {
        const s = pickStart < hoverDate ? pickStart : hoverDate;
        const e = pickStart < hoverDate ? hoverDate : pickStart;
        if (ds >= s && ds <= e) el.classList.add('pick-range');
        if (ds === pickStart) el.classList.add('pick-start');
      }
    });
  }

  function confirmPick() {
    const { pickStart, pickEnd } = PeriodPage.state;
    if (!pickStart || !pickEnd) {
      toast('请先在日历上选择起止日期');
      return;
    }
    if (pickEnd < pickStart) {
      toast('结束日期不能早于开始日期');
      return;
    }
    Store.addPeriod({ id: U.uuid(), start_date: pickStart, end_date: pickEnd });
    resetPick();
    PeriodPage.render();
    toast('已添加经期记录');
  }

  function resetPick() {
    PeriodPage.state.pickStart = null;
    PeriodPage.state.pickEnd = null;
    PeriodPage.state.picking = false;
    PeriodPage.state.hoverDate = null;
    PeriodPage.render();
  }

  function shiftMonth(delta) {
    const d = new Date(PeriodPage.state.date);
    d.setMonth(d.getMonth() + delta);
    PeriodPage.state.date = d;
    PeriodPage.render();
  }

  function daysBetween(a, b) {
    return Math.round((new Date(b) - new Date(a)) / 86400000);
  }

  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 250); }, 1500);
  }

  // 删除事件用委托（因为列表是动态的）
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-pd-remove]');
    if (!btn) return;
    if (!confirm('确定删除这条记录吗？')) return;
    Store.removePeriod(btn.dataset.pdRemove);
    PeriodPage.render();
  });

  window.PeriodPage = PeriodPage;
})();