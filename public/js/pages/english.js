/* ===========================================================
 * english.js — 英语学习（句型 / 口语 / 听力 + 历史记录）
 * =========================================================== */
(function () {
  const EnglishPage = { state: { tab: 'phrase', date: U.today(), showHistory: false, blind: false } };

  EnglishPage.render = async function () {
    const daily = await Store.getEnglishDaily(EnglishPage.state.date);
    const learned = await Store.learnedDays();
    const streak = await Store.streakDays();

    const html = `
      <div class="page-head">
        <div>
          <h1 class="page-title">🗣️ 英语学习</h1>
          <p class="page-sub">每天都是新内容，历史可回看</p>
        </div>
        <div class="row">
          <div class="stat"><span class="stat-num">${learned}</span><span class="stat-label">已学天数</span></div>
          <div class="stat"><span class="stat-num">${streak}</span><span class="stat-label">连续天数</span></div>
        </div>
      </div>

      <div class="tabs">
        <button class="tab ${EnglishPage.state.tab === 'phrase' ? 'active' : ''}" data-tab="phrase">📝 日常句型</button>
        <button class="tab ${EnglishPage.state.tab === 'pronunciation' ? 'active' : ''}" data-tab="pronunciation">🎯 口语训练</button>
        <button class="tab ${EnglishPage.state.tab === 'listening' ? 'active' : ''}" data-tab="listening">🎧 听力训练</button>
        <button class="tab ghost" data-history>📚 学习记录</button>
      </div>

      <div class="date-bar">
        <button class="btn-icon" data-date-prev>‹</button>
        <div class="date-bar-text">
          <div class="date-bar-date">${formatDate(EnglishPage.state.date)}</div>
          <div class="date-bar-week">${U.weekLabel[new Date(EnglishPage.state.date).getDay()]}</div>
        </div>
        <button class="btn-icon" data-date-next>›</button>
        <button class="btn ghost ml-md" data-date-today>今天</button>
      </div>

      <div id="englishContent"></div>
    `;
    view.innerHTML = html;

    view.querySelectorAll('[data-tab]').forEach(el => {
      el.addEventListener('click', () => {
        EnglishPage.state.tab = el.dataset.tab;
        EnglishPage.state.showHistory = false;
        EnglishPage.render();
      });
    });
    view.querySelector('[data-history]').addEventListener('click', () => {
      EnglishPage.state.showHistory = true;
      EnglishPage.render();
    });
    view.querySelector('[data-date-prev]').addEventListener('click', () => shiftDate(-1));
    view.querySelector('[data-date-next]').addEventListener('click', () => shiftDate(1));
    view.querySelector('[data-date-today]').addEventListener('click', () => {
      EnglishPage.state.date = U.today();
      EnglishPage.render();
    });

    renderContent(daily);
  };

  function shiftDate(delta) {
    const d = new Date(EnglishPage.state.date);
    d.setDate(d.getDate() + delta);
    EnglishPage.state.date = U.today(d);
    EnglishPage.render();
  }

  async function renderContent(daily) {
    const c = view.querySelector('#englishContent');
    if (EnglishPage.state.showHistory) {
      c.innerHTML = await renderHistory();
      bindHistory();
      return;
    }
    if (EnglishPage.state.tab === 'phrase') c.innerHTML = renderPhrase(daily.phrase);
    else if (EnglishPage.state.tab === 'pronunciation') c.innerHTML = renderPronunciation(daily.pronunciation);
    else if (EnglishPage.state.tab === 'listening') c.innerHTML = renderListening(daily.listening);
    bindTab();
  }

  /* ---------- 句型 ---------- */
  function renderPhrase(items) {
    if (!items || items.length === 0) return `<div class="empty"><div class="empty-icon" data-icon="english"></div><div>今日暂无内容</div></div>`;
    return `
      <div class="phrase-grid">
        ${items.map((it, i) => `
          <article class="card phrase-card">
            <div class="phrase-head">
              <span class="tag orange">${U.esc(it.scene || '日常')}</span>
              <span class="text-soft">句型 #${i + 1}</span>
            </div>
            <div class="phrase-en">${U.esc(it.en)}</div>
            <div class="phrase-zh">${U.esc(it.zh)}</div>
            <div class="row mt-md">
              <button class="btn secondary" data-speak="${U.esc(it.en)}" data-lang="en">🔊 朗读</button>
              <button class="btn ghost" data-speak="${U.esc(it.zh)}" data-lang="zh">翻译</button>
            </div>
          </article>
        `).join('')}
      </div>
    `;
  }

  /* ---------- 口语 ---------- */
  function renderPronunciation(items) {
    if (!items || items.length === 0) return `<div class="empty"><div class="empty-icon" data-icon="english"></div><div>今日暂无内容</div></div>`;
    return `
      <div class="pron-grid">
        ${items.map(it => `
          <article class="card pron-card">
            <div class="pron-word">${U.esc(it.word)}</div>
            <div class="pron-ipa">${U.esc(it.ipa)}</div>
            <div class="pron-tip">💡 ${U.esc(it.tip)}</div>
            <div class="row mt-md">
              <button class="btn" data-speak="${U.esc(it.word)}" data-rate="0.6">慢速</button>
              <button class="btn secondary" data-speak="${U.esc(it.word)}" data-rate="1">常速</button>
            </div>
          </article>
        `).join('')}
      </div>
    `;
  }

  /* ---------- 听力 ---------- */
  function renderListening(items) {
    if (!items || items.length === 0) return `<div class="empty"><div class="empty-icon" data-icon="english"></div><div>今日暂无内容</div></div>`;
    return items.map((it, idx) => {
      const fullText = it.dialogue.map(d => d.en).join(' ');
      return `
        <article class="card listening-card ${idx > 0 ? 'mt-lg' : ''}">
          <div class="row" style="justify-content: space-between;">
            <div>
              <div class="row gap-sm">
                <span class="tag orange">${U.esc(it.scene)}</span>
                <span class="tag yellow">第 ${idx + 1} 组 / ${items.length}</span>
              </div>
              <h3 class="card-title mt-sm" style="margin: 6px 0 0;">🎧 ${U.esc(it.title)}</h3>
            </div>
            <div class="row">
              <button class="btn ${EnglishPage.state.blind ? '' : 'secondary'}" data-blind>盲听</button>
              <button class="btn ${!EnglishPage.state.blind ? '' : 'secondary'}" data-subtitle>字幕</button>
            </div>
          </div>
          <div class="row mt-md">
            <button class="btn" data-listen-play data-text="${U.esc(fullText)}">▶ 播放对话</button>
            <button class="btn ghost" data-listen-stop>⏹ 停止</button>
          </div>
          <div class="dialogue mt-md ${EnglishPage.state.blind ? 'blind' : ''}">
            ${it.dialogue.map(d => `
              <div class="dialogue-line">
                <div class="dialogue-en">${U.esc(d.en)}</div>
                <div class="dialogue-zh">${U.esc(d.zh)}</div>
              </div>
            `).join('')}
          </div>
        </article>
      `;
    }).join('');
  }

  function bindTab() {
    view.querySelectorAll('[data-speak]').forEach(el => {
      el.addEventListener('click', () => {
        const text = el.dataset.speak;
        const lang = el.dataset.lang || 'en';
        const rate = el.dataset.rate ? parseFloat(el.dataset.rate) : 1;
        speak(text, lang, rate, el);
        markLearned();
      });
    });
    const playBtn = view.querySelector('[data-listen-play]');
    if (playBtn) {
      playBtn.addEventListener('click', () => speak(playBtn.dataset.text, 'en', 0.95, playBtn));
      markLearned();
    }
    const stopBtn = view.querySelector('[data-listen-stop]');
    if (stopBtn) stopBtn.addEventListener('click', () => stopSpeak());

    const blindBtn = view.querySelector('[data-blind]');
    if (blindBtn) blindBtn.addEventListener('click', async () => {
      EnglishPage.state.blind = true;
      renderContent(await Store.getEnglishDaily(EnglishPage.state.date));
    });
    const subBtn = view.querySelector('[data-subtitle]');
    if (subBtn) subBtn.addEventListener('click', async () => {
      EnglishPage.state.blind = false;
      renderContent(await Store.getEnglishDaily(EnglishPage.state.date));
    });
  }

  // 当前播放的 audio 元素 & 当前播放按钮
  let currentAudio = null;
  let currentBtn = null;

  function stopSpeak() {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio = null;
    }
    if (currentBtn) {
      currentBtn.classList.remove('playing');
      const orig = currentBtn.dataset.origHtml;
      if (orig) currentBtn.innerHTML = orig;
      currentBtn = null;
    }
    // 同时取消浏览器原生朗读（降级模式）
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }

  async function speak(text, lang, rate, btn) {
    // 停止上一个
    stopSpeak();

    // 按钮 loading 态
    if (btn) {
      currentBtn = btn;
      btn.dataset.origHtml = btn.innerHTML;
      btn.classList.add('playing');
      btn.innerHTML = '⏳ 生成中…';
      btn.disabled = true;
    }

    try {
      // 调用后端 Edge TTS
      const ttsLang = lang === 'zh' ? 'zh-CN' : 'en-US';
      const opts = { lang: ttsLang };
      if (rate && rate !== 1) opts.rate = rate;
      const blob = await Api.tts(text, opts);
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      currentAudio = audio;

      if (btn) {
        btn.innerHTML = '🔊 播放中…';
        btn.disabled = false;
      }

      audio.onended = () => {
        URL.revokeObjectURL(url);
        stopSpeak();
      };
      audio.onerror = () => {
        URL.revokeObjectURL(url);
        // 降级到浏览器原生
        fallbackSpeak(text, lang, rate, btn);
      };

      await audio.play();
    } catch (e) {
      console.warn('[TTS] Edge TTS 失败，降级到浏览器原生:', e.message);
      fallbackSpeak(text, lang, rate, btn);
    }
  }

  function fallbackSpeak(text, lang, rate, btn) {
    if (!('speechSynthesis' in window)) {
      if (btn) {
        btn.classList.remove('playing');
        btn.innerHTML = btn.dataset.origHtml || '🔊 朗读';
        btn.disabled = false;
        currentBtn = null;
      }
      toast('语音服务暂不可用');
      return;
    }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'zh' ? 'zh-CN' : 'en-US';
    u.rate = rate || 1;
    u.pitch = 1;
    u.onend = () => stopSpeak();
    u.onerror = () => stopSpeak();
    if (btn) {
      btn.innerHTML = '🔊 播放中…';
      btn.disabled = false;
    }
    speechSynthesis.speak(u);
  }

  async function markLearned() {
    await Store.markEnglishLearned(EnglishPage.state.date, EnglishPage.state.tab);
  }

  /* ---------- 历史 ---------- */
  async function renderHistory() {
    const hist = await Store.getEnglishHistory();
    if (hist.length === 0) return `<div class="empty"><div class="empty-icon" data-icon="calendar"></div><div>还没有学习记录</div></div>`;
    const dates = [...new Set(hist.map(x => x.split('|')[0]))].sort().reverse();
    const filter = EnglishPage.state.historyFilter || 'all';
    const labels = { phrase: '句型', pronunciation: '口语', listening: '听力' };

    return `
      <article class="card">
        <div class="row" style="justify-content: space-between;">
          <h3 class="card-title">📚 学习记录</h3>
          <div class="row gap-sm">
            <button class="tag ${filter === 'all' ? 'orange' : ''}" data-filter="all">全部</button>
            <button class="tag ${filter === 'phrase' ? 'orange' : ''}" data-filter="phrase">句型</button>
            <button class="tag ${filter === 'pronunciation' ? 'orange' : ''}" data-filter="pronunciation">口语</button>
            <button class="tag ${filter === 'listening' ? 'orange' : ''}" data-filter="listening">听力</button>
          </div>
        </div>
        <ul class="history-list">
          ${dates.map(d => {
            const dayHist = hist.filter(x => x.startsWith(d + '|'));
            const types = dayHist.map(x => x.split('|')[1]).filter(t => filter === 'all' || t === filter);
            if (types.length === 0) return '';
            const daily = ensureDailySync(d);
            return `
              <li class="history-day">
                <div class="history-date">
                  <strong>${formatDate(d)}</strong>
                  <span class="text-soft">${U.weekLabel[new Date(d).getDay()]}</span>
                </div>
                <div class="history-content">
                  ${types.map(t => {
                    const items = daily[t] || [];
                    return `
                      <div class="history-section">
                        <div class="tag orange">${labels[t]}</div>
                        ${items.map(it => {
                          if (t === 'phrase' || t === 'pronunciation') {
                            return `<div class="history-item">
                              <div>${U.esc(it.en || it.word)}</div>
                              <div class="text-soft" style="font-size:12px;">${U.esc(it.zh || it.tip || '')}</div>
                            </div>`;
                          }
                          if (t === 'listening') {
                            return `<div class="history-item">
                              <div>${U.esc(it.title)}</div>
                              <div class="text-soft" style="font-size:12px;">${U.esc(it.scene)}</div>
                            </div>`;
                          }
                        }).join('')}
                      </div>`;
                  }).join('')}
                </div>
              </li>`;
          }).join('')}
        </ul>
      </article>
    `;
  }

  function bindHistory() {
    view.querySelectorAll('[data-filter]').forEach(el => {
      el.addEventListener('click', () => {
        EnglishPage.state.historyFilter = el.dataset.filter;
        EnglishPage.render();
      });
    });
  }

  // 同步获取当日英语内容（从 localStorage 读取，历史展示用）
  function ensureDailySync(date) {
    try {
      const all = JSON.parse(localStorage.getItem('dianliang.v1.englishDaily') || '{}');
      return all[date] || { phrase: [], pronunciation: [], listening: [] };
    } catch (e) { return { phrase: [], pronunciation: [], listening: [] }; }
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

  window.EnglishPage = EnglishPage;
})();