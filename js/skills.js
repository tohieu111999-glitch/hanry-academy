/* Reading page skills: role-play a dialogue (the app reads the other part, the learner reads theirs and is scored)
   and dictation (listen to a sentence, type it in characters or pinyin, get each character marked) */
(function () {
  const HA = window.HA, S = HA.state, t = HA.t, Z = HA.zh, ui = HA.ui;
  const esc = (s) => ui.esc(s);
  const $ = (s, r) => (r || document).querySelector(s);

  Object.assign(HA.t.raw, {
    rpBtn: ['Nhập vai', 'Role-play', '角色扮演', '角色扮演', 'ロールプレイ'],
    rpTitle: ['Đọc nhập vai hội thoại', 'Role-play the dialogue', '角色扮演对话', '角色扮演對話', '会話ロールプレイ'],
    rpPick: ['Bạn muốn đóng vai ai? Máy sẽ đọc vai còn lại, tới lượt bạn thì đọc to câu của mình.', 'Who do you want to be? The app reads the other part; read your lines aloud when it is your turn.', '你想演谁？其他角色由系统朗读，轮到你时请大声读出来。', '你想演誰？其他角色由系統朗讀，輪到你時請大聲讀出來。', '誰を演じますか？'],
    rpHide: ['Thử thách: ẩn chữ lượt của mình (chỉ hiện nghĩa)', 'Challenge: hide my lines (show the meaning only)', '挑战：隐藏我的台词（只显示意思）', '挑戰：隱藏我的台詞（只顯示意思）', 'チャレンジ：自分のセリフを隠す'],
    rpYou: ['Lượt bạn', 'Your turn', '轮到你', '輪到你', 'あなたの番'],
    rpSpeak: ['Bấm micro và đọc câu này', 'Tap the mic and read this line', '点麦克风读这句', '點麥克風讀這句', 'マイクを押して読む'],
    rpNext: ['Tiếp', 'Next', '继续', '繼續', '次へ'],
    rpRetry: ['Đọc lại', 'Try again', '再读一次', '再讀一次', 'もう一度'],
    rpShow: ['Xem chữ', 'Show text', '显示文字', '顯示文字', '表示'],
    rpDone: ['Hoàn thành vai', 'Role complete', '完成角色', '完成角色', '完了'],
    rpSwap: ['Đổi vai', 'Swap roles', '换角色', '換角色', '役を交代'],
    rpAvg: ['Điểm trung bình các câu của bạn', 'Average score of your lines', '你的台词平均分', '你的台詞平均分', '平均点'],
    dcBtn: ['Nghe chép', 'Dictation', '听写', '聽寫', 'ディクテーション'],
    dcTitle: ['Nghe chép chính tả', 'Dictation', '听写练习', '聽寫練習', 'ディクテーション'],
    dcHint: ['Nghe rồi gõ lại câu bằng chữ Hán (phồn hay giản đều được) hoặc pinyin cách nhau bằng dấu cách. Không cần gõ dấu câu.', 'Listen, then type the sentence in characters (traditional or simplified) or in pinyin separated by spaces. Punctuation is not needed.', '听后用汉字（繁简皆可）或以空格分开的拼音写下句子，不用写标点。', '聽後用漢字（繁簡皆可）或以空格分開的拼音寫下句子，不用寫標點。', '聞いて入力してください'],
    dcPlay: ['Nghe', 'Play', '播放', '播放', '再生'],
    dcSlow: ['Nghe chậm', 'Slow', '慢速', '慢速', 'ゆっくり'],
    dcCheck: ['Kiểm tra', 'Check', '检查', '檢查', '確認'],
    dcPh: ['Gõ câu bạn nghe được…', 'Type what you hear…', '写下你听到的……', '寫下你聽到的……', '聞こえた文を入力…'],
    dcAns: ['Đáp án', 'Answer', '答案', '答案', '答え'],
    dcYour: ['Bạn viết', 'You wrote', '你写的', '你寫的', 'あなた'],
    dcHomo: ['Đúng âm, sai chữ', 'Right sound, wrong character', '音对字错', '音對字錯', '音は正しい'],
    dcTone: ['Sai thanh điệu', 'Wrong tone', '声调错', '聲調錯', '声調違い'],
    dcOk: ['Đúng', 'Correct', '正确', '正確', '正解'],
    dcBad: ['Sai / thiếu', 'Wrong / missing', '错 / 漏', '錯 / 漏', '誤り/抜け'],
    dcSkip: ['Bỏ qua', 'Skip', '跳过', '跳過', 'スキップ'],
    dcSum: ['Kết quả nghe chép', 'Dictation result', '听写结果', '聽寫結果', '結果'],
    dcSent: ['câu', 'sentences', '句', '句', '文'],
  });

  const colors = ['#1cb0f6', '#ff9600', '#ce82ff', '#58cc02', '#ff4b4b'];
  const disp = (s) => Z.disp(s);
  const pctCol = (p) => (p >= 85 ? 'ok' : p >= 60 ? 'near' : 'bad');
  const trOf = (x) => x.vi || x.en || '';

  /* ================= role-play ================= */
  function rolePlay(P, opts) {
    opts = opts || {}; const t0 = Date.now();
    const K = HA._sk; const lines = (P.text || []).map((x, i) => Object.assign({ i }, x)).filter((x) => x.zh && K.units(x.zh).length);
    const spk = [...new Set(lines.map((x) => x.sp).filter(Boolean))];
    if (spk.length < 2) return;
    if (!HA.speakSupported) { ui.modal('<h3>🎭 ' + t('rpTitle') + '</h3><p>' + t('skUnsupported') + '</p>', { cls: 'small' }); return; }
    const m = ui.modal('<div class="rp" id="rpBox"></div>', { cls: 'rp-modal' });
    const box = $('#rpBox', m);
    let me = null, hide = false, pos = 0, scores = {}, alive = true, shown = {}, seen = new Set();
    const col = (sp) => colors[spk.indexOf(sp) % 5];
    const pick = () => {
      box.innerHTML = '<div class="sk-top"><b>🎭 ' + t('rpTitle') + '</b></div><p class="muted">' + t('rpPick') + '</p>' +
        '<div class="rp-roles">' + spk.map((s) => '<button class="rp-role" data-role="' + esc(s) + '" style="--c:' + col(s) + '"><span class="av">' + esc(disp(s)[0]) + '</span><b class="zh">' + esc(disp(s)) + '</b><small>' + lines.filter((x) => x.sp === s).length + ' ' + t('dcSent') + '</small></button>').join('') + '</div>' +
        '<label class="rp-hide"><input type="checkbox" id="rpHide"' + (hide ? ' checked' : '') + '> ' + t('rpHide') + '</label>';
    };
    const bubble = (x, k) => {
      const mine = x.sp === me, sc = scores[k];
      const hidden = mine && hide && !sc && !shown[k];
      let body;
      if (sc) body = '<div class="rp-units">' + sc.res.map((r) => '<span class="sk-u ' + r.cls + '"><b class="zh">' + esc(S.settings.script === 't' ? r.u.alt : r.u.c) + '</b></span>').join('') + '</div>';
      else if (hidden) body = '<div class="rp-hidden">' + esc(trOf(x) || '…') + ' <button class="btn ghost xs" data-rp="show" data-k="' + k + '">' + t('rpShow') + '</button></div>';
      else body = '<div class="zh lg">' + Z.render(x.zh, { tip: false }) + '</div>';
      const fresh = !seen.has(k); seen.add(k);
      return '<div class="rp-line ' + (mine ? 'me' : '') + (k === pos ? ' cur' : '') + (fresh ? ' new' : '') + '" data-k="' + k + '"><span class="av" style="--c:' + col(x.sp) + '">' + esc(disp(x.sp || '?')[0]) + '</span>' +
        '<div class="rp-b">' + body + (sc ? '<span class="sk-pill ' + pctCol(sc.pct) + '">' + sc.pct + '%</span>' : '') + '</div></div>';
    };
    const draw = (state, msg) => {
      const x = lines[pos], mine = x && x.sp === me;
      box.innerHTML = '<div class="sk-top"><b>🎭 ' + esc(disp(me)) + '</b><span class="sk-count">' + Math.min(pos + 1, lines.length) + ' / ' + lines.length + '</span></div>' +
        '<div class="sk-prog"><i style="width:' + (100 * pos / lines.length) + '%"></i></div>' +
        '<div class="rp-chat" id="rpChat">' + lines.slice(0, pos + 1).map((y, k) => bubble(y, k)).join('') + '</div>' +
        (mine ? '<div class="rp-turn">' + (msg ? '<p class="sk-msg">' + msg + '</p>' : '') +
          (state === 'listen' ? '<div class="sk-live zh" id="rpLive">…</div>' : '') +
          '<div class="sk-mic-wrap"><button class="sk-mic ' + (state === 'listen' ? 'on' : '') + '" data-rp="mic">' + HA.icon('mic') + '</button><div class="small">' + (state === 'listen' ? t('skListening') : scores[pos] ? '' : t('rpYou') + ' — ' + t('rpSpeak')) + '</div></div>' +
          '<div class="sk-acts"><button class="btn ghost sm" data-rp="model">' + HA.icon('sound') + ' ' + t('skModel') + '</button>' +
          (state === 'listen' ? '<button class="btn orange sm" data-rp="stop">■ ' + t('skStop') + '</button>' : '') +
          (scores[pos] && state !== 'listen' ? '<button class="btn ghost sm" data-rp="mic">↻ ' + t('rpRetry') + '</button><button class="btn blue sm" data-rp="next">' + t('rpNext') + ' →</button>' : '<button class="btn ghost sm" data-rp="next">' + t('dcSkip') + '</button>') + '</div></div>' : '');
      const ch = $('#rpChat', box); ch.scrollTop = ch.scrollHeight;
    };
    // one cast for the whole scene, so each character keeps their own (male / female) voice
    const cast = Z.newCast(HA.state.settings.script === 't' ? 'zht' : 'zh');
    const voiced = (x) => (x.sp && /^(?:[一-鿿]{1,4}|[A-Z])$/.test(x.sp) ? x.sp + '：' : '') + x.zh;
    const say = (x, done) => {
      const full = P.text[x.i] && P.text[x.i].zh === x.zh;
      if (full && P.audio > x.i && HA.feed && HA.feed.speakPara) HA.feed.speakPara(P, x.i, { onend: done, onerror: done });
      else Z.speak(voiced(x), { onend: done, onerror: done, cast });
    };
    const step = () => {
      if (!alive) return;
      if (pos >= lines.length) return summary();
      const x = lines[pos];
      if (x.sp === me) { draw('idle'); return; }
      draw('partner');
      let fired = false; const next = () => { if (fired || !alive) return; fired = true; pos++; setTimeout(step, 350); };
      say(x, next);
      setTimeout(next, 2500 + x.zh.length * 380);   // safety if no audio end event
    };
    const listen = async () => {
      const x = lines[pos];
      draw('listen');
      try {
        const rr = await K.listen(K.units(x.zh).length > 18, (txt) => { const l = $('#rpLive', box); if (l) l.textContent = txt || '…'; });
        if (!rr.text) { draw('idle', t('skNoSpeech')); return; }
        let best = null; K.candidates(rr).forEach((c) => { const s = K.score(x.zh, c); if (s && (!best || s.pct > best.pct)) best = s; });
        scores[pos] = best; draw('done');
        if (best && best.pct >= 85) setTimeout(() => { if (alive && lines[pos] === x && !K.isOn()) { pos++; step(); } }, 1400);
      } catch (e) { draw('idle', e === 'not-allowed' || e === 'service-not-allowed' ? t('skNoMic') : t('skNoSpeech')); }
    };
    const summary = () => {
      const mine = lines.map((x, k) => [x, k]).filter(([x]) => x.sp === me);
      const avg = mine.length ? Math.round(mine.reduce((a, [, k]) => a + (scores[k] ? scores[k].pct : 0), 0) / mine.length) : 0;
      box.innerHTML = '<div class="sk-top"><b>🏁 ' + t('rpDone') + ': <span class="zh">' + esc(disp(me)) + '</span></b></div>' +
        '<div class="sk-res"><div class="sk-ring" style="--p:' + avg + ';--c:' + (avg >= 85 ? 'var(--green,#58cc02)' : avg >= 60 ? '#ff9600' : '#ff4b4b') + '"><b>' + avg + '%</b></div><div class="sk-verdict">' + t('rpAvg') + '<br>' + K.verdict(avg) + '</div></div>' +
        '<div class="sk-list">' + mine.map(([x, k]) => '<div class="sk-row"><span class="sk-pill ' + pctCol(scores[k] ? scores[k].pct : 0) + '">' + (scores[k] ? scores[k].pct + '%' : '—') + '</span><span class="zh">' + esc(disp(x.zh)) + '</span></div>').join('') + '</div>' +
        '<div class="sk-acts"><button class="btn ghost sm" data-rp="again">↻ ' + t('skAgain') + '</button><button class="btn blue sm" data-rp="swap">🔄 ' + t('rpSwap') + '</button></div>';
      if (avg >= 85 && HA.confetti) HA.confetti();
      if (HA.addXP) HA.addXP(Math.max(1, Math.round(avg / 10)));
      if (opts.onDone) opts.onDone({ pct: avg, role: me, lines: mine.map(([x, k]) => ({ i: x.i, pct: scores[k] ? scores[k].pct : 0 })), secs: Math.round((Date.now() - t0) / 1000) });
    };
    const start = () => { pos = 0; scores = {}; shown = {}; seen = new Set(); step(); };
    m.addEventListener('click', (e) => {
      const r = e.target.closest('[data-role]'); if (r) { me = r.dataset.role; hide = $('#rpHide', box).checked; start(); return; }
      const b = e.target.closest('[data-rp]'); if (!b) return;
      const a = b.dataset.rp;
      if (a === 'mic') { if (K.isOn()) K.stop(); else { Z.stop(); listen(); } }
      else if (a === 'stop') K.stop();
      else if (a === 'model') { Z.stop(); say(lines[pos], () => {}); }
      else if (a === 'next') { K.stop(); pos++; step(); }
      else if (a === 'show') { shown[+b.dataset.k] = 1; draw('idle'); }
      else if (a === 'again') start();
      else if (a === 'swap') { me = spk[(spk.indexOf(me) + 1) % spk.length]; start(); }
    });
    const obs = new MutationObserver(() => { if (!document.body.contains(m)) { alive = false; K.stop(); Z.stop(); obs.disconnect(); } });
    obs.observe(document.body, { childList: true, subtree: true });
    pick();
  }

  /* ================= dictation ================= */
  function sentences(P) {
    const out = [];
    (P.text || []).forEach((x, i) => {
      const parts = String(x.zh || '').match(/[^。！？!?；;]+[。！？!?；;」』”]*/g) || [];
      const ps = parts.map((s) => s.trim()).filter(Boolean);
      ps.forEach((s, k) => { if (HA._sk.units(s).length >= 2) out.push({ zh: s, i, k, whole: ps.length === 1 }); });
    });
    return out;
  }
  const simp = (c) => Z.toSimp(c);
  // compare typed characters with the target: exact (either script) = ok, same syllable = homophone, else wrong
  function gradeHan(T, typed) {
    const H = HA._sk.units(typed);
    const cost = (a, b) => (a.c === b.c || a.alt === b.alt || a.c === simp(b.c) ? 0 : a.b && a.b === b.b ? 0.5 : 1);
    const n = T.length, m = H.length, D = [], B = [];
    for (let i = 0; i <= n; i++) { D.push(new Float64Array(m + 1)); B.push(new Int8Array(m + 1)); D[i][0] = i; B[i][0] = 1; }
    for (let j = 1; j <= m; j++) { D[0][j] = j * 0.6; B[0][j] = 2; }
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
      const s = D[i - 1][j - 1] + cost(T[i - 1], H[j - 1]), d = D[i - 1][j] + 1, ins = D[i][j - 1] + 0.6;
      if (s <= d && s <= ins) { D[i][j] = s; B[i][j] = 0; } else if (d <= ins) { D[i][j] = d; B[i][j] = 1; } else { D[i][j] = ins; B[i][j] = 2; }
    }
    const res = T.map((u) => ({ u, cls: 'bad', got: '' })); let i = n, j = m, extra = 0;
    while (i > 0 || j > 0) {
      const op = i > 0 && j > 0 ? B[i][j] : i > 0 ? 1 : 2;
      if (op === 0) { const c = cost(T[i - 1], H[j - 1]); res[i - 1] = { u: T[i - 1], cls: c === 0 ? 'ok' : c === 0.5 ? 'near' : 'bad', why: c === 0.5 ? 'homo' : '', got: H[j - 1].alt }; i--; j--; }
      else if (op === 1) i--; else { extra++; j--; }
    }
    return { res, extra };
  }
  const NUM = /([a-zü:v]+)([1-5])?/i;
  function gradePy(T, typed) {
    const toks = typed.toLowerCase().replace(/[，。！？,.!?;；:'’]/g, ' ').split(/\s+/).filter(Boolean).map((w) => {
      const m = NUM.exec(Z.stripTones(w)); const b = m ? m[1].replace(/ü|u:/g, 'v') : ''; const tn = m && m[2] ? +m[2] : Z.toneOf(w) < 5 ? Z.toneOf(w) : 0;
      return { w, b, tn };
    });
    const res = T.map((u, k) => {
      const x = toks[k]; if (!x) return { u, cls: 'bad', got: '' };
      if (x.b !== u.b) return { u, cls: 'bad', got: x.w };
      if (x.tn && u.tn !== 5 && x.tn !== u.tn) return { u, cls: 'near', why: 'tone', got: x.w };
      return { u, cls: 'ok', got: x.w };
    });
    return { res, extra: Math.max(0, toks.length - T.length) };
  }
  function grade(target, typed) {
    const T = HA._sk.units(target);
    const r = Z.hasHan(typed) ? gradeHan(T, typed) : gradePy(T, typed);
    const sum = r.res.reduce((a, x) => a + (x.cls === 'ok' ? 1 : x.cls === 'near' ? 0.5 : 0), 0);
    r.pct = Math.max(0, Math.round(100 * sum / T.length - Math.min(20, r.extra * 5)));
    return r;
  }
  HA.dictGrade = grade;

  let CUTS = null;
  const loadCuts = () => (CUTS ? Promise.resolve(CUTS) : fetch('data/audio/cuts.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})).then((j) => (CUTS = j)));
  function dictation(P, opts) {
    opts = opts || {}; const t0 = Date.now();
    const list = sentences(P); if (!list.length) return;
    const m = ui.modal('<div class="dc" id="dcBox"></div>', { cls: 'sk-modal' });
    const box = $('#dcBox', m);
    let idx = 0; const got = [];
    // recorded audio first: the whole paragraph file, or the sentence cut out of it (data/audio/cuts.json); device voice otherwise
    const play = (rate) => {
      Z.stop(); const it = list[idx];
      const file = P.audio && it.i < P.audio ? 'data/audio/' + encodeURIComponent(P.id) + '/' + it.i + '.mp3' : '';
      const cut = file && !it.whole && CUTS && CUTS[P.id] && CUTS[P.id][it.i];
      const r = rate < 1 ? 0.7 : undefined;
      if (file && it.whole) return Z.playFile(file, { rate: r, onerror: () => Z.speak(it.zh, { rate: rate < 1 ? 0.6 : 0.9 }) });
      if (cut && cut.length >= it.k) return Z.playFile(file, { rate: r, start: it.k ? Math.max(0, cut[it.k - 1] - 0.05) : 0, end: cut[it.k] ? cut[it.k] + 0.05 : 0, onerror: () => Z.speak(it.zh, { rate: rate < 1 ? 0.6 : 0.9 }) });
      Z.speak(it.zh, { rate: rate < 1 ? 0.6 : 0.9 });
    };
    const phon = (py) => (S.settings.phon === 'zhuyin' ? Z.toZhuyin(py) : py);
    const resHTML = (g) => '<div class="dc-res"><div class="dc-row"><small>' + t('dcAns') + '</small><div class="dc-units">' + g.res.map((r) => '<span class="sk-u ' + r.cls + '"><small>' + esc(phon(r.u.py)) + '</small><b class="zh">' + esc(S.settings.script === 't' ? r.u.alt : r.u.c) + '</b>' + (r.cls !== 'ok' ? '<i>' + esc(r.got ? (r.why === 'homo' ? t('dcHomo') + ': ' : r.why === 'tone' ? t('dcTone') + ': ' : '') + r.got : t('skMissed')) + '</i>' : '') + '</span>').join('') + '</div></div>' +
      '<div class="dc-score"><span class="sk-pill ' + pctCol(g.pct) + '">' + g.pct + '%</span> ' + HA._sk.verdict(g.pct) + '</div>' +
      (list[idx] && P.text[list[idx].i] && list[idx].whole ? '<div class="small muted">' + esc(trOf(P.text[list[idx].i])) + '</div>' : '') + '</div>';
    const legend = () => '<div class="sk-legend tiny"><span class="ok">● ' + t('dcOk') + '</span><span class="near">● ' + t('dcHomo') + ' / ' + t('dcTone') + '</span><span class="bad">● ' + t('dcBad') + '</span></div>';
    const draw = () => {
      const g = got[idx];
      box.innerHTML = '<div class="sk-top"><b>✍️ ' + t('dcTitle') + '</b><span class="sk-count">' + (idx + 1) + ' / ' + list.length + '</span></div>' +
        '<div class="sk-prog"><i style="width:' + (100 * (idx + (g ? 1 : 0)) / list.length) + '%"></i></div>' +
        '<p class="small muted">' + t('dcHint') + '</p>' +
        '<div class="dc-play"><button class="dc-big" data-dc="play">' + HA.icon('sound') + '<span>' + t('dcPlay') + '</span></button><button class="btn ghost sm" data-dc="slow">🐢 ' + t('dcSlow') + '</button></div>' +
        '<form id="dcForm"><input class="input zh dc-in" id="dcIn" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + t('dcPh') + '" value="' + esc(g ? g.typed : '') + '"' + (g ? ' readonly' : '') + '>' +
        (g ? '' : '<button class="btn green">' + t('dcCheck') + '</button>') + '</form>' +
        (g ? resHTML(g) + legend() : '') +
        '<div class="sk-acts">' + (idx > 0 ? '<button class="btn ghost sm" data-dc="prev">← ' + t('skPrev') + '</button>' : '') +
        (g ? '<button class="btn ghost sm" data-dc="redo">↻ ' + t('rpRetry') + '</button>' : '<button class="btn ghost sm" data-dc="skip">' + t('dcSkip') + '</button>') +
        (g ? (idx < list.length - 1 ? '<button class="btn blue sm" data-dc="next">' + t('skNext') + ' →</button>' : '<button class="btn green sm" data-dc="sum">' + t('skFinish') + '</button>') : '') + '</div>';
      $('#dcForm', box).onsubmit = (e) => { e.preventDefault(); const v = $('#dcIn', box).value.trim(); if (!v) return; const r = grade(list[idx].zh, v); r.typed = v; got[idx] = r; draw(); };
      if (!g) setTimeout(() => { const i = $('#dcIn', box); if (i) i.focus(); }, 50);
    };
    const summary = () => {
      const avg = Math.round(list.reduce((a, x, i) => a + (got[i] ? got[i].pct : 0), 0) / list.length);
      box.innerHTML = '<div class="sk-top"><b>🏁 ' + t('dcSum') + '</b></div>' +
        '<div class="sk-res"><div class="sk-ring" style="--p:' + avg + ';--c:' + (avg >= 85 ? 'var(--green,#58cc02)' : avg >= 60 ? '#ff9600' : '#ff4b4b') + '"><b>' + avg + '%</b></div><div class="sk-verdict">' + HA._sk.verdict(avg) + '</div></div>' +
        '<div class="sk-list">' + list.map((x, i) => '<button class="sk-row" data-go="' + i + '"><span class="sk-pill ' + pctCol(got[i] ? got[i].pct : 0) + '">' + (got[i] ? got[i].pct + '%' : '—') + '</span><span class="zh">' + esc(disp(x.zh)) + '</span></button>').join('') + '</div>' +
        '<div class="sk-acts"><button class="btn ghost sm" data-dc="restart">↻ ' + t('skAgain') + '</button></div>';
      if (avg >= 85 && HA.confetti) HA.confetti();
      if (HA.addXP) HA.addXP(Math.max(1, Math.round(avg / 10)));
      if (opts.onDone) opts.onDone({ pct: avg, lines: list.map((x, i) => ({ i, pct: got[i] ? got[i].pct : 0, typed: got[i] ? String(got[i].typed).slice(0, 120) : '' })), secs: Math.round((Date.now() - t0) / 1000) });
    };
    m.addEventListener('click', (e) => {
      const gg = e.target.closest('[data-go]'); if (gg) { idx = +gg.dataset.go; draw(); return; }
      const b = e.target.closest('[data-dc]'); if (!b) return;
      const a = b.dataset.dc;
      if (a === 'play') play(1); else if (a === 'slow') play(0.6);
      else if (a === 'next' || a === 'skip') { idx = Math.min(list.length - 1, idx + 1); draw(); if (a === 'next') play(1); }
      else if (a === 'prev') { idx--; draw(); }
      else if (a === 'redo') { got[idx] = null; draw(); }
      else if (a === 'sum') summary();
      else if (a === 'restart') { got.length = 0; idx = 0; draw(); }
    });
    const obs = new MutationObserver(() => { if (!document.body.contains(m)) { Z.stop(); obs.disconnect(); } });
    obs.observe(document.body, { childList: true, subtree: true });
    draw(); loadCuts().then(() => setTimeout(() => play(1), 200));
  }

  /* ---------- buttons on reading pages ---------- */
  function enhance() {
    if (!/^#\/post\//.test(location.hash)) return;
    const tb = document.querySelector('#sec-read'); const P = HA.curPost;
    if (!tb || !P || tb.dataset.sk2 || (P.lang && P.lang !== 'zh')) return;
    tb.dataset.sk2 = '1';
    const spk = new Set((P.text || []).map((x) => x.sp).filter(Boolean));
    if (spk.size >= 2) { tb.insertAdjacentHTML('beforeend', '<button class="btn sm purple" id="rpBtn">🎭 ' + t('rpBtn') + '</button>'); $('#rpBtn').onclick = () => rolePlay(P); }
    if (sentences(P).length) { tb.insertAdjacentHTML('beforeend', '<button class="btn sm orange" id="dcBtn">✍️ ' + t('dcBtn') + '</button>'); $('#dcBtn').onclick = () => dictation(P); }
  }
  new MutationObserver(() => enhance()).observe(document.getElementById('view') || document.body, { childList: true, subtree: true });
  HA.rolePlay = rolePlay; HA.dictation = dictation; HA.dictSentences = sentences;
})();
