/* ===========================================================
 * store.js — 数据层（后端优先，localStorage 降级）
 * 所有读方法返回 Promise，写方法返回 Promise
 * 英语内容库 / 资讯 / 股票 / 热门 仍用 localStorage（生成型数据）
 * =========================================================== */
(function (global) {
  const NS = 'dianliang.v1.';

  function load(key, def) {
    try {
      const raw = localStorage.getItem(NS + key);
      return raw == null ? def : JSON.parse(raw);
    } catch (e) { return def; }
  }
  function save(key, val) {
    try { localStorage.setItem(NS + key, JSON.stringify(val)); } catch (e) {}
  }

  let backendOnline = true;

  const Store = {
    async init() {
      const ver = load('__version__', 0);
      if (ver < 2) { save('news', {}); save('__version__', 2); }
      const h = await Api.health();
      backendOnline = !!h.ok;
      console.log('[Store] backend online:', backendOnline);
      ensureNewsByDate(U.today());
      ensureStockByDate(U.today());
      if (backendOnline) {
        try {
          const s = await Api.settings.get();
          const local = load('settings', { nickname: '小朋友', sidebarCollapsed: false });
          if (local.nickname && local.nickname !== '小朋友' && local.nickname !== s.nickname) {
            await Api.settings.set(local);
          } else {
            save('settings', s);
          }
        } catch (e) {}
      }
    },

    isOnline() { return backendOnline; },

    /* ============ 菜谱 ============ */
    async getMeals(date) {
      if (backendOnline) { try { return await Api.meals.get(date); } catch (e) {} }
      return load('meals', {})[date] || { breakfast: {}, lunch: {}, dinner: {} };
    },
    async setMealItem(date, slot, key, value) {
      const all = load('meals', {});
      all[date] = all[date] || { breakfast: {}, lunch: {}, dinner: {} };
      all[date][slot] = all[date][slot] || {};
      all[date][slot][key] = value;
      save('meals', all);
      if (backendOnline) { try { await Api.meals.setItem(date, slot, { [key]: value }); } catch (e) {} }
    },
    async setMeals(date, meal) {
      const all = load('meals', {});
      all[date] = meal;
      save('meals', all);
      if (backendOnline) { try { await Api.meals.set(date, meal); } catch (e) {} }
    },

    /* ============ TODO ============ */
    async listTodos(date) {
      if (backendOnline) { try { return await Api.todos.list(date); } catch (e) {} }
      return load('todos', {})[date] || [];
    },
    async addTodo(date, text) {
      const id = U.uuid();
      const item = { id, date, text, completed: 0, created_at: Date.now() };
      const all = load('todos', {});
      all[date] = all[date] || [];
      all[date].push(item);
      save('todos', all);
      if (backendOnline) { try { await Api.todos.add(date, text); } catch (e) {} }
      return item;
    },
    async toggleTodo(date, id) {
      const all = load('todos', {});
      const item = (all[date] || []).find(x => x.id === id);
      if (item) item.completed = item.completed ? 0 : 1;
      save('todos', all);
      if (backendOnline && item) { try { await Api.todos.update(id, { completed: item.completed }); } catch (e) {} }
    },
    async removeTodo(date, id) {
      const all = load('todos', {});
      all[date] = (all[date] || []).filter(x => x.id !== id);
      save('todos', all);
      if (backendOnline) { try { await Api.todos.remove(id); } catch (e) {} }
    },
    async editTodo(date, id, text) {
      const all = load('todos', {});
      const item = (all[date] || []).find(x => x.id === id);
      if (item) item.text = text;
      save('todos', all);
      if (backendOnline) { try { await Api.todos.update(id, { text }); } catch (e) {} }
    },

    /* ============ 英语学习记录 ============ */
    async getEnglishDaily(date) {
      ensureEnglishDaily(date);
      return load('englishDaily', {})[date] || { phrase: [], pronunciation: [], listening: [] };
    },
    async getEnglishHistory() {
      if (backendOnline) { try { return await Api.english.history(); } catch (e) {} }
      return load('englishHistory', []);
    },
    async markEnglishLearned(date, type) {
      const hist = load('englishHistory', []);
      const key = date + '|' + type;
      if (!hist.includes(key)) hist.push(key);
      save('englishHistory', hist);
      if (backendOnline) { try { await Api.english.mark(date, type); } catch (e) {} }
    },
    async learnedDays() {
      const hist = await this.getEnglishHistory();
      return new Set(hist.map(x => x.split('|')[0])).size;
    },
    async streakDays() {
      const hist = await this.getEnglishHistory();
      const set = new Set(hist.map(x => x.split('|')[0]));
      let streak = 0;
      const d = new Date();
      while (set.has(U.today(d))) { streak++; d.setDate(d.getDate() - 1); }
      return streak;
    },

    /* ============ 资讯 ============ */
    getNews(date) {
      ensureNewsByDate(date);
      return (load('news', {})[date] || { national: [], ev_car: [], ai: [] });
    },
    listNewsDates() { return Object.keys(load('news', {})).sort().reverse(); },

    /* ============ 股票 ============ */
    getStock(date) {
      ensureStockByDate(date);
      return load('stock', {})[date] || { briefs: [], review: null };
    },
    listStockDates() { return Object.keys(load('stock', {})).sort().reverse(); },
    refreshStock(date) {
      const all = load('stock', {});
      all[date] = generateStockData(date);
      save('stock', all);
    },

    /* ============ 热门 ============ */
    getTrending(date) {
      ensureTrendingByDate(date);
      return load('trending', {})[date] || { bilibili: [], xiaohongshu: [] };
    },
    listTrendingDates() { return Object.keys(load('trending', {})).sort().reverse(); },

    /* ============ 运动 ============ */
    async getExerciseGoal(weekStart) {
      if (backendOnline) { try { return await Api.exercise.getGoal(weekStart); } catch (e) {} }
      const all = load('exerciseGoals', {});
      return all[weekStart] || { goal_count: 2, types: ['瑜伽', '普拉提', '跑步', '游泳'] };
    },
    async setExerciseGoal(weekStart, goal) {
      const all = load('exerciseGoals', {});
      all[weekStart] = goal;
      save('exerciseGoals', all);
      if (backendOnline) { try { await Api.exercise.setGoal(weekStart, goal); } catch (e) {} }
    },
    async listExerciseRecords(weekStart) {
      if (backendOnline) { try { return await Api.exercise.listWeek(weekStart); } catch (e) {} }
      const all = load('exerciseRecords', []);
      const end = U.today(addDays(new Date(weekStart), 7));
      return all.filter(r => r.date >= weekStart && r.date < end);
    },
    async listAllExerciseRecords() {
      if (backendOnline) { try { return await Api.exercise.listAll(); } catch (e) {} }
      return load('exerciseRecords', []);
    },
    async addExerciseRecord(rec) {
      const all = load('exerciseRecords', []);
      all.push(rec);
      save('exerciseRecords', all);
      if (backendOnline) { try { await Api.exercise.add(rec); } catch (e) {} }
    },
    async removeExerciseRecord(id) {
      save('exerciseRecords', load('exerciseRecords', []).filter(r => r.id !== id));
      if (backendOnline) { try { await Api.exercise.remove(id); } catch (e) {} }
    },

    /* ============ 经期 ============ */
    async listPeriod() {
      if (backendOnline) {
        try {
          const list = await Api.period.list();
          return list.sort((a, b) => a.start_date.localeCompare(b.start_date));
        } catch (e) {}
      }
      return load('periodRecords', []).sort((a, b) => a.start_date.localeCompare(b.start_date));
    },
    async addPeriod(p) {
      const all = load('periodRecords', []);
      all.push(p);
      save('periodRecords', all);
      if (backendOnline) { try { await Api.period.add(p); } catch (e) {} }
    },
    async removePeriod(id) {
      save('periodRecords', load('periodRecords', []).filter(x => x.id !== id));
      if (backendOnline) { try { await Api.period.remove(id); } catch (e) {} }
    },
    async predictedNext() {
      const list = await this.listPeriod();
      if (list.length === 0) return null;
      const last = list[list.length - 1];
      let cycle = 28;
      if (list.length >= 2) {
        const prev = list[list.length - 2];
        cycle = Math.round((new Date(last.start_date) - new Date(prev.start_date)) / 86400000);
        if (cycle < 21) cycle = 28;
        if (cycle > 40) cycle = 35;
      }
      const next = new Date(last.start_date);
      next.setDate(next.getDate() + cycle);
      return U.today(next);
    },
    async avgCycle() {
      const list = await this.listPeriod();
      if (list.length < 2) return null;
      const gaps = [];
      for (let i = 1; i < list.length; i++) {
        gaps.push(Math.round((new Date(list[i].start_date) - new Date(list[i - 1].start_date)) / 86400000));
      }
      return Math.round(gaps.reduce((s, x) => s + x, 0) / gaps.length);
    },

    /* ============ 设置 ============ */
    async getSettings() {
      if (backendOnline) {
        try { const s = await Api.settings.get(); save('settings', s); return s; } catch (e) {}
      }
      return load('settings', { nickname: '小朋友', sidebarCollapsed: false });
    },
    async setSettings(s) {
      save('settings', s);
      if (backendOnline) { try { await Api.settings.set(s); } catch (e) {} }
    },
  };

  /* ===========================================================
   * 种子数据生成
   * =========================================================== */
  function buildEnglishLibrary() {
    const phrases = [
      { en: "Could you show me the way to the station?", zh: "请问去车站怎么走？", scene: "问路" },
      { en: "I'd like a table for two, please.", zh: "我想订一张两人桌。", scene: "餐厅" },
      { en: "How much does it cost?", zh: "这个多少钱？", scene: "购物" },
      { en: "Can I have the bill, please?", zh: "请买单。", scene: "餐厅" },
      { en: "Excuse me, what time does the shop close?", zh: "请问商店几点关门？", scene: "购物" },
      { en: "I'm looking for a pair of sneakers.", zh: "我想买一双运动鞋。", scene: "购物" },
      { en: "Where is the nearest pharmacy?", zh: "最近的药店在哪？", scene: "问路" },
      { en: "I'd like to make a reservation.", zh: "我想预订一下。", scene: "餐厅" },
      { en: "Could I have a glass of water?", zh: "可以给我一杯水吗？", scene: "餐厅" },
      { en: "What do you recommend?", zh: "你有什么推荐？", scene: "餐厅" },
      { en: "Is there a bus to the airport?", zh: "有去机场的巴士吗？", scene: "机场" },
      { en: "I'd like to check in, please.", zh: "我想办理入住。", scene: "酒店" },
      { en: "Could you take a photo for me?", zh: "能帮我拍张照吗？", scene: "旅行" },
      { en: "I'm here on vacation.", zh: "我在这里度假。", scene: "社交" },
      { en: "Nice to meet you.", zh: "很高兴认识你。", scene: "社交" },
      { en: "How was your day?", zh: "今天过得怎么样？", scene: "社交" },
      { en: "I don't feel well.", zh: "我感觉不太舒服。", scene: "医院" },
      { en: "I have a headache.", zh: "我头痛。", scene: "医院" },
      { en: "Could you fill this prescription?", zh: "能帮我配这张处方吗？", scene: "医院" },
      { en: "I need to withdraw some cash.", zh: "我想取一些现金。", scene: "银行" },
      { en: "Could you help me open an account?", zh: "能帮我开个账户吗？", scene: "银行" },
      { en: "I'll call you back later.", zh: "我稍后回你电话。", scene: "电话" },
      { en: "Who is calling, please?", zh: "请问您是哪位？", scene: "电话" },
      { en: "Hold on, please.", zh: "请稍等。", scene: "电话" },
      { en: "I'll be there in ten minutes.", zh: "我十分钟后到。", scene: "日常" },
      { en: "What are you up to?", zh: "你在忙什么？", scene: "社交" },
      { en: "Let's grab a coffee.", zh: "我们去喝杯咖啡吧。", scene: "社交" },
      { en: "I'm afraid I can't make it.", zh: "恐怕我去不了了。", scene: "日常" },
      { en: "Sounds good to me.", zh: "听起来不错。", scene: "日常" },
      { en: "Take your time.", zh: "慢慢来。", scene: "日常" },
    ];
    const pronunciations = [
      { word: "schedule", ipa: "/ˈʃedjuːl/", tip: "注意 sch- 读 /ʃ/，英美发音不同。" },
      { word: "vegetable", ipa: "/ˈvedʒtəbl/", tip: "重音在第一个音节，-table 弱读。" },
      { word: "comfortable", ipa: "/ˈkʌmftəbl/", tip: "口语中常省略中间音节。" },
      { word: "entrepreneur", ipa: "/ˌɒntrəprəˈnɜːr/", tip: "法语词源，重音在最后一个音节。" },
      { word: "colonel", ipa: "/ˈkɜːnl/", tip: "拼写像 col-onel，音却像 ker-nel。" },
      { word: "Wednesday", ipa: "/ˈwenzdeɪ/", tip: "中间两个 d 不发音。" },
      { word: "February", ipa: "/ˈfebruəri/", tip: "美式常省略第一个 r 音。" },
      { word: "architecture", ipa: "/ˈɑːkɪtektʃər/", tip: "重音在第一个音节。" },
      { word: "leisure", ipa: "/ˈleʒər/", tip: "读作 lee-zher，s 不发音。" },
      { word: "island", ipa: "/ˈaɪlənd/", tip: "s 不发音。" },
      { word: "knock", ipa: "/nɒk/", tip: "k 不发音。" },
      { word: "subtle", ipa: "/ˈsʌtl/", tip: "b 不发音。" },
      { word: "debt", ipa: "/det/", tip: "b 不发音。" },
      { word: "listen", ipa: "/ˈlɪsn/", tip: "t 不发音。" },
      { word: "often", ipa: "/ˈɒfn/", tip: "t 也不发音。" },
      { word: "handkerchief", ipa: "/ˈhæŋkərtʃɪf/", tip: "重音在前。" },
      { word: "recipe", ipa: "/ˈresɪpi/", tip: "重音在第一个音节。" },
      { word: "ballet", ipa: "/ˈbæleɪ/", tip: "t 不发音。" },
      { word: "cafe", ipa: "/kæˈfeɪ/", tip: "重音在最后。" },
      { word: "data", ipa: "/ˈdeɪtə/", tip: "美式 /ˈdætə/，英式 /ˈdeɪtə/。" },
    ];
    const listenings = [
      { title: "在咖啡店点单", scene: "咖啡店", dialogue: [
        { en: "Hi, what can I get for you?", zh: "嗨，您要点些什么？" },
        { en: "Can I have a latte and a chocolate croissant, please?", zh: "请给我一杯拿铁和一个巧克力牛角包。" },
        { en: "Sure. Anything else?", zh: "好的，还要别的吗？" },
        { en: "That's all. How much is it?", zh: "就这些。多少钱？" },
        { en: "That'll be $7.50. Cash or card?", zh: "一共 7.5 美元，现金还是刷卡？" },
      ]},
      { title: "机场值机", scene: "机场", dialogue: [
        { en: "Good morning. May I see your passport, please?", zh: "早上好，请出示您的护照。" },
        { en: "Here you go. I'd like a window seat if possible.", zh: "给你。我想要靠窗的座位。" },
        { en: "Sure, I have seat 14A by the window. Is that okay?", zh: "可以，14A 靠窗可以吗？" },
        { en: "That's perfect. Thank you.", zh: "完美，谢谢。" },
        { en: "Your boarding gate is B12. Have a nice flight.", zh: "登机口是 B12，祝您旅途愉快。" },
      ]},
      { title: "租房咨询", scene: "租房", dialogue: [
        { en: "I'm interested in the one-bedroom apartment.", zh: "我对这套一居室公寓感兴趣。" },
        { en: "Great choice! It's on the third floor with a balcony.", zh: "不错的选择！三楼，带阳台。" },
        { en: "How much is the rent per month?", zh: "每月租金多少？" },
        { en: "It's $1,200 a month, utilities included.", zh: "每月 1200 美元，含水电。" },
        { en: "Can I move in next weekend?", zh: "我下周末可以入住吗？" },
      ]},
      { title: "医院挂号", scene: "医院", dialogue: [
        { en: "Good morning. How can I help you?", zh: "早上好，有什么可以帮您？" },
        { en: "I'd like to see a doctor. I've had a sore throat for two days.", zh: "我想看医生。我嗓子疼两天了。" },
        { en: "Do you have an appointment?", zh: "您有预约吗？" },
        { en: "No, I don't. Is there one available today?", zh: "没有，今天还有号吗？" },
        { en: "Yes, Dr. Smith is free at 3 p.m.", zh: "有的，Smith 医生下午 3 点有空。" },
      ]},
      { title: "超市购物", scene: "购物", dialogue: [
        { en: "Excuse me, where can I find the milk?", zh: "请问牛奶在哪？" },
        { en: "Aisle 5, on the left side.", zh: "第 5 排，左边。" },
        { en: "Thanks. And do you have any organic apples?", zh: "谢谢。你们有有机苹果吗？" },
        { en: "Yes, they're in the produce section near the entrance.", zh: "有的，在入口处的水果区。" },
        { en: "Great, I'll go check them out.", zh: "好的，我去看看。" },
      ]},
      { title: "银行开户", scene: "银行", dialogue: [
        { en: "Hello, I'd like to open a savings account.", zh: "你好，我想开一个储蓄账户。" },
        { en: "Sure. Do you have your ID with you?", zh: "好的，您带身份证了吗？" },
        { en: "Yes, here's my passport.", zh: "带了，这是我的护照。" },
        { en: "Great. There's a minimum deposit of $100.", zh: "好的，最低存款 100 美元。" },
        { en: "That's fine. I'd like to deposit $500 today.", zh: "没问题，今天我想存 500 美元。" },
      ]},
      { title: "问路指路", scene: "问路", dialogue: [
        { en: "Excuse me, how do I get to the train station?", zh: "打扰一下，去火车站怎么走？" },
        { en: "Go straight for two blocks, then turn left.", zh: "直走两个街区，然后左转。" },
        { en: "Is it far from here?", zh: "离这儿远吗？" },
        { en: "No, about a 10-minute walk.", zh: "不远，走路大约 10 分钟。" },
        { en: "Thank you so much!", zh: "非常感谢！" },
      ]},
      { title: "电话预订餐厅", scene: "电话", dialogue: [
        { en: "Hello, this is Bella's Restaurant. How can I help you?", zh: "您好，这里是 Bella 餐厅。" },
        { en: "I'd like to book a table for four at 7 p.m.", zh: "我想预订今晚 7 点四人桌。" },
        { en: "Sure, may I have your name, please?", zh: "好的，请问您贵姓？" },
        { en: "It's Wang. W-A-N-G.", zh: "我姓王，W-A-N-G。" },
        { en: "Great, your table is booked for 7 p.m.", zh: "好的，您的桌子已预订。" },
      ]},
    ];
    return { phrases, pronunciations, listenings };
  }

  function ensureEnglishDaily(date) {
    const all = load('englishDaily', {});
    if (all[date]) return;
    const lib = buildEnglishLibrary();
    const seed = U.hash(date);
    const pick = (arr, n, offset) => {
      const out = []; let i = offset || 0;
      while (out.length < n) { out.push(arr[(seed + i) % arr.length]); i++; if (i > arr.length * 5) break; }
      return out;
    };
    // 听力每天 2 组
    all[date] = {
      phrase: pick(lib.phrases, 3, 0),
      pronunciation: pick(lib.pronunciations, 2, 1),
      listening: pick(lib.listenings, 2, 2),
    };
    save('englishDaily', all);
  }

  // 资讯
  const NEWS_NATIONAL = [
    { title: "国务院发布新一轮稳增长政策", desc: "重点支持民营经济发展和扩大内需，提出减税降费、优化营商环境等 18 条措施，预计惠及超过 2000 万家中小微企业。", source_url: "http://www.gov.cn/" },
    { title: "央行宣布降准 0.25 个百分点", desc: "本次降准释放长期资金约 5000 亿元，有助于降低金融机构资金成本，引导 LPR 进一步下行，支持实体经济复苏。", source_url: "http://www.pbc.gov.cn/" },
    { title: "上半年 GDP 同比增长 5.0%", desc: "国家统计局数据显示，上半年经济运行总体平稳，第三产业增加值占比提升至 56.8%，消费对经济增长贡献率超过 70%。", source_url: "http://www.stats.gov.cn/" },
    { title: "国家发改委推出促进服务消费 20 条", desc: "覆盖文旅、养老、家政、体育等领域，鼓励各地发放服务消费券，支持夜间经济和假日经济发展。", source_url: "https://www.ndrc.gov.cn/" },
    { title: "中央财政下达乡村振兴补助资金超 1500 亿元", desc: "资金重点用于高标准农田建设、农村人居环境整治和乡村产业发展，向脱贫地区倾斜。", source_url: "http://www.mof.gov.cn/" },
    { title: "6 月制造业 PMI 回升至 50.4", desc: "重回扩张区间，新订单指数和新出口订单指数双双回升，中小企业经营预期改善。", source_url: "http://www.stats.gov.cn/" },
    { title: "国常会研究部署防汛救灾工作", desc: "要求加强气象监测预警，完善应急响应机制，保障受灾群众基本生活和灾后恢复重建。", source_url: "http://www.gov.cn/" },
    { title: "人社部保障新就业形态劳动者权益", desc: "发布新规明确外卖骑手、网约车司机等平台的用工责任，完善职业伤害保障制度。", source_url: "http://www.mohrss.gov.cn/" },
  ];
  const NEWS_EV = [
    { title: "比亚迪 6 月新能源车销量突破 34 万辆", desc: "同比增长 32%，其中纯电动车型占比 58%，海外销量超过 4 万辆，持续领跑全球新能源市场。", source_url: "https://www.bydglobal.com/" },
    { title: "理想汽车第 50 万辆整车下线", desc: "创下新势力品牌最快达成纪录，首款纯电 MPV MEGA 量产爬坡顺利，下半年将交付 M9 车型。", source_url: "https://www.lixiang.com/" },
    { title: "蔚来发布全新 900V 高压平台", desc: "支持 5 分钟补能续航 250 公里，首批搭载于 ET9 车型，将逐步下放到全系车型。", source_url: "https://www.nio.com/" },
    { title: "小鹏与大众达成联合开发协议", desc: "基于 CMP 平台共同开发两款电动车型，首款合作车型 2026 年量产，共享电子电气架构。", source_url: "https://www.xiaopeng.com/" },
    { title: "宁德时代发布麒麟 2.0 电池", desc: "单体能量密度提升至 280Wh/kg，支持 10C 快充，预计 2026 年 Q2 量产装车。", source_url: "https://www.catl.com/" },
    { title: "特斯拉 Model Y 焕新版开放预订", desc: "起售价上调至 26.39 万，新增 8.0 寸后排娱乐屏和贯穿式尾灯，预计 10 月开始交付。", source_url: "https://www.tesla.cn/" },
    { title: "工信部公示第 387 批新车目录", desc: "新能源车型占比超 78%，包括小米 SU7 Pro、问界 M8、智己 L7 等多款重磅车型。", source_url: "https://www.miit.gov.cn/" },
    { title: "小米 SU7 Ultra 完成纽北圈速挑战", desc: "圈速 6 分 46 秒，刷新量产电动车纪录，进入量产准备阶段，售价 81.49 万元。", source_url: "https://www.mi.com/auto" },
  ];
  const NEWS_AI = [
    { title: "OpenAI 发布 GPT-5o 多模态版本", desc: "图像理解能力提升 3 倍，支持实时视频对话和音频情感识别，响应延迟降至 320ms，免费用户可用。", source_url: "https://openai.com/" },
    { title: "Anthropic Claude 4 推出 100 万 token 上下文", desc: "在长文档理解和代码生成基准测试中领先，新增电脑使用能力，可自主操作浏览器和办公软件。", source_url: "https://www.anthropic.com/" },
    { title: "Google Gemini 2.5 数学奥赛超人类金牌", desc: "在 IMO 基准测试中得分 42/42，推理能力显著提升，支持原生多模态和 200 万 token 上下文。", source_url: "https://deepmind.google/" },
    { title: "阿里通义千问 3 开源", desc: "登顶 HuggingFace 中文榜单，参数规模 235B，支持 128K 上下文，商用完全免费。", source_url: "https://qwen.aliyun.com/" },
    { title: "百度文心 5 接入智能体生态", desc: "单次对话可完成多步操作，支持调用 1000+ 第三方应用，文心一言 App 月活突破 1.2 亿。", source_url: "https://yiyan.baidu.com/" },
    { title: "Meta 开源 Llama 4", desc: "参数达 400B，支持 12 种语言，采用 MoE 架构，推理成本较 Llama 3 降低 60%。", source_url: "https://llama.meta.com/" },
    { title: "Midjourney V8 发布", desc: "新增视频生成与图生 3D 功能，支持角色一致性和风格迁移，图像分辨率提升至 4K。", source_url: "https://www.midjourney.com/" },
    { title: "Cursor 推出 Agent 模式", desc: "可自主完成仓库级代码重构，理解项目上下文，支持多文件协同编辑和自动测试生成。", source_url: "https://cursor.com/" },
  ];

  function generateNews(date) {
    const seed = U.hash('news-' + date);
    return { national: pickN(NEWS_NATIONAL, 6, seed), ev_car: pickN(NEWS_EV, 5, seed + 1), ai: pickN(NEWS_AI, 6, seed + 2) };
  }
  function ensureNewsByDate(date) {
    const all = load('news', {});
    if (all[date]) return;
    all[date] = generateNews(date);
    save('news', all);
  }
  function pickN(arr, n, seed) {
    const a = U.shuffle(arr.slice());
    const out = [];
    for (let i = 0; i < n && i < a.length; i++) out.push(a[(seed + i * 3) % a.length]);
    return Array.from(new Set(out));
  }

  // 股票
  const STOCK_BRIEFS = [
    { t: "央行重启逆回购 1000 亿元，市场流动性合理充裕", impact: "利好·金融板块", level: "high" },
    { t: "美联储 7 月议息会议释放鸽派信号，美元指数走弱", impact: "利好·A股成长股、人民币资产", level: "high" },
    { t: "工信部发文支持人形机器人产业，板块或迎催化", impact: "利好·机器人、AI 硬件", level: "mid" },
    { t: "6 月社融增量 3.2 万亿，居民中长期贷款回暖", impact: "利好·地产链、银行", level: "mid" },
    { t: "国际油价突破 85 美元/桶，受 OPEC+ 减产影响", impact: "利好·石油石化、利空·航空航运", level: "mid" },
    { t: "宁德时代发布固态电池路线图，量产时间提前", impact: "利好·新能源车产业链", level: "high" },
    { t: "国常会研究促进服务消费 20 条措施", impact: "利好·消费、文旅", level: "mid" },
    { t: "半年报披露窗口开启，业绩超预期个股或受追捧", impact: "结构性机会", level: "low" },
    { t: "证监会优化再融资规则，定增市场活跃度提升", impact: "利好·券商", level: "mid" },
    { t: "北上资金本周累计净流入 156 亿元", impact: "利好·白马蓝筹", level: "high" },
  ];
  const STOCK_REVIEWS = [
    { title: "震荡上行 · 沪指收涨 0.78%", summary: "今日 A 股三大指数集体收红，沪指收复 3200 点关口。",
      index: { sh: "+0.78%", sz: "+0.95%", cyb: "+1.32%" }, sentiment: "偏多", breadth: "涨 3185 / 跌 1521 / 平 96",
      sectors: [{name:"人形机器人",change:"+3.21%",hot:true},{name:"新能源车",change:"+2.14%",hot:true},{name:"半导体",change:"+1.86%",hot:true},{name:"白酒",change:"-0.42%"},{name:"煤炭",change:"-0.78%"}],
      funds: "北向资金净流入 89.3 亿，主力资金净流入 152 亿；电子、电力设备、汽车板块获主力加仓。",
      wrap: "今日市场情绪明显回暖，量能温和放大，热点从 AI 硬件扩散至机器人与新能源车赛道。结构性机会大于指数级机会，关注中报业绩超预期方向。" },
    { title: "缩量整理 · 沪指收跌 0.42%", summary: "两市成交额回落至 1.1 万亿，板块轮动加快。",
      index: { sh: "-0.42%", sz: "-0.31%", cyb: "-0.18%" }, sentiment: "中性偏谨慎", breadth: "涨 1486 / 跌 3220 / 平 102",
      sectors: [{name:"银行",change:"+0.86%",hot:true},{name:"公用事业",change:"+0.54%"},{name:"医药",change:"-1.21%"},{name:"TMT",change:"-1.46%",hot:true},{name:"新能源",change:"-0.92%"}],
      funds: "北向资金净流出 32.5 亿，主力净流出 78 亿；TMT、新能源遭抛售。",
      wrap: "市场进入业绩真空期，资金观望情绪升温。建议控制仓位，等待方向明朗后再行加仓。可逢低关注高股息红利与中报预期向好的细分龙头。" },
    { title: "普涨格局 · 沪指收涨 1.25%", summary: "受政策面利好催化，三大指数全线放量上攻。",
      index: { sh: "+1.25%", sz: "+1.42%", cyb: "+1.68%" }, sentiment: "偏多", breadth: "涨 4150 / 跌 612 / 平 38",
      sectors: [{name:"券商",change:"+3.86%",hot:true},{name:"地产",change:"+2.94%",hot:true},{name:"消费",change:"+1.85%"},{name:"军工",change:"+1.62%"},{name:"钢铁",change:"+0.34%"}],
      funds: "北向资金大幅净流入 145.8 亿，主力净流入 286 亿；金融、地产、消费获主力大幅买入。",
      wrap: "今日为典型的政策驱动型普涨行情，券商板块爆发点燃市场情绪。短期可关注政策受益板块的持续性，中期仍需观察经济数据修复力度。" },
  ];
  function generateStockData(date) {
    const seed = U.hash('stock-' + date);
    return { briefs: pickN(STOCK_BRIEFS, 6 + (seed % 3), seed).map(t => ({ title: t.t, impact: t.impact, level: t.level, time: stockTime(seed) })), review: STOCK_REVIEWS[seed % STOCK_REVIEWS.length], generated_at: Date.now() };
  }
  function stockTime(seed) { const h = 9 + (seed % 6); const m = (seed * 7) % 60; return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`; }
  function ensureStockByDate(date) { const all = load('stock', {}); if (all[date]) return; all[date] = generateStockData(date); save('stock', all); }

  // 热门（带 jump_url）
  const BILI_TITLES = [
    { title: "我用 30 天改造了整个家，效果惊人", up: "家居改造家", play: 1280000, like: 86000, jump_url: "https://www.bilibili.com" },
    { title: "凌晨 4 点的菜市场，原来这么热闹", up: "城市记录者", play: 956000, like: 72000, jump_url: "https://www.bilibili.com" },
    { title: "一台手机拍出电影感：构图指南", up: "摄影小课堂", play: 2340000, like: 156000, jump_url: "https://www.bilibili.com" },
    { title: "试吃便利店 50 款新品，红黑榜来了", up: "吃货研究所", play: 1820000, like: 121000, jump_url: "https://www.bilibili.com" },
    { title: "爆肝 200 小时，复刻一款童年经典游戏", up: "独立游戏人", play: 750000, like: 64000, jump_url: "https://www.bilibili.com" },
    { title: "一个人住的房间，也可以很有温度", up: "独居日记", play: 412000, like: 38000, jump_url: "https://www.bilibili.com" },
    { title: "新手友好的 5 公里跑步计划", up: "运动帮", play: 318000, like: 27000, jump_url: "https://www.bilibili.com" },
    { title: "我买了一台 700 元的咖啡机，值吗？", up: "理性测评", play: 689000, like: 51000, jump_url: "https://www.bilibili.com" },
  ];
  const XHS_TITLES = [
    { title: "夏日清爽妆容 5 分钟出门", author: "小桃酱", like: 15600, collect: 8400, jump_url: "https://www.xiaohongshu.com" },
    { title: "冰箱收纳这样做，省出一半空间", author: "家居阿琳", like: 23100, collect: 18200, jump_url: "https://www.xiaohongshu.com" },
    { title: "广州 48 小时，吃透老城区", author: "旅行青蛙", like: 18900, collect: 12600, jump_url: "https://www.xiaohongshu.com" },
    { title: "小个子穿搭模板，照搬不出错", author: "时尚米兰", like: 31200, collect: 24800, jump_url: "https://www.xiaohongshu.com" },
    { title: "自制低卡下午茶，饱腹不胖", author: "轻食日记", like: 12800, collect: 9100, jump_url: "https://www.xiaohongshu.com" },
    { title: "租房改造 1000 元预算清单", author: "省钱小能手", like: 26400, collect: 21400, jump_url: "https://www.xiaohongshu.com" },
    { title: "新手友好水彩入门工具", author: "画画的小白", like: 9400, collect: 6200, jump_url: "https://www.xiaohongshu.com" },
    { title: "一周通勤穿搭不重样", author: "打工人穿搭", like: 17600, collect: 11100, jump_url: "https://www.xiaohongshu.com" },
  ];
  function generateTrending(date) {
    const seed = U.hash('trend-' + date);
    return { bilibili: pickN(BILI_TITLES, 6, seed), xiaohongshu: pickN(XHS_TITLES, 6, seed + 1) };
  }
  function ensureTrendingByDate(date) { const all = load('trending', {}); if (all[date]) return; all[date] = generateTrending(date); save('trending', all); }

  function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }

  global.Store = Store;
  if (document.readyState !== 'loading') Store.init();
  else document.addEventListener('DOMContentLoaded', () => Store.init());
})(window);