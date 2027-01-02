/* Học từ mỗi ngày: new TOCFL words every day in book order (from the learner's level), learn cards with the
   fixed voice, a short quiz (listen → meaning, meaning → word, word → meaning), then the words go to the notebook SRS.
   Old words that are due are reviewed with the same quiz (not only flip cards). */
(function () {
  const { esc, $ } = HA.ui;
  const t = HA.t;
  const Z = HA.zh;
  const S = HA.state;
  const view = () => $('#view');

  Object.assign(HA.t.raw, {
    dyNav: ['Học từ mỗi ngày', 'Daily words', '每日学词', '每日學詞', '毎日の単語'],
    dyIntro: ['Mỗi ngày học vài từ mới theo đúng trình độ, nghe giọng đọc chuẩn, làm câu hỏi ngắn; web tự nhắc ôn lại đúng lúc sắp quên.', 'Learn a few new words a day at your level, hear them, answer a short quiz; reviews come back right before you forget.', '每天按程度学几个新词，听标准发音、做小测验，系统会在快忘记时提醒复习。', '每天按程度學幾個新詞，聽標準發音、做小測驗，系統會在快忘記時提醒複習。', '毎日レベルに合った新しい単語を学び、忘れる前に復習します。'],
    dyLevel: ['Trình độ', 'Level', '程度', '程度', 'レベル'],
    dyPerDay: ['Từ mới mỗi ngày', 'New words a day', '每天新词', '每天新詞', '1日の新語'],
    dyStep1: ['Ôn từ cũ', 'Review', '复习旧词', '複習舊詞', '復習'],
    dyStep1D: ['{n} từ đến hạn ôn', '{n} words due', '{n} 个词待复习', '{n} 個詞待複習', '{n} 語が復習予定'],
    dyStep1N: ['Không có từ cần ôn', 'Nothing due', '没有待复习的词', '沒有待複習的詞', '復習なし'],
    dyStep2: ['Từ mới hôm nay', 'Today\'s new words', '今天的新词', '今天的新詞', '今日の新語'],
    dyStart: ['Bắt đầu', 'Start', '开始', '開始', '開始'],
    dyDone: ['Đã xong', 'Done', '已完成', '已完成', '完了'],
    dyMore: ['Học thêm {n} từ', 'Learn {n} more', '再学 {n} 个', '再學 {n} 個', 'さらに{n}語'],
    dyProg: ['Tiến độ {lv}', '{lv} progress', '{lv} 进度', '{lv} 進度', '{lv} の進み具合'],
    dyLearn: ['Học', 'Learn', '学习', '學習', '学習'],
    dyQuiz: ['Kiểm tra nhanh', 'Quick check', '小测验', '小測驗', 'チェック'],
    dyNext: ['Tiếp', 'Next', '下一个', '下一個', '次へ'],
    dyPrev: ['Trước', 'Back', '上一个', '上一個', '戻る'],
    dyToQuiz: ['Làm câu hỏi', 'Start the quiz', '开始测验', '開始測驗', 'クイズへ'],
    dyQListen: ['Nghe và chọn nghĩa đúng', 'Listen and choose the meaning', '听后选择意思', '聽後選擇意思', '聞いて意味を選ぶ'],
    dyQMean: ['Từ nào có nghĩa này?', 'Which word means this?', '哪个词是这个意思？', '哪個詞是這個意思？', 'この意味の語は？'],
    dyQWord: ['Từ này nghĩa là gì?', 'What does this word mean?', '这个词是什么意思？', '這個詞是什麼意思？', 'この語の意味は？'],
    dyAgain: ['Sẽ hỏi lại ở cuối', 'It will come back at the end', '最后会再问一次', '最後會再問一次', '最後にもう一度'],
    dyFin: ['Hoàn thành!', 'Finished!', '完成！', '完成！', '完了！'],
    dyFinD: ['{k}/{n} từ đúng ngay lần đầu. Các từ đã vào Sổ tay, web sẽ nhắc ôn đúng lúc.', '{k}/{n} right the first time. The words are in your notebook and will come back for review.', '第一次就答对 {k}/{n}。生词已加入生词本，系统会按时提醒复习。', '第一次就答對 {k}/{n}。生詞已加入生詞本，系統會按時提醒複習。', '{k}/{n} 正解。単語帳に追加しました。'],
    dyRvFinD: ['Đã ôn {n} từ, nhớ {k} từ. Từ quên sẽ quay lại sớm hơn.', 'Reviewed {n}, remembered {k}. Forgotten words come back sooner.', '复习 {n} 个，记得 {k} 个。忘记的词会更早出现。', '複習 {n} 個，記得 {k} 個。忘記的詞會更早出現。', '{n}語復習、{k}語正解。'],
    dyHome: ['Về trang học từ', 'Back to daily words', '返回每日学词', '返回每日學詞', '戻る'],
    dyAllLv: ['Đã học hết từ của {lv} — chuyển sang cấp tiếp theo', 'All {lv} words learned — moving to the next level', '{lv} 的词已学完，进入下一级', '{lv} 的詞已學完，進入下一級', '{lv} 完了'],
    dyTile: ['từ mới hôm nay', 'new words today', '今天的新词', '今天的新詞', '今日の新語'],
    dyEx: ['Ví dụ', 'Example', '例句', '例句', '例文'],
    dyAuto: ['Tự đọc', 'Auto read', '自动朗读', '自動朗讀', '自動再生'],
  });

  const LVS = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const BAND = (lv) => (lv[0] === 'A' ? 'a' : lv[0] === 'B' ? 'b' : 'c');
  const cache = {};
  const load = (b) => cache[b] || (cache[b] = fetch('data/vocab/band-' + b + '.json').then((r) => r.json()));
  // all words of one level, book order, no duplicates: [{w, p, pos, vi, ex, exv, use, tp}]
  const lvCache = {};
  function levelWords(lv) {
    if (lvCache[lv]) return lvCache[lv];
    return (lvCache[lv] = load(BAND(lv)).then((d) => {
      const seen = new Set(), out = [];
      d.topics.forEach((tp) => { if (tp.level !== lv) return; tp.words.forEach((x) => { if (seen.has(x[0])) return; seen.add(x[0]); out.push({ w: x[0], p: x[1], pos: x[2], vi: x[3], ex: x[4], exv: x[5], use: x[6], tp: tp.name }); }); });
      return out;
    }));
  }

  /* ---------- state ---------- */
  function cfg() {
    const d = S.data.daily || (S.data.daily = {});
    if (!d.lv) { const P = S.data.placement; const map = ['A1', 'A2', 'B1', 'B2', 'C1']; d.lv = P && P.lv >= 0 ? map[P.lv] : P ? 'A0' : 'A1'; }
    if (!d.n) d.n = 10;
    return d;
  }
  // today's set of new words (stable for the day); moves to the next level when one is finished
  async function todaySet(extra) {
    const d = cfg(), today = HA.today();
    if (d.date === today && d.ws && !extra) return d.ws;
    let lv = d.lv, ws = [];
    for (let k = LVS.indexOf(lv); k < LVS.length && ws.length < d.n; k++) {
      const all = await levelWords(LVS[k]);
      const fresh = all.filter((x) => !HA.nb.has(x.w) && !ws.includes(x.w) && !(extra && (d.ws || []).includes(x.w)));
      if (!fresh.length) { if (LVS[k] === d.lv && k + 1 < LVS.length) { d.lv = LVS[k + 1]; HA.ui.toast(t('dyAllLv').replace('{lv}', LVS[k]), 'good'); } continue; }
      ws = ws.concat(fresh.slice(0, d.n - ws.length).map((x) => x.w));
      lv = LVS[k];
    }
    if (extra) { d.ws = (d.ws || []).concat(ws); d.done = false; }
    else { d.date = today; d.ws = ws; d.done = false; }
    HA.saveData();
    return extra ? ws : d.ws;
  }
  async function info(w) {
    for (const lv of LVS) { const hit = (await levelWords(lv)).find((x) => x.w === w); if (hit) return Object.assign({ lv }, hit); }
    const n = HA.nb.list().find((x) => x.w === w) || { w };
    return { w, p: n.p, vi: n.vi || n.en, ex: n.ex, exv: n.exv };
  }
  const dueWords = () => [...new Set(HA.nb.due().filter((x) => !x.lang || x.lang === 'zh').map((x) => x.w))];   // same count as the homepage tile
  HA.daily = { todaySet, cfg, dueWords };

  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const disp = (w) => Z.disp(w);
  const mean = (x) => (x.vi || '').split(/[;；]/)[0].trim();
  let token = 0;
  const isAlive = (k) => () => k === token && /^#\/daily/.test(location.hash);

  /* ---------- main page ---------- */
  HA.route(/^\/daily$/, async function () {
    token++; Z.stop();
    const d = cfg();
    view().innerHTML = '<div class="loading">…</div>';
    const ws = await todaySet();
    const all = await levelWords(d.lv);
    const have = all.filter((x) => HA.nb.has(x.w)).length;
    const due = dueWords().length;
    const learned = ws.filter((w) => HA.nb.has(w)).length;
    const done = d.done || (ws.length && learned === ws.length);
    const pct = all.length ? Math.round((100 * have) / all.length) : 0;
    view().innerHTML = '<a class="back" href="#/vocab">← ' + t('navVocab') + '</a>' +
      '<div class="page-head"><div><h1>' + HA.icon('calendar') + ' ' + t('dyNav') + '</h1><p class="muted">' + t('dyIntro') + '</p></div></div>' +
      '<div class="card dy-set"><label>' + t('dyLevel') + ' <select class="input sm" id="dyLv">' + LVS.map((l) => '<option' + (l === d.lv ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></label>' +
        '<label>' + t('dyPerDay') + ' <select class="input sm" id="dyN">' + [5, 10, 15, 20].map((n) => '<option' + (n === d.n ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></label>' +
        '<div class="dy-prog"><small class="muted">' + t('dyProg').replace('{lv}', d.lv) + ' · ' + have + '/' + all.length + '</small><div class="rv-bar"><i style="width:' + pct + '%"></i></div></div></div>' +
      '<div class="dy-steps">' +
        '<div class="card dy-step ' + (due ? '' : 'ok') + '"><span class="dy-num">1</span><div><b>' + t('dyStep1') + '</b><p class="small muted">' + (due ? t('dyStep1D').replace('{n}', due) : t('dyStep1N')) + '</p></div>' +
          (due ? '<button class="btn green" id="dyRv">' + HA.icon('play') + ' ' + t('dyStart') + '</button>' : '<span class="chip good">' + HA.icon('check') + '</span>') + '</div>' +
        '<div class="card dy-step ' + (done ? 'ok' : '') + '"><span class="dy-num">2</span><div><b>' + t('dyStep2') + ' (' + ws.length + ')</b>' +
          '<div class="dy-chips">' + ws.map((w) => '<span class="chip zh ' + (HA.nb.has(w) ? 'good' : '') + '">' + esc(disp(w)) + '</span>').join('') + '</div></div>' +
          (done ? '<button class="btn ghost" id="dyMore">+ ' + t('dyMore').replace('{n}', d.n) + '</button>' : '<button class="btn blue" id="dyGo">' + HA.icon('play') + ' ' + t('dyStart') + '</button>') + '</div>' +
      '</div>';
    $('#dyLv').onchange = (e) => { d.lv = e.target.value; d.date = null; HA.saveData(); HA.dispatch(true); };
    $('#dyN').onchange = (e) => { d.n = +e.target.value; if (!learned) d.date = null; HA.saveData(); HA.dispatch(true); };
    const rv = $('#dyRv'); if (rv) rv.onclick = () => { location.hash = '#/daily/review'; };
    const go = $('#dyGo'); if (go) go.onclick = () => { location.hash = '#/daily/learn'; };
    const more = $('#dyMore'); if (more) more.onclick = async () => { const add = await todaySet(true); if (add.length) { S.data.daily.extra = add; HA.saveData(); location.hash = '#/daily/learn?x=1'; } };
  });

  /* ---------- learn new words ---------- */
  HA.route(/^\/daily\/learn(?:\?x=1)?$/, async function () {
    token++; const k = token, live = isAlive(k);
    const d = cfg();
    const src = /x=1/.test(location.hash) && d.extra ? d.extra : (await todaySet()).filter((w) => !HA.nb.has(w));
    if (!src.length) { location.hash = '#/daily'; return; }
    const items = await Promise.all(src.map(info));
    let i = 0, card = 0;   // card: changes on every move, so a late example reading never plays on another screen
    const auto = () => HA.LS.get('ha_dy_auto', 1);
    const show = () => {
      if (!live()) return;
      const x = items[i], my = ++card, here = () => live() && my === card;
      view().innerHTML = '<a class="back" href="#/daily">← ' + t('dyNav') + '</a>' +
        '<div class="dy-head"><b>' + t('dyLearn') + '</b><span class="muted">' + (i + 1) + ' / ' + items.length + '</span>' +
        '<label class="chk small"><input type="checkbox" id="dyAuto" ' + (auto() ? 'checked' : '') + '> ' + t('dyAuto') + '</label></div>' +
        '<div class="rv-bar"><i style="width:' + Math.round((100 * i) / items.length) + '%"></i></div>' +
        '<div class="card dy-card">' +
          '<div class="dy-w zh">' + esc(disp(x.w)) + '</div><div class="py lg">' + esc(Z.phon(x.p || Z.pinyinOf(x.w))) + '</div>' +
          '<div class="dy-m">' + (x.pos ? '<span class="chip sm">' + esc(x.pos) + '</span> ' : '') + '<b>' + esc(x.vi || '') + '</b></div>' +
          '<button class="btn ghost" data-dsay="w">' + HA.icon('sound') + '</button>' +
          (x.ex ? '<div class="dy-ex"><small class="muted">' + t('dyEx') + '</small><div class="zh">' + HA.R(x.ex) + ' <button class="icon-btn sm" data-dsay="ex">' + HA.icon('sound') + '</button></div><div class="small muted">' + esc(x.exv || '') + '</div></div>' : '') +
          (x.use ? '<div class="small dy-use">💡 ' + esc(Z.disp(x.use)) + '</div>' : '') +
        '</div>' +
        '<div class="row center gap"><button class="btn ghost" id="dyPrev" ' + (i ? '' : 'disabled') + '>← ' + t('dyPrev') + '</button>' +
        (i < items.length - 1 ? '<button class="btn blue lg" id="dyNext">' + t('dyNext') + ' →</button>' : '<button class="btn green lg" id="dyQ">' + t('dyToQuiz') + ' →</button>') + '</div>';
      $('#dyAuto').onchange = (e) => HA.LS.set('ha_dy_auto', e.target.checked ? 1 : 0);
      view().querySelectorAll('[data-dsay]').forEach((b) => { b.onclick = () => (b.dataset.dsay === 'ex' ? Z.speak(x.ex) : Z.speak(x.w)); });
      $('#dyPrev').onclick = () => { i--; show(); };
      const nx = $('#dyNext'); if (nx) nx.onclick = () => { i++; show(); };
      const q = $('#dyQ'); if (q) q.onclick = () => { card++; Z.stop(); quiz(items, 'new', k); };
      if (auto()) { Z.stop(); setTimeout(() => { if (here()) Z.speak(x.w, { onend: () => { if (x.ex) setTimeout(() => { if (here()) Z.speak(x.ex); }, 400); } }); }, 250); }
    };
    show();
  });

  /* ---------- review due words with the quiz ---------- */
  HA.route(/^\/daily\/review$/, async function () {
    token++; const k = token;
    const ws = dueWords().slice(0, 30);
    if (!ws.length) { location.hash = '#/daily'; return; }
    view().innerHTML = '<div class="loading">…</div>';
    quiz(await Promise.all(ws.map(info)), 'review', k);
  });

  /* ---------- quiz engine ---------- */
  async function quiz(items, kind, k) {
    const live = isAlive(k);
    // distractors: other words of the same level first, then the set itself
    const lvPool = await levelWords(items[0].lv || cfg().lv);
    const pool = items.concat(shuffle(lvPool).slice(0, 60)).filter((x, n, a) => x.vi && a.findIndex((y) => y.w === x.w) === n);
    const TYPES = ['listen', 'mean', 'word'];
    let queue = shuffle(items).map((x, n) => ({ x, type: TYPES[n % 3], again: false }));
    const first = {}; let pos = 0;
    const total = queue.length;
    const ask = () => {
      if (!live()) return;
      if (pos >= queue.length) return finish();
      const q = queue[pos];
      const x = q.x;
      const opts = shuffle([x].concat(shuffle(pool.filter((y) => y.w !== x.w && mean(y) !== mean(x))).slice(0, 3)));
      const label = q.type === 'mean' ? (y) => '<span class="zh lg">' + esc(disp(y.w)) + '</span>' : (y) => esc(mean(y));
      const prompt = q.type === 'listen' ? '<button class="dy-big-say" id="dySay">' + HA.icon('sound') + '</button>'
        : q.type === 'mean' ? '<div class="dy-qm">' + esc(x.vi) + '</div>'
        : '<div class="dy-w zh">' + esc(disp(x.w)) + '</div>';
      const doneN = Object.keys(first).length;
      view().innerHTML = '<a class="back" href="#/daily">← ' + t('dyNav') + '</a>' +
        '<div class="dy-head"><b>' + (kind === 'new' ? t('dyQuiz') : t('dyStep1')) + '</b><span class="muted">' + Math.min(doneN + 1, total) + ' / ' + total + '</span></div>' +
        '<div class="rv-bar"><i style="width:' + Math.round((100 * doneN) / total) + '%"></i></div>' +
        '<div class="card dy-card"><p class="muted small">' + t(q.type === 'listen' ? 'dyQListen' : q.type === 'mean' ? 'dyQMean' : 'dyQWord') + (q.again ? ' · ↻' : '') + '</p>' + prompt + '</div>' +
        '<div class="dy-opts">' + opts.map((y, n) => '<button class="dy-opt" data-o="' + n + '">' + label(y) + '</button>').join('') + '</div><div id="dyFb"></div>';
      const say = () => Z.speak(x.w);
      if (q.type === 'listen') { $('#dySay').onclick = say; setTimeout(() => { if (live()) say(); }, 250); }
      view().querySelectorAll('.dy-opt').forEach((b) => {
        b.onclick = () => {
          if (view().querySelector('.dy-opt.right, .dy-opt.wrong')) return;
          const y = opts[+b.dataset.o], ok = y.w === x.w;
          if (!(x.w in first)) first[x.w] = ok;
          view().querySelectorAll('.dy-opt').forEach((o) => { if (opts[+o.dataset.o].w === x.w) o.classList.add('right'); });
          if (!ok) { b.classList.add('wrong'); if (!q.again) queue.push({ x, type: q.type, again: true }); }
          $('#dyFb').innerHTML = '<div class="dy-fb ' + (ok ? 'good' : 'bad') + '"><span class="zh lg">' + esc(disp(x.w)) + '</span> <span class="py">' + esc(Z.phon(x.p || Z.pinyinOf(x.w))) + '</span> · ' + esc(x.vi || '') +
            (ok ? '' : '<div class="small">' + t('dyAgain') + '</div>') + '</div><div class="row center"><button class="btn blue lg" id="dyGoOn">' + t('dyNext') + ' →</button></div>';
          if (q.type !== 'listen') Z.speak(x.w);
          $('#dyGoOn').onclick = () => { pos++; ask(); };
          $('#dyGoOn').focus();
        };
      });
    };
    const finish = () => {
      Z.stop();
      const ws = items.map((x) => x.w);
      const right = ws.filter((w) => first[w]).length;
      if (kind === 'new') {
        items.forEach((x) => { HA.nb.add({ w: x.w, p: x.p, vi: x.vi, lang: 'zh', ex: x.ex, exv: x.exv }); HA.nb.grade(x.w, !!first[x.w]); });
        const d = cfg(); if (d.date === HA.today() && (d.ws || []).every((w) => HA.nb.has(w))) d.done = true; d.extra = null; HA.saveData();
      } else ws.forEach((w) => HA.nb.grade(w, !!first[w]));
      HA.addXP(Math.max(3, right * 2));
      if (HA.confetti && right >= ws.length * 0.6) setTimeout(HA.confetti, 150);
      view().innerHTML = '<div class="card center game-end"><div class="emoji-big">🏁</div><h2>' + t('dyFin') + '</h2><p>' +
        (kind === 'new' ? t('dyFinD') : t('dyRvFinD')).replace('{k}', right).replace('{n}', ws.length) + '</p>' +
        '<div class="dy-chips center">' + items.map((x) => '<span class="chip zh ' + (first[x.w] ? 'good' : 'bad') + '">' + esc(disp(x.w)) + '</span>').join('') + '</div>' +
        '<div class="row center wrap mt"><a class="btn green lg" href="#/daily">' + t('dyHome') + '</a><a class="btn ghost" href="#/notebook">' + t('navNotebook') + '</a></div></div>';
    };
    ask();
  }

  /* ---------- tile in the "today" panel on the homepage ---------- */
  const thH = HA.todayHTML;
  HA.todayHTML = function () {
    const html = thH.apply(this, arguments);
    const d = S.data.daily || {};
    const ws = d.date === HA.today() ? d.ws || [] : [];
    const n = ws.length ? ws.filter((w) => HA.nb.has(w)).length : 0, of = ws.length || d.n || 10;
    const tile = '<a class="td-tile td-new" href="#/daily"><span class="td-num">' + n + '<small>/' + of + '</small></span><span class="small">' + t('dyTile') + '</span>' +
      (n < of ? '<span class="btn sm blue">' + t('dyStart') + ' ' + HA.icon('play') + '</span>' : '<span class="chip good">' + HA.icon('check') + '</span>') + '</a>';
    return html.replace('<div class="td-tiles">', '<div class="td-tiles">' + tile);
  };
})();
