/* Upgrades: Today panel on Home, quick search (Ctrl+K), animated light/dark switch, confetti, installable app (PWA) */
(function () {
  const { esc, $, $$ } = HA.ui;
  const t = HA.t;
  const S = HA.state;

  Object.assign(HA.t.raw, {
    tdMorning: ['Chào buổi sáng', 'Good morning', '早上好', '早安', 'おはようございます'],
    tdAfternoon: ['Chào buổi chiều', 'Good afternoon', '下午好', '午安', 'こんにちは'],
    tdEvening: ['Chào buổi tối', 'Good evening', '晚上好', '晚安', 'こんばんは'],
    tdTitle: ['Hôm nay mình học gì?', 'What shall we learn today?', '今天学什么？', '今天學什麼？', '今日は何を学ぶ？'],
    tdStreak: ['ngày liên tiếp', 'day streak', '天连续学习', '天連續學習', '日連続'],
    tdGoal: ['Mục tiêu hôm nay', "Today's goal", '今日目标', '今日目標', '今日の目標'],
    tdDue: ['từ cần ôn', 'words to review', '个词待复习', '個詞待複習', '語の復習'],
    tdReviewNow: ['Ôn ngay', 'Review now', '马上复习', '馬上複習', '今すぐ復習'],
    tdAllDone: ['Đã ôn xong hôm nay', 'All reviewed today', '今天已复习完', '今天已複習完', '今日の復習完了'],
    tdWod: ['Từ của ngày', 'Word of the day', '每日一词', '每日一詞', '今日の単語'],
    days7: ['T2,T3,T4,T5,T6,T7,CN', 'Mo,Tu,We,Th,Fr,Sa,Su', '一,二,三,四,五,六,日', '一,二,三,四,五,六,日', '月,火,水,木,金,土,日'],
    qsPlaceholder: ['Tìm trang, từ trong sổ tay, từ vựng TOCFL…', 'Find pages, notebook words, TOCFL vocabulary…', '搜索页面、笔记本生词、TOCFL 词汇…', '搜尋頁面、筆記本生詞、TOCFL 詞彙…', 'ページ・単語帳・TOCFL語彙を検索…'],
    qsPages: ['Trang', 'Pages', '页面', '頁面', 'ページ'],
    qsWords: ['Từ vựng', 'Words', '词汇', '詞彙', '単語'],
    qsDict: ['Tra từ điển và bài viết', 'Search dictionary & posts', '查词典和文章', '查詞典和文章', '辞書と投稿を検索'],
    qsHint: ['↑↓ chọn · Enter mở · Esc đóng', '↑↓ select · Enter open · Esc close', '↑↓ 选择 · Enter 打开 · Esc 关闭', '↑↓ 選擇 · Enter 開啟 · Esc 關閉', '↑↓ 選択 · Enter 開く · Esc 閉じる'],
    themeToggle: ['Đổi sáng / tối', 'Light / dark', '浅色 / 深色', '淺色 / 深色', 'ライト / ダーク'],
    installApp: ['Cài app', 'Install app', '安装应用', '安裝 App', 'アプリをインストール'],
    installIos: ['Trên iPhone: bấm nút Chia sẻ ⬆ rồi chọn "Thêm vào MH chính".', 'On iPhone: tap Share ⬆ then "Add to Home Screen".', 'iPhone：点分享 ⬆，再选「添加到主屏幕」。', 'iPhone：點分享 ⬆，再選「加入主畫面」。', 'iPhone：共有 ⬆ →「ホーム画面に追加」。'],
    srsChart: ['Tiến độ ghi nhớ', 'Memory progress', '记忆进度', '記憶進度', '記憶の進み具合'],
    srsNew: ['Mới', 'New', '新', '新', '新規'],
    srsDeep: ['Nhớ sâu', 'Mastered', '牢记', '牢記', '定着']
  });

  const ymd = (d) => d.toISOString().slice(0, 10);

  /* ---------- Word of the day (from TOCFL Band A) ---------- */
  let wodP = null;
  const wod = () => wodP || (wodP = fetch('data/vocab/band-a.json').then((r) => r.json()).then((d) => {
    const all = []; (d.topics || []).forEach((tp) => (tp.words || []).forEach((w) => { if (w[0] && w[3] && w[0].length <= 3) all.push(w); }));
    const day = Math.floor(Date.now() / 864e5); return all.length ? all[(day * 7919) % all.length] : null;
  }).catch(() => null));

  /* ---------- Today panel ---------- */
  HA.todayHTML = function () {
    const h = new Date().getHours();
    const greet = t(h < 11 ? 'tdMorning' : h < 18 ? 'tdAfternoon' : 'tdEvening');
    const name = S.user ? (S.user.name || '').split(' ').slice(-1)[0] : '';
    const d = S.data, goal = S.settings.dailyGoal || 30, xp = (d.days || {})[HA.today()] || 0;
    const pct = Math.min(100, Math.round((xp / goal) * 100));
    const now = new Date(); const dow = (now.getDay() + 6) % 7; const mon = new Date(now - dow * 864e5);
    const labels = t('days7').split(',');
    const week = labels.map((l, i) => { const dd = ymd(new Date(+mon + i * 864e5)); const on = (d.days || {})[dd] > 0; return '<span class="td-d ' + (on ? 'on ' : '') + (i === dow ? 'now' : '') + '"><i>' + (on ? HA.icon('check') : '') + '</i><small>' + l + '</small></span>'; }).join('');
    const due = new Set(HA.nb.due().filter((x) => !x.lang || x.lang === 'zh').map((x) => x.w)).size;
    return '<section class="today card">' +
      '<div class="td-head"><div><small class="muted">' + esc(greet) + (name ? ', ' + esc(name) : '') + '</small><h2>' + t('tdTitle') + '</h2></div>' +
      '<div class="td-ring ring" style="--p:' + pct + '"><span>' + xp + '<small>/' + goal + '</small></span></div></div>' +
      '<div class="td-streak"><b>' + HA.icon('fire') + ' ' + HA.streakNow() + '</b> <span class="muted small">' + t('tdStreak') + '</span></div>' +
      '<div class="td-week">' + week + '</div>' +
      '<div class="td-tiles">' +
        '<button class="td-tile td-due" id="tdReview"><span class="td-num">' + due + '</span><span class="small">' + (due ? t('tdDue') : t('tdAllDone')) + '</span>' + (due ? '<span class="btn sm green">' + t('tdReviewNow') + ' ' + HA.icon('play') + '</span>' : '') + '</button>' +
        '<div class="td-tile td-wod" id="tdWod"><small class="muted">' + t('tdWod') + '</small><div class="loading-s"></div></div>' +
      '</div></section>';
  };
  HA.todayBind = function (root) {
    const r = $('#tdReview', root); if (r) r.onclick = () => { if (HA.nb.openReview) HA.nb.openReview(HA.nb.active()); };
    wod().then((w) => {
      const box = $('#tdWod', root); if (!box || !w) return;
      box.innerHTML = '<small class="muted">' + t('tdWod') + '</small><div class="wod-w zh">' + esc(HA.zh.disp(w[0])) + '</div><div class="py">' + esc(HA.zh.phon(w[1])) + '</div><div class="small wod-m">' + esc(w[3]) + '</div>' +
        '<div class="row wod-act"><button class="icon-btn" data-wsay>' + HA.icon('sound') + '</button><button class="icon-btn" data-wadd>' + HA.icon('star', HA.nb.has(w[0]) ? 'fill' : '') + '</button><a class="icon-btn" href="#/word/' + encodeURIComponent(w[0]) + '">' + HA.icon('search') + '</a></div>';
      box.onclick = (e) => {
        if (e.target.closest('[data-wsay]')) HA.zh.speak(w[0]);
        const a = e.target.closest('[data-wadd]'); if (a) { const on = HA.nb.toggle({ w: w[0], p: w[1], vi: w[3], lang: 'zh' }); a.innerHTML = HA.icon('star', on ? 'fill' : ''); HA.ui.toast(t(on ? 'added' : 'removed'), on ? 'good' : ''); }
      };
    });
  };

  /* ---------- Quick search (Ctrl+K, /) ---------- */
  const PAGES = [['#/', 'home', 'navHome'], ['#/learn', 'learn', 'navLearn'], ['#/exams', 'exam', 'navExams'], ['#/vocab', 'vocab', 'navVocab'], ['#/grammar', 'grammar', 'navGrammar'], ['#/notebook', 'notebook', 'navNotebook'], ['#/notebook/games', 'game', 'reviewGames'], ['#/classes', 'school', 'navClasses'], ['#/compose', 'pen', 'compose'], ['#/profile', 'user', 'navProfile'], ['#/contact', 'mail', 'navContact']];
  let vocabAll = null;
  const loadVocab = () => vocabAll || (vocabAll = fetch('data/vocab/band-a.json').then((r) => r.json()).then((d) => { const a = []; (d.topics || []).forEach((tp) => (tp.words || []).forEach((w) => a.push(w))); return a; }).catch(() => []));
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/\s+/g, '');
  HA.quickSearch = function () {
    if ($('.qs-wrap')) return;
    const w = document.createElement('div'); w.className = 'qs-wrap';
    w.innerHTML = '<div class="qs" role="dialog"><div class="qs-in">' + HA.icon('search') + '<input id="qsI" autocomplete="off" spellcheck="false" placeholder="' + esc(t('qsPlaceholder')) + '"><kbd>Esc</kbd></div><div class="qs-list" id="qsL"></div><div class="qs-foot tiny muted">' + t('qsHint') + '</div></div>';
    document.body.appendChild(w); document.body.classList.add('noscroll');
    const inp = $('#qsI', w), list = $('#qsL', w); let items = [], sel = 0;
    const close = () => { w.classList.add('closing'); document.body.classList.remove('noscroll'); setTimeout(() => w.remove(), 180); };
    const go = (it) => { close(); if (it) location.hash = it.href; };
    const paint = () => {
      list.innerHTML = items.length ? items.map((it, i) => (it.head ? '<div class="qs-h">' + esc(it.head) + '</div>' : '') +
        '<a class="qs-it ' + (i === sel ? 'on' : '') + '" data-i="' + i + '" href="' + it.href + '">' + it.icon + '<span class="qs-t">' + it.html + '</span>' + HA.icon('back', 'qs-go') + '</a>').join('') : '';
      const on = $('.qs-it.on', list); if (on) on.scrollIntoView({ block: 'nearest' });
    };
    const run = async () => {
      const q = inp.value.trim(), n = norm(q); items = [];
      const pages = PAGES.filter(([, , k]) => !q || norm(t(k)).includes(n)).slice(0, q ? 4 : 8);
      pages.forEach(([h, ic, k], i) => items.push({ href: h, icon: HA.icon(ic), html: esc(t(k)), head: i === 0 ? t('qsPages') : '' }));
      if (q) {
        const seen = new Set(), words = [];
        HA.nb.list().forEach((x) => { if (seen.has(x.w)) return; if (x.w.includes(q) || norm(x.p).includes(n) || norm(x.vi).includes(n)) { seen.add(x.w); words.push([x.w, x.p, x.vi, true]); } });
        (await loadVocab()).forEach((x) => { if (words.length >= 8 || seen.has(x[0])) return; if (x[0].includes(q) || norm(x[1]).includes(n) || norm(x[3]).startsWith(n)) { seen.add(x[0]); words.push([x[0], x[1], x[3]]); } });
        if (inp.value.trim() !== q) return;
        words.slice(0, 8).forEach((x, i) => items.push({ href: '#/word/' + encodeURIComponent(x[0]), icon: '<span class="qs-zh zh">' + esc(HA.zh.disp(x[0])) + '</span>', html: '<span class="py">' + esc(HA.zh.phon(x[1] || '')) + '</span> <span class="muted">' + esc(String(x[2] || '').slice(0, 60)) + '</span>' + (x[3] ? ' ' + HA.icon('star', 'fill') : ''), head: i === 0 ? t('qsWords') : '' }));
        items.push({ href: '#/search/' + encodeURIComponent(q), icon: HA.icon('globe'), html: t('qsDict') + ': <b>' + esc(q) + '</b>', head: ' ' });
      }
      sel = 0; paint();
    };
    let tm; inp.oninput = () => { clearTimeout(tm); tm = setTimeout(run, 90); };
    inp.onkeydown = (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); paint(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); paint(); }
      else if (e.key === 'Enter') { e.preventDefault(); go(items[sel]); }
      else if (e.key === 'Escape') close();
    };
    list.onclick = (e) => { const a = e.target.closest('.qs-it'); if (a) { e.preventDefault(); go(items[+a.dataset.i]); } };
    w.onclick = (e) => { if (e.target === w) close(); };
    run(); setTimeout(() => inp.focus(), 30);
  };
  document.addEventListener('keydown', (e) => {
    const typing = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '') || (document.activeElement && document.activeElement.isContentEditable);
    if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) { e.preventDefault(); HA.quickSearch(); }
    else if (e.key === '/' && !typing && !$('.modal-wrap')) { e.preventDefault(); HA.quickSearch(); }
  });

  /* ---------- Light / dark with a circular reveal ---------- */
  HA.toggleTheme = function (btn) {
    const apply = () => { S.settings.dark = !S.settings.dark; HA.saveSettings(); HA.renderShell(); };
    if (!document.startViewTransition || document.documentElement.classList.contains('no-motion')) return apply();
    const r = btn ? btn.getBoundingClientRect() : { left: innerWidth - 40, top: 20, width: 0, height: 0 };
    const x = r.left + r.width / 2, y = r.top + r.height / 2, rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(apply);
    vt.ready.then(() => document.documentElement.animate({ clipPath: ['circle(0 at ' + x + 'px ' + y + 'px)', 'circle(' + rad + 'px at ' + x + 'px ' + y + 'px)'] }, { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  };

  /* ---------- Confetti ---------- */
  HA.confetti = function () {
    if (document.documentElement.classList.contains('no-motion')) return;
    const c = document.createElement('canvas'); c.className = 'confetti'; c.width = innerWidth * devicePixelRatio; c.height = innerHeight * devicePixelRatio; document.body.appendChild(c);
    const g = c.getContext('2d'); g.scale(devicePixelRatio, devicePixelRatio);
    const cols = ['#123B79', '#39B8EC', '#63DAF5', '#f59f00', '#e8590c', '#ffd43b'];
    const P = Array.from({ length: 140 }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 80, y: innerHeight * .35, vx: (Math.random() - .5) * 12, vy: -Math.random() * 13 - 4, r: Math.random() * 6 + 4, a: Math.random() * 6, va: (Math.random() - .5) * .3, c: cols[(Math.random() * cols.length) | 0] }));
    const t0 = performance.now();
    (function f(t) {
      const k = (t - t0) / 1000; g.clearRect(0, 0, innerWidth, innerHeight);
      P.forEach((p) => { p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.globalAlpha = Math.max(0, 1 - k / 2.6); g.fillStyle = p.c; g.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); g.restore(); });
      if (k < 2.6) requestAnimationFrame(f); else c.remove();
    })(t0);
  };

  /* ---------- Installable app ---------- */
  let deferred = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; HA.canInstall = true; if (HA.renderShell) HA.renderShell(); });
  window.addEventListener('appinstalled', () => { deferred = null; HA.canInstall = false; HA.renderShell(); });
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.navigator.standalone;
  HA.showInstall = () => HA.canInstall || (ios && !HA.inApp);
  HA.install = async () => {
    if (deferred) { deferred.prompt(); await deferred.userChoice.catch(() => {}); deferred = null; HA.canInstall = false; HA.renderShell(); }
    else HA.ui.modal('<h3>' + HA.icon('device') + ' ' + t('installApp') + '</h3><p>' + t('installIos') + '</p>', { cls: 'small' });
  };
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

  document.addEventListener('click', (e) => {
    const b = e.target.closest('#qsBtn, #themeBtn, #installBtn'); if (!b) return;
    if (b.id === 'qsBtn') HA.quickSearch();
    if (b.id === 'themeBtn') HA.toggleTheme(b);
    if (b.id === 'installBtn') HA.install();
  });
})();

/* Links inside the app always open in the same tab: a held Ctrl/Shift key or a middle click
   (common with remote-desktop apps and some tablets) would otherwise open a new tab for every page. */
(function () {
  const inner = (e) => { const a = e.target.closest && e.target.closest('a[href^="#"]'); return a && !a.target ? a : null; };
  const stay = (e, a) => { e.preventDefault(); e.stopPropagation(); if (location.hash !== a.getAttribute('href')) location.hash = a.getAttribute('href'); };
  document.addEventListener('click', (e) => { if (!(e.ctrlKey || e.metaKey || e.shiftKey)) return; const a = inner(e); if (a) stay(e, a); }, true);
  document.addEventListener('auxclick', (e) => { if (e.button !== 1) return; const a = inner(e); if (a) stay(e, a); }, true);
  document.addEventListener('mousedown', (e) => { if (e.button === 1 && inner(e)) e.preventDefault(); }, true);
})();
