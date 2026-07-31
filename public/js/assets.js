/* ===========================================================
 * assets.js — SVG 插画与封面占位
 * 女孩+猫咪、装饰插画、B站/小红书封面占位
 * =========================================================== */
(function (global) {
  const A = {};

  const BROWN = '#8B5A3C';
  const ORANGE = '#FF8B47';
  const YELLOW = '#FFC857';
  const BLUE = '#B3E5FC';
  const PINK = '#FFB3B3';
  const GREEN = '#A8D8B9';
  const stroke = (n, c) => `stroke="${c || BROWN}" stroke-width="${n || 1.6}" stroke-linecap="round" stroke-linejoin="round" fill="none"`;

  // 女孩 + 猫咪 治愈插画
  A.girlWithCat = function () {
    return `
    <svg viewBox="0 0 320 220" xmlns="http://www.w3.org/2000/svg" class="illus">
      <!-- 灯 -->
      <path d="M150 4 L150 30" ${stroke(1.4, BROWN)}/>
      <path d="M134 30 L166 30 L160 46 L140 46 Z" fill="${YELLOW}" ${stroke(1.6)}/>
      <circle cx="150" cy="50" r="3" fill="${YELLOW}"/>

      <!-- 桌子 -->
      <path d="M30 130 L290 130" ${stroke(1.8, BROWN)}/>
      <path d="M40 130 L40 200" ${stroke(1.4, BROWN)}/>
      <path d="M280 130 L280 200" ${stroke(1.4, BROWN)}/>

      <!-- 蛋糕 -->
      <ellipse cx="105" cy="145" rx="22" ry="6" fill="#F5EFE3" ${stroke(1.4)}/>
      <rect x="83" y="135" width="44" height="10" rx="2" fill="${PINK}" ${stroke(1.4)}/>
      <path d="M105 134 L105 122" ${stroke(1.4)}/>
      <path d="M105 122 Q102 119 104 116" ${stroke(1.4)}/>
      <circle cx="105" cy="115" r="1.5" fill="${ORANGE}"/>

      <!-- 杯子 -->
      <path d="M255 145 L255 130 Q255 124 261 124 L275 124 Q281 124 281 130 L281 145 Q281 150 276 150 L260 150 Q255 150 255 145 Z" fill="${BLUE}" ${stroke(1.4)}/>
      <path d="M281 134 Q287 134 287 138 Q287 142 281 142" ${stroke(1.4)}/>
      <path d="M263 122 Q261 118 263 115" ${stroke(1.2, BROWN)}/>
      <path d="M268 122 Q266 118 268 115" ${stroke(1.2, BROWN)}/>

      <!-- 猫咪 -->
      <g transform="translate(150,80)">
        <!-- 头 -->
        <ellipse cx="0" cy="20" rx="38" ry="32" fill="#FFFFFF" ${stroke(1.8)}/>
        <!-- 耳朵 -->
        <path d="M-30 0 L-22 18 L-12 8 Z" fill="#FFFFFF" ${stroke(1.6)}/>
        <path d="M30 0 L22 18 L12 8 Z" fill="#FFFFFF" ${stroke(1.6)}/>
        <path d="M-26 6 L-22 14 L-18 8 Z" fill="${PINK}"/>
        <path d="M26 6 L22 14 L18 8 Z" fill="${PINK}"/>
        <!-- 眼睛 -->
        <ellipse cx="-14" cy="20" rx="3.5" ry="4.5" fill="${BROWN}"/>
        <ellipse cx="14" cy="20" rx="3.5" ry="4.5" fill="${BROWN}"/>
        <circle cx="-13" cy="19" r="1" fill="#FFFFFF"/>
        <circle cx="15" cy="19" r="1" fill="#FFFFFF"/>
        <!-- 鼻子嘴 -->
        <path d="M-2 26 Q0 28 2 26" ${stroke(1.4, BROWN)} fill="${PINK}"/>
        <path d="M0 28 L0 31" ${stroke(1.2, BROWN)}/>
        <path d="M-5 31 Q0 34 5 31" ${stroke(1.2, BROWN)}/>
        <!-- 胡须 -->
        <path d="M-30 26 L-18 27 M-30 30 L-18 30" ${stroke(1, BROWN)}/>
        <path d="M30 26 L18 27 M30 30 L18 30" ${stroke(1, BROWN)}/>
        <!-- 蝴蝶结 -->
        <path d="M-3 8 L-12 4 L-12 12 Z" fill="${ORANGE}" ${stroke(1.2)}/>
        <path d="M3 8 L12 4 L12 12 Z" fill="${ORANGE}" ${stroke(1.2)}/>
        <circle cx="0" cy="8" r="2" fill="${YELLOW}" ${stroke(1.2)}/>
      </g>

      <!-- Welcome 对话框 -->
      <g transform="translate(208,40)">
        <path d="M0 0 Q-4 0 -4 6 L-4 22 Q-4 28 2 28 L20 28 L26 34 L24 28 L42 28 Q48 28 48 22 L48 6 Q48 0 44 0 Z" fill="${BLUE}" ${stroke(1.4)}/>
        <text x="22" y="19" text-anchor="middle" font-family="Caveat, cursive" font-size="16" font-weight="700" fill="${BROWN}">Welcome!</text>
      </g>

      <!-- 汤勺装饰 -->
      <g transform="translate(40,140)">
        <path d="M0 0 L20 0" ${stroke(1.4, BROWN)}/>
        <ellipse cx="-4" cy="0" rx="8" ry="5" fill="${YELLOW}" ${stroke(1.2)}/>
      </g>

      <!-- 装饰小圆点 -->
      <circle cx="50" cy="50" r="2" fill="${PINK}"/>
      <circle cx="270" cy="50" r="2" fill="${BLUE}"/>
      <circle cx="300" cy="100" r="1.5" fill="${YELLOW}"/>
      <circle cx="20" cy="100" r="1.5" fill="${GREEN}"/>
    </svg>`;
  };

  // 单独猫咪头像
  A.catAvatar = function (color) {
    const c = color || PINK;
    return `
    <svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
      <circle cx="40" cy="40" r="40" fill="${c}"/>
      <g transform="translate(40,42)">
        <ellipse cx="0" cy="0" rx="22" ry="20" fill="#FFFFFF" ${stroke(1.6)}/>
        <path d="M-18 -10 L-12 4 L-6 -2 Z" fill="#FFFFFF" ${stroke(1.4)}/>
        <path d="M18 -10 L12 4 L6 -2 Z" fill="#FFFFFF" ${stroke(1.4)}/>
        <ellipse cx="-8" cy="0" rx="2" ry="3" fill="${BROWN}"/>
        <ellipse cx="8" cy="0" rx="2" ry="3" fill="${BROWN}"/>
        <path d="M0 6 Q-2 8 0 10 Q2 8 0 6" fill="${PINK}"/>
        <path d="M-3 10 Q0 12 3 10" ${stroke(1, BROWN)}/>
      </g>
    </svg>`;
  };

  // 封面占位（基于标题生成配色）
  A.cover = function (title, seed) {
    const palettes = [
      [PINK, YELLOW],
      [BLUE, '#A8D8B9'],
      [YELLOW, ORANGE],
      ['#E2C7FF', PINK],
      ['#FFD9B3', YELLOW],
      ['#C5E1A5', YELLOW],
      ['#FFB199', PINK],
      ['#B5EAD7', BLUE],
    ];
    const idx = (seed || 0) % palettes.length;
    const [a, b] = palettes[idx];
    const letter = (title || '·').trim().charAt(0).toUpperCase();
    return `
    <svg viewBox="0 0 240 140" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="g${seed || 0}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${a}"/>
          <stop offset="100%" stop-color="${b}"/>
        </linearGradient>
      </defs>
      <rect width="240" height="140" fill="url(#g${seed || 0})"/>
      <text x="120" y="90" text-anchor="middle" font-family="Caveat, cursive" font-size="64" font-weight="700" fill="${BROWN}" opacity=".55">${U.esc(letter)}</text>
    </svg>`;
  };

  global.A = A;
})(window);