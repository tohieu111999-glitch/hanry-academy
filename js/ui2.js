/* Interface for visitors and everyone: welcome hero for guests, first-visit tour, text size,
   shareable word card image, reading progress + back to top, "What's new" popup. */
(function () {
  const { esc, $ } = HA.ui;
  const t = HA.t;
  const S = HA.state;

  Object.assign(HA.t.raw, {
    hrTitle: ['Học tiếng Trung mỗi ngày — miễn phí', 'Learn Chinese every day — free', '每天学中文——免费', '每天學中文——免費', '毎日中国語を——無料で'],
    hrSub: ['Từ điển Trung – Việt, lộ trình phát âm, đề TOCFL và sổ tay ôn tập thông minh. Chạm vào bất kỳ chữ Hán nào để xem nghĩa.', 'Chinese–Vietnamese dictionary, pronunciation course, TOCFL tests and a smart review notebook. Tap any character to see its meaning.', '中越词典、发音课程、TOCFL 试题和智能复习生词本。点任何汉字即可查看意思。', '中越詞典、發音課程、TOCFL 試題和智慧複習生詞本。點任何漢字即可查看意思。', '中越辞書・発音コース・TOCFL・復習ノート。漢字をタップで意味を表示。'],
    hrStart: ['Bắt đầu học', 'Start learning', '开始学习', '開始學習', '学習を始める'],
    hrSignup: ['Tạo tài khoản miễn phí', 'Create a free account', '免费注册', '免費註冊', '無料登録'],
    hrF1: ['từ trong từ điển', 'dictionary entries', '词典词条', '詞典詞條', '辞書項目'],
    hrF2: ['Lộ trình phát âm pinyin / chú âm', 'Pinyin / zhuyin course', '拼音／注音课程', '拼音／注音課程', '発音コース'],
    hrF3: ['từ vựng TOCFL', 'TOCFL words', 'TOCFL 词汇', 'TOCFL 詞彙', 'TOCFL 単語'],
    hrF4: ['Ôn tập ghi nhớ', 'Spaced review', '间隔复习', '間隔複習', '間隔復習'],
    hrTry: ['Thử ngay: chạm vào chữ', 'Try it: tap a character', '试试看：点一下汉字', '試試看：點一下漢字', '試してみて：漢字をタップ'],
    tourNext: ['Tiếp', 'Next', '下一步', '下一步', '次へ'],
    tourSkip: ['Bỏ qua', 'Skip', '跳过', '跳過', 'スキップ'],
    tourDone: ['Bắt đầu thôi!', "Let's go!", '开始吧！', '開始吧！', 'はじめよう！'],
    tourReplay: ['Xem lại hướng dẫn', 'Replay the tour', '重看导览', '重看導覽', 'ガイドをもう一度'],
    tour1: ['Gõ chữ Hán, pinyin hoặc tiếng Việt để tra nghĩa ngay.', 'Type Chinese, pinyin or Vietnamese to look it up instantly.', '输入汉字、拼音或越南文即可查询。', '輸入漢字、拼音或越南文即可查詢。', '漢字・ピンイン・ベトナム語で検索。'],
    tour2: ['Tìm nhanh mọi trang và từ đã lưu (phím tắt Ctrl + K).', 'Quickly find any page or saved word (Ctrl + K).', '快速查找页面和生词（Ctrl + K）。', '快速查找頁面和生詞（Ctrl + K）。', 'ページや単語をすばやく検索（Ctrl+K）。'],
    tour3: ['Lộ trình học: bắt đầu từ phát âm pinyin / chú âm.', 'Learning path: start with pinyin / zhuyin pronunciation.', '学习路线：从拼音／注音开始。', '學習路線：從拼音／注音開始。', '学習ルート：発音から。'],
    tour4: ['Từ vựng TOCFL theo cấp độ, có trò chơi ôn tập.', 'TOCFL vocabulary by level, with review games.', '按等级学 TOCFL 词汇，附复习游戏。', '按等級學 TOCFL 詞彙，附複習遊戲。', 'レベル別TOCFL単語とゲーム。'],
    tour5: ['Sổ tay: từ đã lưu, tự nhắc ôn đúng lúc sắp quên.', 'Notebook: saved words, reminded right before you forget.', '生词本：保存的词，快忘时提醒复习。', '生詞本：保存的詞，快忘時提醒複習。', 'ノート：忘れる前に復習を通知。'],
    tour6: ['Cài đặt: ngôn ngữ, giản thể / phồn thể, giọng đọc và cỡ chữ.', 'Settings: language, script, voice and text size.', '设置：语言、简繁体、语音和字号。', '設定：語言、簡繁體、語音和字級。', '設定：言語・字体・音声・文字サイズ。'],
    fsTitle: ['Cỡ chữ', 'Text size', '字号', '字級', '文字サイズ'],
    fsS: ['Nhỏ', 'Small', '小', '小', '小'], fsM: ['Vừa', 'Normal', '中', '中', '中'], fsL: ['Lớn', 'Large', '大', '大', '大'], fsXL: ['Rất lớn', 'Extra large', '特大', '特大', '特大'],
    shShare: ['Chia sẻ', 'Share', '分享', '分享', '共有'],
    shTitle: ['Ảnh thẻ từ', 'Word card image', '词卡图片', '詞卡圖片', '単語カード画像'],
    shSave: ['Tải ảnh', 'Save image', '下载图片', '下載圖片', '画像を保存'],
    shHint: ['Gửi ảnh này cho bạn bè qua Zalo, LINE, Facebook…', 'Send this image to friends on Zalo, LINE, Facebook…', '把这张图片分享给朋友。', '把這張圖片分享給朋友。', '友だちに送ろう。'],
    toTop: ['Lên đầu trang', 'Back to top', '回到顶部', '回到頂部', 'トップへ'],
    nwTitle: ['Có gì mới trên Hanry Academy', "What's new on Hanry Academy", 'Hanry Academy 新功能', 'Hanry Academy 新功能', '新機能のお知らせ'],
    nwOk: ['Đã hiểu', 'Got it', '知道了', '知道了', 'OK'],
    nw1: ['Bảng phát âm mới: chạm để nghe từng âm, có cả Pinyin và 注音 ㄅㄆㄇ.', 'New sound chart: tap to hear every sound, in Pinyin or Zhuyin.', '全新发音表：点一下就听，支持拼音和注音。', '全新發音表：點一下就聽，支援拼音和注音。', '新しい発音表'],
    nw2: ['Tự chấm phát âm: bấm nút micro rồi đọc, máy chấm từng chữ và cho điểm %.', 'Pronunciation check: tap the mic, read aloud, get a score for every syllable.', '朗读评分：按麦克风朗读，逐字评分。', '朗讀評分：按麥克風朗讀，逐字評分。', '音読チェック'],
    nw3: ['Luyện đọc cả bài: đọc lần lượt từng câu, cuối bài có điểm trung bình.', 'Read a whole text sentence by sentence and get an average score.', '整篇朗读：逐句朗读，最后给平均分。', '整篇朗讀：逐句朗讀，最後給平均分。', '全文音読'],
    nw4: ['Chỉnh cỡ chữ và chia sẻ thẻ từ thành ảnh.', 'Adjust text size and share word cards as images.', '可调整字号，并把词卡分享成图片。', '可調整字級，並把詞卡分享成圖片。', '文字サイズ調整と単語カード共有。'],
  });

  /* ---------- text size (zoom of the page content) ---------- */
  const FS = { s: 0.92, m: 1, l: 1.12, xl: 1.25 };
  const applyFs = () => { document.documentElement.style.setProperty('--ui-zoom', FS[S.settings.fs || 'm'] || 1); };
  applyFs();
  const openSettings = HA.openSettings;
  HA.openSettings = function () {
    openSettings();
    const m = document.querySelector('.modal'); if (!m) return;
    const cur = S.settings.fs || 'm';
    const box = document.createElement('div');
    box.className = 'fl';
    box.innerHTML = t('fsTitle') + '<div class="seg fs-seg">' + [['s', 'fsS'], ['m', 'fsM'], ['l', 'fsL'], ['xl', 'fsXL']].map(([k, l]) => '<button data-fs="' + k + '" class="' + (k === cur ? 'on' : '') + '"><span style="font-size:' + (FS[k] * 15) + 'px">Aa</span> ' + t(l) + '</button>').join('') + '</div>' +
      '<button class="btn sm ghost mt" data-tour-replay>' + HA.icon('help') + ' ' + t('tourReplay') + '</button>';
    const anchor = m.querySelector('.card.soft') || m.querySelector('.btn.green.full');
    m.insertBefore(box, anchor);
    box.onclick = (e) => {
      const b = e.target.closest('[data-fs]');
      if (b) { e.stopPropagation(); S.settings.fs = b.dataset.fs; HA.saveSettings(); applyFs(); box.querySelectorAll('[data-fs]').forEach((x) => x.classList.toggle('on', x === b)); }
      if (e.target.closest('[data-tour-replay]')) { e.stopPropagation(); HA.ui.closeModal(); setTimeout(() => HA.tour(true), 350); }
    };
  };

  /* ---------- welcome hero for guests (full width, animated) ---------- */
  Object.assign(HA.t.raw, {
    wlBadge: ['Miễn phí · Không quảng cáo', 'Free · No ads', '免费 · 无广告', '免費 · 無廣告', '無料・広告なし'],
    wlH1a: ['Học tiếng Trung', 'Learn Chinese', '学中文', '學中文', '中国語を'],
    wlH1b: ['mỗi ngày', 'every day', '每一天', '每一天', '毎日'],
    wlH1c: ['dễ như lướt mạng', 'as easy as scrolling', '像刷手机一样简单', '像滑手機一樣簡單', 'スクロール感覚で'],
    wlTags: ['Phồn thể & giản thể,Pinyin & chú âm,TOCFL Band A – C,Giọng đọc chuẩn', 'Traditional & simplified,Pinyin & zhuyin,TOCFL Band A – C,Native-like voice', '繁体与简体,拼音与注音,TOCFL A–C,标准发音', '繁體與簡體,拼音與注音,TOCFL A–C,標準發音', '繁体・簡体,ピンイン・注音,TOCFL A–C,音声'],
    wlSaved: ['Đã lưu vào sổ tay', 'Saved to notebook', '已加入生词本', '已加入生詞本', 'ノートに保存'],
    wlStreak: ['7 ngày liên tiếp', '7-day streak', '连续 7 天', '連續 7 天', '7日連続'],
    wlTyping: ['Gõ thử…', 'Type…', '输入…', '輸入…', '入力…'],
  });
  const DEMO = [['學習', 'xuéxí', 'học tập', 'study'], ['朋友', 'péngyou', 'bạn bè', 'friend'], ['好吃', 'hǎochī', 'ngon', 'delicious'], ['加油', 'jiāyóu', 'cố lên!', 'go for it!'], ['夢想', 'mèngxiǎng', 'ước mơ', 'dream']];
  const QUERIES = ['xin chào', 'nǐ hǎo', '謝謝', 'cố lên'];
  const today = HA.todayHTML;
  HA.todayHTML = function () {
    if (S.user) return today();
    const vi = S.settings.lang === 'vi';
    const d0 = DEMO[0];
    const card = (d) => '<div class="wl-zh">' + esc(S.settings.script === 's' ? HA.zh.toSimp(d[0]) : d[0]) + '</div><div class="wl-py">' + esc(d[1]) + '</div><div class="wl-mn">' + esc(vi ? d[2] : d[3]) + '</div>';
    return '<section class="wel" id="wel">' +
      '<div class="wl-mesh" aria-hidden="true"><i></i><i></i><i></i></div><div class="wl-grid" aria-hidden="true"></div>' +
      '<div class="wl-l">' +
        '<span class="wl-badge">' + HA.icon('sparkle') + ' ' + t('wlBadge') + '</span>' +
        '<h1>' + t('wlH1a') + ' <span class="wl-hl">' + t('wlH1b') + '</span><br><small>' + t('wlH1c') + '</small></h1>' +
        '<p>' + t('hrSub') + '</p>' +
        '<div class="wl-search"><span>' + HA.icon('search') + '</span><b id="wlType"></b><i class="wl-caret"></i><em class="wl-res" id="wlRes"></em></div>' +
        '<div class="wl-cta"><a class="btn wl-go" href="#/learn">' + t('hrStart') + ' ' + HA.icon('play') + '</a><button class="btn wl-ghost" id="hrSignup">' + HA.icon('user') + ' ' + t('hrSignup') + '</button></div>' +
        '<div class="wl-tags">' + t('wlTags').split(',').map((x) => '<span>' + HA.icon('check') + ' ' + esc(x) + '</span>').join('') + '</div>' +
      '</div>' +
      '<div class="wl-r" aria-hidden="true"><div class="wl-stage">' +
        '<div class="wl-card back2"></div><div class="wl-card back1"></div>' +
        '<div class="wl-card main" id="wlCard">' + card(d0) + '<div class="wl-bar"><span>' + HA.icon('sound') + '</span><span>' + HA.icon('star', 'fill') + '</span><span>' + HA.icon('image') + '</span></div></div>' +
        '<div class="wl-chip c1">' + HA.icon('sound') + ' <span class="zh">nǐ hǎo</span></div>' +
        '<div class="wl-chip c2">' + HA.icon('star', 'fill') + ' ' + t('wlSaved') + '</div>' +
        '<div class="wl-chip c3">' + HA.icon('fire') + ' ' + t('wlStreak') + '</div>' +
        '<div class="wl-chip c4">TOCFL A</div>' +
      '</div></div>' +
      '<div class="wl-stats">' +
        [[122000, 'k+', 'hrF1', 'book', '#/word'], [10000, '+', 'hrF3', 'vocab', '#/vocab'], [0, '', 'hrF2', 'sound', '#/learn'], [0, '', 'hrF4', 'notebook', '#/notebook']].map(([v, suf, l, ic, h]) => '<a class="wl-st" href="' + h + '"><span class="wl-sic">' + HA.icon(ic) + '</span><span>' + (v ? '<b data-to="' + v + '" data-suf="' + suf + '">0</b>' : '') + '<small>' + t(l) + '</small></span></a>').join('') +
      '</div></section>' + today();
  };
  let wlTimers = [];
  function wlAnimate(root) {
    wlTimers.forEach(clearInterval); wlTimers = [];
    const wel = $('#wel', root); if (!wel) return;
    const home = wel.closest('.home'); if (home) home.parentNode.insertBefore(wel, home);   // span the full width above the feed
    // count-up
    wel.querySelectorAll('[data-to]').forEach((b) => {
      const to = +b.dataset.to, suf = b.dataset.suf, k = suf === 'k+'; const t0 = performance.now();
      const f = (now) => { const p = Math.min(1, (now - t0) / 1400), e = 1 - Math.pow(1 - p, 3); const v = Math.round(to * e); b.textContent = (k ? Math.round(v / 1000) : v.toLocaleString('vi-VN')) + suf; if (p < 1 && b.isConnected) requestAnimationFrame(f); };
      setTimeout(() => requestAnimationFrame(f), 300);
    });
    // flipping word card
    let i = 0; const cardEl = $('#wlCard', wel); const vi = S.settings.lang === 'vi';
    wlTimers.push(setInterval(() => {
      if (!cardEl.isConnected) return wlTimers.forEach(clearInterval);
      i = (i + 1) % DEMO.length; const d = DEMO[i];
      cardEl.classList.add('flip');
      setTimeout(() => { cardEl.querySelector('.wl-zh').textContent = S.settings.script === 's' ? HA.zh.toSimp(d[0]) : d[0]; cardEl.querySelector('.wl-py').textContent = d[1]; cardEl.querySelector('.wl-mn').textContent = vi ? d[2] : d[3]; cardEl.classList.remove('flip'); }, 300);
    }, 3200));
    // typing demo in the fake search box
    const ty = $('#wlType', wel), res = $('#wlRes', wel); let q = 0, c = 0, dir = 1, hold = 0;
    const answer = (s) => { const r = HA.zh.hasHan(s) ? HA.zh.lookup(HA.zh.toSimp(s)) : null; const e = r && (r.cur || r.list[0]); if (e) return HA.zh.phon(HA.zh.pinyinNumToMarks(e.p)) + ' · ' + (HA.ui.meaningOf(e).split(/[;,]/)[0]); return { 'xin chào': '你好 · nǐ hǎo', 'nǐ hǎo': '你好 · xin chào', 'cố lên': '加油 · jiāyóu' }[s] || ''; };
    wlTimers.push(setInterval(() => {
      if (!ty.isConnected) return;
      const s = QUERIES[q];
      if (hold > 0) { hold--; return; }
      c += dir; ty.textContent = [...s].slice(0, c).join('');
      if (dir > 0 && c >= [...s].length) { res.textContent = '→ ' + answer(s); res.classList.add('on'); dir = -1; hold = 14; }
      else if (dir < 0 && c <= 0) { res.classList.remove('on'); dir = 1; q = (q + 1) % QUERIES.length; hold = 3; }
    }, 110));
  }
  const tbH = HA.todayBind;
  HA.todayBind = function (root) { tbH(root); if (!S.user) wlAnimate(root || document); };
  document.addEventListener('click', (e) => { if (e.target.closest('#hrSignup')) HA.openLogin('signup'); });

  /* ---------- first-visit tour ---------- */
  HA.tour = function (force) {
    if (!force && localStorage.getItem('ha_tour')) return;
    localStorage.setItem('ha_tour', '1');
    const mob = matchMedia('(max-width: 900px)').matches;
    const nav = (h) => (mob ? '#bottom a[href="' + h + '"]' : '#side nav a[href="' + h + '"]');
    const steps = [['#sform', 'tour1'], ['#qsBtn', 'tour2'], [nav('#/learn'), 'tour3'], [nav('#/vocab'), 'tour4'], [nav('#/notebook'), 'tour5'], ['#settingsBtn', 'tour6']]
      .filter(([s]) => { const el = document.querySelector(s); return el && el.getClientRects().length; });
    if (!steps.length) return;
    let i = 0;
    const w = document.createElement('div'); w.className = 'tour'; w.innerHTML = '<div class="tour-hole"></div><div class="tour-pop"></div>'; document.body.appendChild(w);
    const hole = w.firstChild, pop = w.lastChild;
    let raf;
    const place = () => {
      const el = document.querySelector(steps[i][0]); if (!el) return;
      const b = el.getBoundingClientRect(), pad = 8;
      Object.assign(hole.style, { left: b.left - pad + 'px', top: b.top - pad + 'px', width: b.width + pad * 2 + 'px', height: b.height + pad * 2 + 'px' });
      const pw = Math.min(320, innerWidth - 24); pop.style.width = pw + 'px';
      const below = b.bottom + 16 + pop.offsetHeight < innerHeight;
      pop.style.top = (below ? b.bottom + 16 : Math.max(12, b.top - 16 - pop.offsetHeight)) + 'px';
      pop.style.left = Math.max(12, Math.min(innerWidth - pw - 12, b.left + b.width / 2 - pw / 2)) + 'px';
      pop.classList.toggle('up', !below);
      raf = requestAnimationFrame(place);
    };
    const draw = () => {
      const el = document.querySelector(steps[i][0]);
      const b = el.getBoundingClientRect(); if (b.top < 70 || b.bottom > innerHeight - 80) el.scrollIntoView({ block: 'center' });
      const last = i === steps.length - 1;
      pop.innerHTML = '<div class="tour-n">' + (i + 1) + ' / ' + steps.length + '</div><p>' + t(steps[i][1]) + '</p><div class="row between"><button class="btn sm ghost" data-t="skip">' + t('tourSkip') + '</button><button class="btn sm blue" data-t="next">' + t(last ? 'tourDone' : 'tourNext') + ' →</button></div>';
      pop.classList.remove('in'); void pop.offsetWidth; pop.classList.add('in');
    };
    const end = () => { cancelAnimationFrame(raf); w.classList.add('out'); setTimeout(() => w.remove(), 250); };
    w.onclick = (e) => { const b = e.target.closest('[data-t]'); if (!b) return; if (b.dataset.t === 'skip' || i === steps.length - 1) end(); else { i++; draw(); } };
    draw(); place();
  };

  /* ---------- shareable word card image ---------- */
  const loadImg = (src) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  HA.wordImage = async function (w) {
    const { cur, list } = HA.zh.lookup(HA.zh.toSimp(w));
    const e = cur || list[0] || {};
    const py = e.p ? HA.zh.pinyinNumToMarks(e.p) : HA.zh.pinyinOf(w);
    const mean = (HA.ui.meaningOf ? HA.ui.meaningOf(e) : e.vi || e.en || '').split(/[;；]/).slice(0, 3).join('; ');
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1080; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 1080, 1080); gr.addColorStop(0, '#0d2c5c'); gr.addColorStop(0.6, '#123B79'); gr.addColorStop(1, '#1c5aa8'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1080);
    g.globalAlpha = 0.06; g.fillStyle = '#fff'; g.font = '700 520px "Noto Sans TC","Noto Sans CJK TC",sans-serif'; g.textAlign = 'center'; g.fillText([...HA.zh.disp(w)][0], 860, 760); g.globalAlpha = 1;
    g.fillStyle = '#fff'; roundRect(g, 80, 200, 920, 640, 48); g.fill();
    const word = HA.zh.disp(w); const fs = Math.min(260, Math.floor(820 / [...word].length));
    g.fillStyle = '#123B79'; g.textAlign = 'center'; g.font = '700 ' + fs + 'px "Noto Sans TC","Noto Sans CJK TC",sans-serif'; g.fillText(word, 540, 470);
    g.fillStyle = '#39B8EC'; g.font = '600 64px Inter,"Noto Sans",sans-serif'; g.fillText(HA.zh.phon(py), 540, 580);
    g.fillStyle = '#334'; g.font = '500 44px Inter,"Noto Sans",sans-serif'; wrap(g, mean, 540, 670, 820, 58, 3);
    const logo = await loadImg('img/logo-full-dark.svg'); if (logo) g.drawImage(logo, 80, 80, 300, 300 * logo.height / logo.width || 80);
    g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '500 34px Inter,sans-serif'; g.textAlign = 'center'; g.fillText(location.host + location.pathname.replace(/\/$/, '') , 540, 960);
    return c;
  };
  function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function wrap(g, text, x, y, maxW, lh, maxL) { const words = String(text).split(' '); let line = '', n = 0; for (const wd of words) { const tst = line ? line + ' ' + wd : wd; if (g.measureText(tst).width > maxW && line) { g.fillText(line, x, y); y += lh; line = wd; if (++n >= maxL - 1) break; } else line = tst; } if (line) g.fillText(line, x, y); }
  HA.shareWord = async function (w) {
    const c = await HA.wordImage(w);
    const url = c.toDataURL('image/png');
    HA.ui.modal('<h3>' + HA.icon('image') + ' ' + t('shTitle') + '</h3><img class="sh-img" src="' + url + '" alt=""><p class="small muted">' + t('shHint') + '</p><div class="row gap wrap"><button class="btn blue" id="shGo">' + HA.icon('link') + ' ' + t('shShare') + '</button><a class="btn ghost" download="hanry-' + esc(w) + '.png" href="' + url + '">' + HA.icon('down') + ' ' + t('shSave') + '</a></div>', { cls: 'small' });
    $('#shGo').onclick = () => c.toBlob(async (b) => {
      const f = new File([b], 'hanry-' + w + '.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: w }); } catch (e) {} }
      else { const a = document.createElement('a'); a.href = url; a.download = f.name; a.click(); }
    });
  };
  const wch = HA.ui.wordCardHTML;
  HA.ui.wordCardHTML = function (w, py, compact) {
    const h = wch.apply(this, arguments);
    return compact ? h : h.replace(/(<div class="wc-actions">[\s\S]*)<\/div>$/, '$1<button class="btn sm ghost" data-share-word="' + esc(w) + '">' + HA.icon('image') + ' ' + t('shShare') + '</button></div>');
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-share-word]'); if (b) { e.stopPropagation(); HA.shareWord(b.dataset.shareWord); return; }
    const wd = e.target.closest('#tdWod [data-wshare]'); if (wd) HA.shareWord(wd.dataset.wshare);
  }, true);
  const tb = HA.todayBind;
  HA.todayBind = function (root) {
    tb(root);
    const box = $('#tdWod', root); if (!box) return;
    new MutationObserver((m, o) => { const act = box.querySelector('.wod-act'); if (act && !act.querySelector('[data-wshare]')) { const w = box.querySelector('.wod-w'); act.insertAdjacentHTML('beforeend', '<button class="icon-btn" data-wshare="' + esc(HA.zh.toSimp(w ? w.textContent : '')) + '" title="' + t('shShare') + '">' + HA.icon('image') + '</button>'); o.disconnect(); } }).observe(box, { childList: true, subtree: true });
  };

  /* ---------- reading progress on posts + back to top ---------- */
  const bar = document.createElement('div'); bar.className = 'read-bar'; document.body.appendChild(bar);
  const top = document.createElement('button'); top.className = 'to-top'; top.title = t('toTop'); top.innerHTML = HA.icon('up'); document.body.appendChild(top);
  top.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    const post = /^#\/post\//.test(location.hash);
    bar.style.transform = 'scaleX(' + (post && h > 0 ? Math.min(1, y / h) : 0) + ')';
    top.classList.toggle('show', y > 900);
  };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('hashchange', () => setTimeout(onScroll, 50));

  /* ---------- What's new (once per release, for returning visitors) ---------- */
  const NEWS = '2027-01-01';
  HA.whatsNew = function (force) {
    if (!force && HA.isAdmin(S.user)) return; // the admin gets the full update log instead
    if (!force && (localStorage.getItem('ha_news') === NEWS || !localStorage.getItem('ha_tour'))) { localStorage.setItem('ha_news', NEWS); return; }
    localStorage.setItem('ha_news', NEWS);
    const ic = ['sound', 'mic', 'doc', 'image'];
    HA.ui.modal('<div class="nw"><div class="nw-badge">' + HA.icon('sparkle') + '</div><h3>' + t('nwTitle') + '</h3><ul>' + ['nw1', 'nw2', 'nw3', 'nw4'].map((k, i) => '<li style="--i:' + i + '"><span>' + HA.icon(ic[i]) + '</span>' + t(k) + '</li>').join('') + '</ul><button class="btn blue full" onclick="HA.ui.closeModal()">' + t('nwOk') + '</button></div>', { cls: 'small' });
  };

  /* start: tour for first-time visitors on the home page, otherwise "what's new" */
  setTimeout(() => {
    if (/^#?\/?$/.test(location.hash) || location.hash === '#/') {
      if (!localStorage.getItem('ha_tour')) { localStorage.setItem('ha_news', NEWS); HA.tour(); }
      else HA.whatsNew();
    }
  }, 1600);
})();
