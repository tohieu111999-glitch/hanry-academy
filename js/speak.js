/* Hanry Academy — pronunciation check: read aloud, the browser's speech recognizer
   transcribes it, and each syllable is compared with the target (green = right,
   orange = close: right sound wrong tone / easily-confused sound, red = wrong or missing). */
(function () {
  'use strict';
  const HA = window.HA, Z = HA.zh, ui = HA.ui, esc = ui.esc;
  const S = HA.state;
  Object.assign(HA.t.raw, {
    skTitle: ['Luyện đọc & chấm phát âm', 'Read aloud & get scored', '朗读评分', '朗讀評分', '音読チェック'],
    skTap: ['Bấm micro rồi đọc to', 'Tap the mic and read aloud', '点麦克风后大声朗读', '點麥克風後大聲朗讀', 'マイクを押して音読'],
    skListening: ['Đang nghe… đọc xong máy tự chấm', 'Listening… it scores when you stop', '正在听…读完自动评分', '正在聽…讀完自動評分', '聞いています…'],
    skStop: ['Dừng & chấm', 'Stop & score', '停止并评分', '停止並評分', '停止して採点'],
    skHeard: ['Máy nghe được', 'Heard', '识别结果', '辨識結果', '認識結果'],
    skModel: ['Nghe mẫu', 'Listen', '听示范', '聽示範', 'お手本'],
    skAgain: ['Đọc lại', 'Try again', '再读一次', '再讀一次', 'もう一度'],
    skNext: ['Câu tiếp', 'Next', '下一句', '下一句', '次へ'],
    skPrev: ['Câu trước', 'Previous', '上一句', '上一句', '前へ'],
    skFinish: ['Xem kết quả', 'See results', '查看结果', '查看結果', '結果'],
    skOk: ['Đúng', 'Correct', '正确', '正確', '正しい'],
    skNear: ['Gần đúng (sai thanh / âm gần giống)', 'Close (tone or similar sound)', '接近（声调或近似音）', '接近（聲調或近似音）', '惜しい'],
    skBad: ['Sai / bỏ sót', 'Wrong / missed', '错误／漏读', '錯誤／漏讀', '誤り'],
    sk100: ['Hoàn hảo! Chuẩn 100%', 'Perfect!', '完美！', '完美！', '完璧！'],
    skGood: ['Rất tốt — gần như chuẩn', 'Very good', '很好', '很好', 'とても良い'],
    skFair: ['Khá — xem lại chỗ màu cam, đỏ', 'Fair — check the orange and red parts', '还可以——注意橙色、红色部分', '還可以——注意橘色、紅色部分', 'まあまあ'],
    skLow: ['Cần luyện thêm — nghe mẫu rồi đọc lại', 'Keep practising — listen and try again', '多练习——听示范再读', '多練習——聽示範再讀', '練習しましょう'],
    skNoSpeech: ['Chưa nghe thấy gì — đọc to và gần micro hơn', 'Nothing heard — speak louder, closer to the mic', '没听到声音——请大声一点', '沒聽到聲音——請大聲一點', '聞き取れませんでした'],
    skNoMic: ['Chưa được dùng micro — hãy cho phép trình duyệt dùng micro', 'Microphone blocked — allow mic access', '无法使用麦克风——请允许', '無法使用麥克風——請允許', 'マイクを許可してください'],
    skUnsupported: ['Trình duyệt này chưa hỗ trợ nhận giọng nói. Hãy mở bằng Chrome (Android, máy tính) hoặc Safari (iPhone).', 'This browser has no speech recognition. Use Chrome or Safari.', '此浏览器不支持语音识别，请用 Chrome 或 Safari。', '此瀏覽器不支援語音辨識，請用 Chrome 或 Safari。', 'このブラウザは音声認識に未対応です。'],
    skNote: ['Máy chấm dựa trên nhận giọng nói của trình duyệt, kết quả mang tính tham khảo.', 'Scored with the browser\'s speech recognition — a guide, not a verdict.', '依浏览器语音识别评分，仅供参考。', '依瀏覽器語音辨識評分，僅供參考。', '参考値です。'],
    skHeardAs: ['nghe thành', 'heard as', '听成', '聽成', '認識'],
    skMissed: ['bỏ sót', 'missed', '漏读', '漏讀', '抜け'],
    skExtra: ['đọc thừa', 'extra', '多读', '多讀', '余分'],
    skWhole: ['Luyện đọc cả bài', 'Read the whole text', '整篇朗读', '整篇朗讀', '全文音読'],
    skSummary: ['Kết quả luyện đọc', 'Reading results', '朗读结果', '朗讀結果', '音読結果'],
    skAvg: ['Điểm trung bình', 'Average', '平均', '平均', '平均'],
    skLine: ['Câu', 'Line', '句', '句', '文'],
  });
  const t = (k) => HA.t(k);
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  HA.speakSupported = !!Rec;

  /* ---------- syllables ---------- */
  const base = (py) => Z.stripTones(String(py || '').toLowerCase()).replace(/[^a-zv]/g, '');
  function split(b) { // pinyin without tone -> [initial, final] (y/w spelled out)
    let s = b, ini = '';
    const m = /^(zh|ch|sh|[bpmfdtnlgkhjqxrzcs])/.exec(s);
    if (m) { ini = m[1]; s = s.slice(ini.length); }
    else if (s[0] === 'y') { s = s.slice(1); s = s[0] === 'u' ? 'v' + s.slice(1) : s[0] === 'i' ? s : 'i' + s; }
    else if (s[0] === 'w') { s = s.slice(1); if (s[0] !== 'u') s = 'u' + s; }
    if (ini && 'jqx'.includes(ini) && s[0] === 'u') s = 'v' + s.slice(1);
    return [ini, s.replace(/^iu$/, 'iou').replace(/^ui$/, 'uei').replace(/^un$/, 'uen')];
  }
  const NEAR_I = [['zh', 'z'], ['ch', 'c'], ['sh', 's'], ['n', 'l'], ['f', 'h'], ['r', 'l'], ['b', 'p'], ['d', 't'], ['g', 'k'], ['j', 'q'], ['z', 'c'], ['zh', 'ch'], ['j', 'zh'], ['q', 'ch'], ['x', 'sh'], ['h', 'k'], ['', 'r']];
  const NEAR_F = [['in', 'ing'], ['en', 'eng'], ['an', 'ang'], ['ian', 'iang'], ['uan', 'uang'], ['u', 'v'], ['uen', 'ong'], ['eng', 'ong'], ['o', 'uo'], ['e', 'o'], ['ie', 've'], ['ian', 'van'], ['in', 'vn'], ['i', 'v'], ['ei', 'ai'], ['ou', 'uo'], ['iou', 'ou'], ['uei', 'ei']];
  const near = (list, a, b) => list.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  function units(text) { // Chinese text -> [{c, alt, py, b, tn}]
    const out = [];
    Z.analyze(text).forEach((tk) => {
      if (!tk.han) return;
      const s = [...tk.simp], tr = [...tk.trad];
      s.forEach((c, k) => { const py = tk.py[k] || ''; out.push({ c, alt: tr[k] || c, py, b: base(py), tn: Z.toneOf(py) }); });
    });
    return out;
  }
  // similarity 0..1 and class
  function sim(a, b) {
    if (a.c === b.c || a.c === b.alt || a.alt === b.c) return [1, 'ok'];
    if (!a.b || !b.b) return [0, 'bad'];
    if (a.b === b.b) {
      if (a.tn === b.tn || a.tn === 5 || b.tn === 5) return [1, 'ok'];
      return [0.6, 'near', 'tone'];
    }
    const [ai, af] = split(a.b), [bi, bf] = split(b.b);
    const sameTone = a.tn === b.tn;
    if (af === bf && near(NEAR_I, ai, bi)) return [sameTone ? 0.55 : 0.4, 'near', 'sound'];
    if (ai === bi && near(NEAR_F, af, bf)) return [sameTone ? 0.55 : 0.4, 'near', 'sound'];
    if (ai === bi || af === bf) return [0.15, 'bad'];
    return [0, 'bad'];
  }
  // align target and heard syllables (edit distance with soft substitutions)
  function align(T, H) {
    const n = T.length, m = H.length, INS = 0.6;
    const D = Array.from({ length: n + 1 }, () => new Float64Array(m + 1));
    const B = Array.from({ length: n + 1 }, () => new Int8Array(m + 1));
    for (let i = 1; i <= n; i++) { D[i][0] = i; B[i][0] = 1; }
    for (let j = 1; j <= m; j++) { D[0][j] = j * INS; B[0][j] = 2; }
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
      const sub = D[i - 1][j - 1] + (1 - sim(T[i - 1], H[j - 1])[0]);
      const del = D[i - 1][j] + 1, ins = D[i][j - 1] + INS;
      if (sub <= del && sub <= ins) { D[i][j] = sub; B[i][j] = 0; } else if (del <= ins) { D[i][j] = del; B[i][j] = 1; } else { D[i][j] = ins; B[i][j] = 2; }
    }
    const res = T.map((u) => ({ u, cls: 'bad', s: 0, heard: null, why: 'miss' }));
    let extra = 0, i = n, j = m;
    while (i > 0 || j > 0) {
      const op = i > 0 && j > 0 ? B[i][j] : i > 0 ? 1 : 2;
      if (op === 0) { const [s, cls, why] = sim(T[i - 1], H[j - 1]); res[i - 1] = { u: T[i - 1], s, cls, heard: H[j - 1], why: why || (cls === 'bad' ? 'wrong' : '') }; i--; j--; }
      else if (op === 1) i--;
      else { extra++; j--; }
    }
    return { res, extra };
  }
  function score(target, heardText) {
    const T = typeof target === 'string' ? units(target) : target;
    const H = units(heardText);
    if (!T.length) return null;
    const { res, extra } = align(T, H);
    const sum = res.reduce((a, r) => a + r.s, 0);
    const pct = Math.max(0, Math.round((100 * sum) / T.length - Math.min(20, extra * 4)));
    return { res, extra, pct, heard: heardText };
  }
  HA.pronScore = score;
  // one syllable (sound chart): target "bo1"
  function scoreSyl(syl, heardTexts) {
    const m = /^(.+?)(\d)?$/.exec(syl); const tb = m[1].replace('ü', 'v'), tn = +(m[2] || 5);
    const T = { c: '', alt: '', py: Z.numToMark(m[1] + (m[2] || '')), b: tb, tn };
    let best = { s: -1 };
    heardTexts.forEach((txt) => units(txt).forEach((h) => { const [s, cls, why] = sim(T, h); if (s > best.s) best = { s, cls, why, heard: h, txt }; }));
    if (best.s < 0) return null;
    return { res: [{ u: T, s: best.s, cls: best.cls, heard: best.heard, why: best.why || (best.cls === 'bad' ? 'wrong' : '') }], extra: 0, pct: Math.round(best.s * 100), heard: best.txt };
  }

  /* ---------- recognition ---------- */
  let active = null;
  function listen(long, onInterim) {
    return new Promise((resolve, reject) => {
      const r = new Rec();
      r.lang = S.settings.script === 't' ? 'zh-TW' : 'zh-CN';
      r.interimResults = true; r.maxAlternatives = 5; r.continuous = !!long;
      let finals = [], alts = [], err = null;
      r.onresult = (e) => {
        let interim = '';
        finals = []; alts = [];
        for (let i = 0; i < e.results.length; i++) {
          const res = e.results[i];
          if (res.isFinal) { finals.push(res[0].transcript); alts.push([...res].map((a) => a.transcript)); } else interim += res[0].transcript;
        }
        onInterim && onInterim(finals.join('') + interim);
      };
      r.onerror = (e) => { err = e.error; };
      r.onend = () => { active = null; if (err && err !== 'no-speech' && err !== 'aborted') reject(err); else resolve({ text: finals.join(''), alts }); };
      active = r;
      try { r.start(); } catch (e) { active = null; reject('start'); }
    });
  }
  const stopListen = () => { if (active) try { active.stop(); } catch (e) {} };
  // all combinations of alternatives (bounded) so a homophone pick by the recognizer is not held against the learner
  function candidates(rr) {
    let list = [''];
    rr.alts.forEach((a) => { const next = []; list.forEach((p) => a.slice(0, 5).forEach((x) => next.length < 40 && next.push(p + x))); list = next; });
    return list.filter(Boolean).length ? list.filter(Boolean) : [rr.text];
  }

  /* ---------- UI ---------- */
  const scriptOf = (u) => (S.settings.script === 't' ? u.alt : u.c);
  const phon = (py) => (S.settings.phon === 'zhuyin' ? Z.toZhuyin(py) : py);
  function verdict(p) { return p >= 100 ? t('sk100') : p >= 85 ? t('skGood') : p >= 60 ? t('skFair') : t('skLow'); }
  function resultHTML(sc, syl) {
    if (!sc) return '';
    const items = sc.res.map((r) => {
      const tip = r.cls === 'ok' ? '' : r.heard ? t('skHeardAs') + ': ' + (r.heard.c ? scriptOf(r.heard) + ' ' : '') + phon(r.heard.py) : t('skMissed');
      return '<span class="sk-u ' + r.cls + (syl ? ' syl' : '') + '">' + (syl ? '' : '<small>' + esc(phon(r.u.py)) + '</small>') + '<b class="' + (syl ? '' : 'zh') + '">' + esc(syl ? sc.label || phon(r.u.py) : scriptOf(r.u)) + '</b>' + (tip ? '<i>' + esc(tip) + '</i>' : '') + '</span>';
    }).join('');
    const col = sc.pct >= 85 ? 'var(--green,#58cc02)' : sc.pct >= 60 ? '#ff9600' : '#ff4b4b';
    return '<div class="sk-res"><div class="sk-ring" style="--p:' + sc.pct + ';--c:' + col + '"><b>' + sc.pct + '%</b></div><div class="sk-verdict">' + verdict(sc.pct) + (sc.extra ? '<div class="tiny muted">+' + sc.extra + ' ' + t('skExtra') + '</div>' : '') + '</div></div>' +
      '<div class="sk-units">' + items + '</div>' +
      '<div class="sk-heard small muted">' + t('skHeard') + ': <span class="zh">' + esc(sc.heard || '—') + '</span></div>';
  }
  const legend = () => '<div class="sk-legend tiny"><span class="ok">● ' + t('skOk') + '</span><span class="near">● ' + t('skNear') + '</span><span class="bad">● ' + t('skBad') + '</span></div>';

  // items: [{text}] or [{syl, label}] ; opts.title
  HA.speakCheck = function (items, opts) {
    opts = opts || {};
    if (typeof items === 'string') items = [{ text: items }];
    items = items.filter((x) => x.syl || units(x.text).length);
    if (!items.length) return;
    if (!Rec) { ui.modal('<h3>🎤 ' + t('skTitle') + '</h3><p>' + t('skUnsupported') + '</p>', { cls: 'small' }); return; }
    let idx = 0; const scores = [];
    const m = ui.modal('<div class="sk" id="skBox"></div>', { cls: 'sk-modal' });
    const box = m.querySelector('#skBox');
    function targetHTML(it) {
      if (it.syl) return '<div class="sk-target syl"><b>' + esc(it.label || phon(Z.numToMark(it.syl))) + '</b></div>';
      return '<div class="sk-target zh">' + Z.render(it.text, { tip: false }) + '</div>';
    }
    function draw(state, extra) {
      const it = items[idx], sc = scores[idx];
      box.innerHTML = '<div class="sk-top"><b>🎤 ' + esc(opts.title || t('skTitle')) + '</b>' + (items.length > 1 ? '<span class="sk-count">' + (idx + 1) + ' / ' + items.length + '</span>' : '') + '</div>' +
        (items.length > 1 ? '<div class="sk-prog"><i style="width:' + (100 * (idx + (sc ? 1 : 0)) / items.length) + '%"></i></div>' : '') +
        (sc && state !== 'listen' ? resultHTML(sc, !!it.syl) : targetHTML(it)) +
        (state === 'listen' ? '<div class="sk-live zh" id="skLive">…</div>' : '') +
        (extra ? '<p class="sk-msg">' + extra + '</p>' : '') +
        '<div class="sk-mic-wrap"><button class="sk-mic ' + (state === 'listen' ? 'on' : '') + '" data-skb="mic" aria-label="mic">' + HA.icon('mic') + '</button><div class="small">' + (state === 'listen' ? t('skListening') : sc ? '' : t('skTap')) + '</div></div>' +
        '<div class="sk-acts">' +
          (items.length > 1 && idx > 0 ? '<button class="btn ghost sm" data-skb="prev">← ' + t('skPrev') + '</button>' : '') +
          '<button class="btn ghost sm" data-skb="model">' + HA.icon('sound') + ' ' + t('skModel') + '</button>' +
          (state === 'listen' ? '<button class="btn orange sm" data-skb="stop">■ ' + t('skStop') + '</button>' : sc ? '<button class="btn ghost sm" data-skb="mic">↻ ' + t('skAgain') + '</button>' : '') +
          (items.length > 1 && sc ? (idx < items.length - 1 ? '<button class="btn blue sm" data-skb="next">' + t('skNext') + ' →</button>' : '<button class="btn green sm" data-skb="sum">' + t('skFinish') + '</button>') : '') +
        '</div>' + (sc ? legend() : '') + '<p class="tiny muted sk-note">' + t('skNote') + '</p>';
    }
    function summary() {
      const done = scores.filter(Boolean); const avg = done.length ? Math.round(done.reduce((a, s) => a + s.pct, 0) / items.length) : 0;
      box.innerHTML = '<div class="sk-top"><b>🏁 ' + t('skSummary') + '</b></div>' +
        '<div class="sk-res"><div class="sk-ring" style="--p:' + avg + ';--c:' + (avg >= 85 ? 'var(--green,#58cc02)' : avg >= 60 ? '#ff9600' : '#ff4b4b') + '"><b>' + avg + '%</b></div><div class="sk-verdict">' + t('skAvg') + '<br>' + verdict(avg) + '</div></div>' +
        '<div class="sk-list">' + items.map((it, i) => { const s = scores[i]; const p = s ? s.pct : 0; return '<button class="sk-row" data-go="' + i + '"><span class="sk-pill ' + (p >= 85 ? 'ok' : p >= 60 ? 'near' : 'bad') + '">' + (s ? p + '%' : '—') + '</span><span class="zh">' + esc(it.text ? Z.disp(it.text) : it.label) + '</span></button>'; }).join('') + '</div>' +
        '<div class="sk-acts"><button class="btn ghost sm" data-go="0">↻ ' + t('skAgain') + '</button></div>';
      if (avg >= 85 && HA.confetti) HA.confetti();
      if (HA.addXP) HA.addXP(Math.max(1, Math.round(avg / 10)));
      if (opts.onFinish) opts.onFinish(avg, items.map((it, i) => (scores[i] ? scores[i].pct : 0)));
    }
    async function go() {
      const it = items[idx];
      draw('listen');
      const long = it.text && units(it.text).length > 18;
      try {
        const rr = await listen(long, (txt) => { const l = box.querySelector('#skLive'); if (l) l.textContent = txt || '…'; });
        if (!rr.text) { draw('idle', t('skNoSpeech')); return; }
        const cands = candidates(rr);
        let best = null;
        if (it.syl) { best = scoreSyl(it.syl, rr.alts.flat().concat(rr.text)); if (best) best.label = it.label; }
        else cands.forEach((c) => { const s = score(it.text, c); if (s && (!best || s.pct > best.pct)) best = s; });
        scores[idx] = best;
        if (opts.onScore) opts.onScore(best, it);
        draw('done');
        if (best && best.pct >= 100 && items.length === 1 && HA.confetti) HA.confetti();
      } catch (e) {
        draw('idle', e === 'not-allowed' || e === 'service-not-allowed' ? t('skNoMic') : t('skNoSpeech'));
      }
    }
    m.addEventListener('click', (e) => {
      const go2 = e.target.closest('[data-go]'); if (go2) { idx = +go2.dataset.go; if (go2.closest('.sk-acts')) scores.length = 0; draw('idle'); return; }
      const b = e.target.closest('[data-skb]'); if (!b) return;
      const a = b.dataset.skb, it = items[idx];
      if (a === 'mic') { if (active) stopListen(); else { Z.stop && Z.stop(); go(); } }
      else if (a === 'stop') stopListen();
      else if (a === 'model') { if (it.play) it.play(); else Z.speak(it.text, { rate: 0.85 }); }
      else if (a === 'next') { idx++; draw('idle'); }
      else if (a === 'prev') { idx--; draw('idle'); }
      else if (a === 'sum') summary();
    });
    const obs = new MutationObserver(() => { if (!document.body.contains(m)) { stopListen(); obs.disconnect(); } });
    obs.observe(document.body, { childList: true, subtree: true });
    draw('idle');
  };

  HA._sk = { units, score, listen, candidates, stop: () => stopListen(), isOn: () => !!active, resultHTML: (sc) => resultHTML(sc, false), legend, verdict };

  /* ---------- entry points ---------- */
  // mic buttons anywhere: data-mic="text"
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mic]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    HA.ui.hideTip && HA.ui.hideTip();
    HA.speakCheck(b.dataset.mic);
  }, true);
  // reading pages: a mic next to each line's speaker, plus "read the whole text"
  function enhancePost() {
    if (!/^#\/post\//.test(location.hash)) return;
    const rd = document.querySelector('.reading'); if (!rd || rd.dataset.sk) return;
    const P = HA.curPost; if (!P || !P.text) return;
    const lines = P.text.map((x, i) => ({ i, text: x.zh || '' })).filter((x) => units(x.text).length);
    if (!lines.length) return;
    rd.dataset.sk = '1';
    lines.forEach((l) => { const sp = rd.querySelector('[data-speakline="' + l.i + '"]'); if (sp) sp.insertAdjacentHTML('afterend', '<button class="icon-btn sk-line" data-mic="' + esc(l.text) + '" aria-label="mic">🎤</button>'); });
    const tb = document.querySelector('#sec-read');
    if (tb) { tb.insertAdjacentHTML('beforeend', '<button class="btn sm green" id="skWhole">🎤 ' + t('skWhole') + '</button>'); tb.querySelector('#skWhole').onclick = () => HA.speakCheck(lines.map((l) => ({ text: l.text })), { title: t('skWhole') }); }
  }
  new MutationObserver(() => enhancePost()).observe(document.getElementById('view') || document.body, { childList: true, subtree: true });
})();
