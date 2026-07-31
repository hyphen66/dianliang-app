/* ===========================================================
 * settings.js — 设置
 * =========================================================== */
(function () {
  const SettingsPage = {};

  SettingsPage.render = async function () {
    const s = await Store.getSettings();
    const html = `
      <div class="page-head">
        <div>
          <h1 class="page-title">⚙️ 设置</h1>
          <p class="page-sub">个性化你的体验</p>
        </div>
      </div>

      <article class="card">
        <h3 class="card-title">👤 个人信息</h3>
        <div class="row gap-md">
          <div style="flex:1;">
            <label class="label">昵称</label>
            <input class="input" id="nickname" value="${U.esc(s.nickname)}" placeholder="给自己起个名字"/>
          </div>
          <div style="width:180px;">
            <label class="label">头像</label>
            <div class="avatar-pick">
              ${['#FFB3B3','#B3E5FC','#FFC857','#A8D8B9','#FFD9B3'].map(c => `
                <button class="avatar-dot" data-color="${c}" style="background:${c};" aria-label="选择头像颜色"></button>
              `).join('')}
            </div>
          </div>
        </div>
        <button class="btn mt-md" data-save>💾 保存</button>
      </article>

      <article class="card mt-lg">
        <h3 class="card-title">🎨 偏好</h3>
        <div class="row gap-md">
          <label class="row gap-sm" style="cursor:pointer;">
            <input type="checkbox" id="collapsedPref" ${s.sidebarCollapsed ? 'checked' : ''}/>
            <span>默认收起侧边栏</span>
          </label>
        </div>
      </article>

      <article class="card mt-lg">
        <h3 class="card-title">🗃️ 数据</h3>
        <p class="text-soft">所有数据保存在浏览器本地（localStorage）。可导出备份或清空。</p>
        <div class="row mt-md">
          <button class="btn secondary" data-export>📤 导出 JSON</button>
          <button class="btn danger" data-clear>🗑 清空所有数据</button>
        </div>
      </article>

      <article class="card mt-lg">
        <h3 class="card-title">ℹ️ 关于</h3>
        <p class="text-soft">
          <strong>电量加满，快乐加倍</strong> — 治愈手绘风格的个人生活管理 App<br/>
          每天给自己充满电，快乐自然会翻倍 ☀️<br/>
          <span style="font-size:12px;">版本 V2.2 · 2026</span>
        </p>
      </article>
    `;
    view.innerHTML = html;

    view.querySelector('[data-save]').addEventListener('click', async () => {
      const next = await Store.getSettings();
      next.nickname = view.querySelector('#nickname').value.trim() || '小朋友';
      next.sidebarCollapsed = view.querySelector('#collapsedPref').checked;
      if (window._pendingColor) next.avatarColor = window._pendingColor;
      await Store.setSettings(next);
      toast('已保存');
      SettingsPage.render();
    });

    view.querySelectorAll('.avatar-dot').forEach(el => {
      el.addEventListener('click', () => {
        window._pendingColor = el.dataset.color;
        view.querySelectorAll('.avatar-dot').forEach(b => b.classList.remove('selected'));
        el.classList.add('selected');
      });
    });

    view.querySelector('[data-export]').addEventListener('click', () => {
      const data = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('dianliang.v1.')) data[k] = localStorage.getItem(k);
      }
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dianliang-backup-${U.today()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    view.querySelector('[data-clear]').addEventListener('click', () => {
      if (!confirm('确定清空所有数据吗？此操作不可恢复！')) return;
      Object.keys(localStorage).filter(k => k.startsWith('dianliang.v1.')).forEach(k => localStorage.removeItem(k));
      toast('已清空，刷新页面生效');
      setTimeout(() => location.reload(), 600);
    });
  };

  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 250); }, 1200);
  }

  window.SettingsPage = SettingsPage;
})();