/* ===========================================================
 * icons.js — 自绘手绘风 SVG 图标库
 * 所有图标使用棕褐主色 + 蜜橙点缀，圆润、童趣
 * 用法：window.icons.<name>() 或 data-icon="<name>" 自动填充
 * =========================================================== */
(function (global) {
  const BROWN = '#8B5A3C';
  const ORANGE = '#FF8B47';
  const YELLOW = '#FFC857';
  const BLUE = '#B3E5FC';
  const PINK = '#FFB3B3';
  const GREEN = '#A8D8B9';
  const RED = '#E76F51';
  const stroke = (n) => `stroke="${BROWN}" stroke-width="${n || 1.6}" stroke-linecap="round" stroke-linejoin="round" fill="none"`;

  const icons = {
    home: () => `
      <svg viewBox="0 0 32 32">
        <path d="M5 14 L16 5 L27 14 L27 26 Q27 28 25 28 L7 28 Q5 28 5 26 Z" ${stroke(1.8)} fill="#FFE3CC"/>
        <path d="M13 28 L13 19 L19 19 L19 28" ${stroke(1.6)} fill="#FFC857"/>
        <circle cx="22" cy="20" r="1.4" fill="${ORANGE}"/>
      </svg>`,

    plan: () => `
      <svg viewBox="0 0 32 32">
        <rect x="5" y="7" width="22" height="22" rx="3" ${stroke(1.6)} fill="#FFF6E5"/>
        <path d="M5 12 L27 12" ${stroke(1.6)}/>
        <path d="M11 5 L11 10 M21 5 L21 10" ${stroke(1.8)}/>
        <circle cx="11" cy="18" r="1.4" fill="${ORANGE}"/>
        <circle cx="16" cy="18" r="1.4" fill="${ORANGE}"/>
        <circle cx="21" cy="18" r="1.4" fill="${ORANGE}"/>
        <path d="M11 23 L13 23 M16 23 L20 23" ${stroke(1.4)}/>
      </svg>`,

    english: () => `
      <svg viewBox="0 0 32 32">
        <path d="M6 10 Q6 6 10 6 L22 6 Q26 6 26 10 L26 22 Q26 26 22 26 L10 26 Q6 26 6 22 Z" ${stroke(1.6)} fill="#D9F1FD"/>
        <text x="16" y="20" text-anchor="middle" font-family="Caveat, cursive" font-size="14" font-weight="700" fill="${BROWN}">A+</text>
      </svg>`,

    news: () => `
      <svg viewBox="0 0 32 32">
        <rect x="6" y="5" width="20" height="22" rx="2" ${stroke(1.6)} fill="#FFF6E5"/>
        <path d="M9 10 L23 10 M9 14 L21 14 M9 18 L19 18" ${stroke(1.4)}/>
        <circle cx="24" cy="8" r="3" fill="${ORANGE}" stroke="${BROWN}" stroke-width="1.4"/>
      </svg>`,

    trending: () => `
      <svg viewBox="0 0 32 32">
        <path d="M6 24 Q9 22 11 18 Q13 14 16 14 Q19 14 21 18 Q23 22 26 22" ${stroke(1.8)} fill="none"/>
        <path d="M22 8 L26 8 L26 12" ${stroke(1.8)}/>
        <path d="M26 8 L20 16" ${stroke(1.8)}/>
        <circle cx="11" cy="18" r="2" fill="${ORANGE}" stroke="${BROWN}" stroke-width="1.4"/>
        <circle cx="21" cy="18" r="2" fill="${ORANGE}" stroke="${BROWN}" stroke-width="1.4"/>
      </svg>`,

    exercise: () => `
      <svg viewBox="0 0 32 32">
        <circle cx="16" cy="16" r="10" ${stroke(1.6)} fill="#FFE2E2"/>
        <path d="M11 13 L11 19 M21 13 L21 19" ${stroke(2.4)}/>
        <path d="M11 16 L21 16" ${stroke(2.4)}/>
      </svg>`,

    period: () => `
      <svg viewBox="0 0 32 32">
        <path d="M22 6 Q14 10 14 18 Q14 24 18 24 Q24 24 24 16 Q24 8 18 8" ${stroke(1.8)} fill="#D9F1FD"/>
        <circle cx="20" cy="10" r="1.2" fill="${ORANGE}"/>
        <circle cx="11" cy="20" r="1" fill="${ORANGE}"/>
      </svg>`,

    settings: () => `
      <svg viewBox="0 0 32 32">
        <circle cx="16" cy="16" r="3.5" ${stroke(1.6)} fill="#FFF1E2"/>
        <path d="M16 5 L16 8 M16 24 L16 27 M5 16 L8 16 M24 16 L27 16 M8.2 8.2 L10.3 10.3 M21.7 21.7 L23.8 23.8 M8.2 23.8 L10.3 21.7 M21.7 10.3 L23.8 8.2" ${stroke(1.6)}/>
      </svg>`,

    // 装饰用
    spark: () => `
      <svg viewBox="0 0 24 24">
        <path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="${YELLOW}" stroke="${BROWN}" stroke-width="1.2" stroke-linejoin="round"/>
      </svg>`,

    flower: () => `
      <svg viewBox="0 0 24 24">
        <circle cx="12" cy="6"  r="2.5" fill="${PINK}" stroke="${BROWN}" stroke-width="1"/>
        <circle cx="6"  cy="12" r="2.5" fill="${PINK}" stroke="${BROWN}" stroke-width="1"/>
        <circle cx="18" cy="12" r="2.5" fill="${PINK}" stroke="${BROWN}" stroke-width="1"/>
        <circle cx="12" cy="18" r="2.5" fill="${PINK}" stroke="${BROWN}" stroke-width="1"/>
        <circle cx="12" cy="12" r="2"   fill="${YELLOW}" stroke="${BROWN}" stroke-width="1"/>
      </svg>`,

    arrow_right: () => `
      <svg viewBox="0 0 24 24">
        <path d="M9 6 L15 12 L9 18" ${stroke(2)} fill="none"/>
      </svg>`,

    arrow_left: () => `
      <svg viewBox="0 0 24 24">
        <path d="M15 6 L9 12 L15 18" ${stroke(2)} fill="none"/>
      </svg>`,

    check: () => `
      <svg viewBox="0 0 24 24">
        <path d="M5 12 L10 17 L19 7" ${stroke(2.6)} fill="none"/>
      </svg>`,

    plus: () => `
      <svg viewBox="0 0 24 24">
        <path d="M12 5 L12 19 M5 12 L19 12" ${stroke(2.2)} fill="none"/>
      </svg>`,

    play: () => `
      <svg viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="10" fill="#FFE3CC" stroke="${BROWN}" stroke-width="1.4"/>
        <path d="M10 8 L16 12 L10 16 Z" fill="${ORANGE}" stroke="${BROWN}" stroke-width="1.2" stroke-linejoin="round"/>
      </svg>`,

    calendar: () => `
      <svg viewBox="0 0 24 24">
        <rect x="4" y="6" width="16" height="14" rx="2" ${stroke(1.4)} fill="#FFF6E5"/>
        <path d="M4 10 L20 10" ${stroke(1.4)}/>
        <path d="M8 4 L8 8 M16 4 L16 8" ${stroke(1.6)}/>
        <circle cx="9"  cy="14" r="1.2" fill="${ORANGE}"/>
        <circle cx="12" cy="14" r="1.2" fill="${ORANGE}"/>
        <circle cx="15" cy="14" r="1.2" fill="${ORANGE}"/>
      </svg>`,

    breakfast: () => `
      <svg viewBox="0 0 32 32">
        <ellipse cx="16" cy="22" rx="11" ry="3" fill="#F5EFE3" stroke="${BROWN}" stroke-width="1.2"/>
        <ellipse cx="16" cy="20" rx="10" ry="6" fill="#FFF6E5" stroke="${BROWN}" stroke-width="1.4"/>
        <circle cx="13" cy="18" r="1.4" fill="${PINK}"/>
        <circle cx="18" cy="20" r="1.2" fill="${ORANGE}"/>
        <path d="M16 14 Q14 10 16 8 Q18 10 16 14" fill="${YELLOW}" stroke="${BROWN}" stroke-width="1"/>
      </svg>`,

    lunch: () => `
      <svg viewBox="0 0 32 32">
        <circle cx="16" cy="18" r="10" fill="#FFF6E5" stroke="${BROWN}" stroke-width="1.4"/>
        <circle cx="16" cy="18" r="6" fill="${GREEN}" stroke="${BROWN}" stroke-width="1.2"/>
        <circle cx="14" cy="16" r="1" fill="${RED}"/>
        <circle cx="18" cy="20" r="1" fill="${ORANGE}"/>
        <circle cx="16" cy="18" r="1.2" fill="${YELLOW}"/>
      </svg>`,

    dinner: () => `
      <svg viewBox="0 0 32 32">
        <path d="M8 12 Q8 22 16 22 Q24 22 24 12 Z" fill="#D9F1FD" stroke="${BROWN}" stroke-width="1.4"/>
        <path d="M8 12 L24 12" ${stroke(1.6)}/>
        <path d="M16 12 L16 22" ${stroke(1.2)}/>
        <circle cx="12" cy="16" r="1.2" fill="${ORANGE}"/>
        <circle cx="20" cy="18" r="1" fill="${GREEN}"/>
      </svg>`,

    star: () => `
      <svg viewBox="0 0 24 24">
        <path d="M12 3 L14.5 9 L21 10 L16 14.5 L17.5 21 L12 17.5 L6.5 21 L8 14.5 L3 10 L9.5 9 Z" fill="${YELLOW}" stroke="${BROWN}" stroke-width="1.2" stroke-linejoin="round"/>
      </svg>`,

    heart: () => `
      <svg viewBox="0 0 24 24">
        <path d="M12 20 Q4 14 4 9 Q4 5 8 5 Q10 5 12 8 Q14 5 16 5 Q20 5 20 9 Q20 14 12 20 Z" fill="${PINK}" stroke="${BROWN}" stroke-width="1.2" stroke-linejoin="round"/>
      </svg>`,

    trash: () => `
      <svg viewBox="0 0 24 24">
        <path d="M6 8 L18 8 L17 21 L7 21 Z" ${stroke(1.6)} fill="#FFE2E2"/>
        <path d="M4 8 L20 8" ${stroke(1.6)}/>
        <path d="M9 8 L9 5 Q9 4 10 4 L14 4 Q15 4 15 5 L15 8" ${stroke(1.4)}/>
      </svg>`,

    edit: () => `
      <svg viewBox="0 0 24 24">
        <path d="M4 20 L4 16 L15 5 L19 9 L8 20 Z" ${stroke(1.6)} fill="#FFF6E5"/>
        <path d="M13 7 L17 11" ${stroke(1.6)}/>
      </svg>`,

    stock: () => `
      <svg viewBox="0 0 32 32">
        <rect x="5" y="6" width="22" height="20" rx="2" ${stroke(1.6)} fill="#FFF6E5"/>
        <path d="M5 14 L27 14" ${stroke(1.2)}/>
        <path d="M5 20 L27 20" ${stroke(1.2)}/>
        <path d="M14 22 L18 22" ${stroke(1.2)}/>
        <path d="M9 26 L11 22 L13 24 L16 20 L19 23 L23 19" ${stroke(1.8)} fill="none"/>
        <path d="M23 19 L23 22 L20 22" ${stroke(1.4)} fill="none"/>
      </svg>`,

    fire: () => `
      <svg viewBox="0 0 24 24">
        <path d="M12 22 Q4 18 4 12 Q4 7 8 5 Q7 9 10 10 Q9 5 12 3 Q15 6 14 10 Q17 9 16 5 Q20 7 20 12 Q20 18 12 22 Z" fill="${ORANGE}" stroke="${BROWN}" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M12 22 Q9 19 9 16 Q9 14 11 13 Q11 15 12 16 Q14 15 14 13 Q15 14 15 16 Q15 19 12 22 Z" fill="${YELLOW}"/>
      </svg>`,

    search: () => `
      <svg viewBox="0 0 24 24">
        <circle cx="11" cy="11" r="6" ${stroke(1.8)} fill="#FFF1E2"/>
        <path d="M15.5 15.5 L20 20" ${stroke(2)} fill="none"/>
      </svg>`,

    filter: () => `
      <svg viewBox="0 0 24 24">
        <path d="M4 6 L20 6 L14 13 L14 19 L10 21 L10 13 Z" ${stroke(1.6)} fill="#FFF1E2"/>
      </svg>`,

    refresh: () => `
      <svg viewBox="0 0 24 24">
        <path d="M5 12 Q5 5 12 5 Q17 5 19 9 M19 4 L19 9 L14 9" ${stroke(1.8)} fill="none"/>
        <path d="M19 12 Q19 19 12 19 Q7 19 5 15 M5 20 L5 15 L10 15" ${stroke(1.8)} fill="none"/>
      </svg>`,

    moon: () => `
      <svg viewBox="0 0 24 24">
        <path d="M19 16 Q14 18 10 14 Q6 10 8 5 Q3 7 3 13 Q3 19 9 21 Q15 22 19 16 Z" fill="${YELLOW}" stroke="${BROWN}" stroke-width="1.4" stroke-linejoin="round"/>
        <circle cx="15" cy="7" r="0.8" fill="${BROWN}"/>
        <circle cx="19" cy="10" r="0.6" fill="${BROWN}"/>
      </svg>`,

    sun: () => `
      <svg viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="5" fill="${YELLOW}" stroke="${BROWN}" stroke-width="1.4"/>
        <path d="M12 3 L12 6 M12 18 L12 21 M3 12 L6 12 M18 12 L21 12 M5.5 5.5 L7.5 7.5 M16.5 16.5 L18.5 18.5 M5.5 18.5 L7.5 16.5 M16.5 7.5 L18.5 5.5" ${stroke(1.6)} fill="none"/>
      </svg>`,

    clock: () => `
      <svg viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="9" ${stroke(1.6)} fill="#FFF6E5"/>
        <path d="M12 7 L12 12 L16 14" ${stroke(1.8)} fill="none"/>
      </svg>`,
  };

  global.icons = icons;

  // 自动填充 data-icon
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-icon]').forEach(el => {
      const name = el.getAttribute('data-icon');
      if (icons[name]) el.innerHTML = icons[name]();
    });
  });
})(window);