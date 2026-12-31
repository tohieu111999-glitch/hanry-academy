/* Interactive review lessons (Ôn tập cuối kỳ, kind 'lesson'): sections with explanations, tappable
   Chinese terms, formulas, worked examples, self-checked exercises and a scored multiple-choice test.
   Lesson JSON: {type:'hanry-lesson', title, subtitle, intro, sections:[{id, tag, zh, vi, blocks:[…]}]}
   Blocks: h, p, list, terms{rows:[[zh,py,vi]]}, formula{f,note}, note{kind,title,text}, table{head,rows},
           steps{title,items}, flow{items}, bars{items:[[label,pct]]}, ctrl{ucl,cl,lcl,pts},
           ex{items:[{id,q,a,ans?,unit?}]}, mcq{items:[{q,opts,a,why}]} */
(function () {
  const { esc, $ } = HA.ui;
  const t = HA.t;
  const S = HA.state;
  const view = () => $('#view');

  Object.assign(HA.t.raw, {
    lsDone: ['Đã học xong phần này', 'Mark section as done', '本节已学完', '本節已學完', 'この章を完了'],
    lsDoneOk: ['Đã học xong', 'Done', '已完成', '已完成', '完了'],
    lsNext: ['Phần tiếp theo', 'Next section', '下一节', '下一節', '次へ'],
    lsProgress: ['Tiến độ', 'Progress', '进度', '進度', '進捗'],
    lsStart: ['Bắt đầu học', 'Start', '开始学习', '開始學習', '始める'],
    lsContinue: ['Học tiếp', 'Continue', '继续', '繼續', '続ける'],
    lsTerms: ['Thuật ngữ', 'Terms', '术语', '術語', '用語'],
    lsHideVi: ['Che nghĩa để tự kiểm tra', 'Hide meanings to self-test', '遮住释义自测', '遮住釋義自測', '意味を隠す'],
    lsShowVi: ['Hiện nghĩa', 'Show meanings', '显示释义', '顯示釋義', '意味を表示'],
    lsAllNb: ['Thêm tất cả thuật ngữ vào sổ tay', 'Add all terms to notebook', '全部加入生词本', '全部加入生詞本', '全部を単語帳へ'],
    lsAddedN: ['Đã thêm {n} thuật ngữ vào sổ tay', 'Added {n} terms', '已加入 {n} 个术语', '已加入 {n} 個術語', '{n} 語を追加'],
    lsPractice: ['Bài luyện', 'Practice', '练习', '練習', '練習'],
    lsAnswer: ['Đáp án của bạn', 'Your answer', '你的答案', '你的答案', 'あなたの答え'],
    lsCheck: ['Kiểm tra', 'Check', '检查', '檢查', '確認'],
    lsSolution: ['Xem lời giải', 'Show solution', '查看解答', '查看解答', '解答を見る'],
    lsRight: ['Chính xác!', 'Correct!', '正确！', '正確！', '正解！'],
    lsWrong: ['Chưa đúng, thử lại hoặc xem lời giải.', 'Not quite — try again or see the solution.', '不对，再试一次或看解答。', '不對，再試一次或看解答。', '違います。もう一度。'],
    lsSubmit: ['Nộp bài', 'Submit', '交卷', '交卷', '提出'],
    lsRetry: ['Làm lại', 'Try again', '重做', '重做', 'やり直す'],
    lsScore: ['Bạn đúng {a}/{b} câu', 'You got {a}/{b}', '答对 {a}/{b} 题', '答對 {a}/{b} 題', '{a}/{b} 問正解'],
    lsAnswerAll: ['Còn câu chưa chọn đáp án.', 'Some questions are unanswered.', '还有题目未作答。', '還有題目未作答。', '未回答の問題があります。'],
    lsExample: ['Đề', 'Problem', '题目', '題目', '問題'],
    lsCum: ['tích luỹ', 'cumulative', '累计', '累計', '累計'],
  });

  const zh = (x, noTip) => (HA.zh.hasHan(x || '') ? HA.R(String(x), { ruby: false, script: 't', tip: !noTip }) : esc(x || ''));
  const st = (id) => { S.data.lessons = S.data.lessons || {}; return (S.data.lessons[id] = S.data.lessons[id] || { sec: 0, done: {}, ex: {}, mcq: null }); };
  HA.lessonProgress = (id) => {
    const p = (S.data.lessons || {})[id];
    const n = p ? Object.keys(p.done).length : 0;
    return n ? t('lsContinue') + ' · ' + n + ' ✓' : t('lsStart');
  };

  /* number typed by a student: "1.920", "37,5", "92.2%", "400 kg" */
  function num(v) {
    v = String(v || '').replace(/[^\d.,\-]/g, '');
    if (!v) return NaN;
    if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(v)) v = v.replace(/\./g, '').replace(',', '.');
    else if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(v)) v = v.replace(/,/g, '');
    else v = v.replace(',', '.');
    return parseFloat(v);
  }
  const close = (x, a) => Math.abs(x - a) <= Math.max(0.051, Math.abs(a) * 0.004);

  function block(b, sec, bi) {
    switch (b.t) {
      case 'h': return '<h3 class="ls-h">' + zh(b.text) + '</h3>';
      case 'p': return '<p class="ls-p">' + zh(b.text) + '</p>';
      case 'list': return '<ol class="ls-list">' + b.items.map((x) => '<li>' + zh(x) + '</li>').join('') + '</ol>';
      case 'formula': return '<div class="ls-f"><div class="ls-f-eq">' + zh(b.f) + '</div>' + (b.note ? '<div class="ls-f-n">' + zh(b.note) + '</div>' : '') + '</div>';
      case 'note': return '<div class="ls-note ' + (b.kind === 'warn' ? 'warn' : 'tip') + '"><b>' + HA.icon(b.kind === 'warn' ? 'alert' : 'bulb') + ' ' + zh(b.title) + '</b><div>' + zh(b.text) + '</div></div>';
      case 'table': return '<div class="ls-tw"><table class="ls-t"><thead><tr>' + b.head.map((h) => '<th>' + zh(h) + '</th>').join('') + '</tr></thead><tbody>' + b.rows.map((r) => '<tr>' + r.map((c) => '<td>' + zh(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
      case 'steps': return '<div class="ls-steps"><b class="ls-steps-t">' + HA.icon('pen') + ' ' + zh(b.title) + '</b><ol>' + b.items.map((x, i) => '<li' + (i === 0 ? ' class="q"' : '') + '>' + zh(x) + '</li>').join('') + '</ol></div>';
      case 'flow': return '<div class="ls-flow">' + b.items.map((x) => '<span>' + zh(x) + '</span>').join('<i>' + HA.icon('back') + '</i>') + '</div>';
      case 'bars': {
        let cum = 0;
        return '<div class="ls-bars">' + b.items.map(([l, v]) => { cum += v; return '<div class="ls-bar"><span class="l">' + zh(l) + '</span><span class="b"><i style="--w:' + v + '%"></i></span><span class="v">' + v + '%</span><span class="c">' + cum + '%</span></div>'; }).join('') + '<div class="ls-bar head"><span></span><span></span><span></span><span class="c">' + t('lsCum') + '</span></div></div>';
      }
      case 'ctrl': {
        const W = 520, H = 200, pad = 36, lo = b.lcl - (b.ucl - b.lcl) * 0.25, hi = b.ucl + (b.ucl - b.lcl) * 0.25;
        const y = (v) => H - 14 - ((v - lo) / (hi - lo)) * (H - 28);
        const x = (i) => pad + 10 + (i * (W - pad - 30)) / (b.pts.length - 1);
        const line = (v, c, lab) => '<line x1="' + pad + '" x2="' + (W - 10) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="' + c + '" stroke-dasharray="' + (lab === 'CL' ? '0' : '5 4') + '"/><text x="2" y="' + (y(v) + 4) + '" font-size="11" fill="' + c + '">' + lab + ' ' + v + '</text>';
        return '<div class="ls-ctrl"><svg viewBox="0 0 ' + W + ' ' + H + '">' + line(b.ucl, '#d6336c', 'UCL') + line(b.cl, '#123B79', 'CL') + line(b.lcl, '#d6336c', 'LCL') +
          '<polyline fill="none" stroke="#39B8EC" stroke-width="2.5" points="' + b.pts.map((v, i) => x(i) + ',' + y(v)).join(' ') + '"/>' +
          b.pts.map((v, i) => { const bad = v > b.ucl || v < b.lcl; return '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="' + (bad ? 6 : 4.5) + '" fill="' + (bad ? '#d6336c' : '#123B79') + '"/>' + (bad ? '<text x="' + (x(i) + 8) + '" y="' + (y(v) - 6) + '" font-size="12" fill="#d6336c">' + v + '</text>' : ''); }).join('') + '</svg></div>';
      }
      case 'terms': return '<div class="ls-terms-wrap"><div class="row between wrap gap"><b class="ls-sub">' + HA.icon('cards') + ' ' + t('lsTerms') + '</b><button class="btn sm ghost" data-hidevi>' + HA.icon('eye') + ' ' + t('lsHideVi') + '</button></div><div class="ls-terms">' +
        b.rows.map(([w, p, vi]) => '<div class="ls-term" data-reveal><div class="ls-term-top"><span class="zh ls-tw-w">' + zh(w) + '</span><span class="ls-term-act"><button class="icon-btn sm" data-say="' + esc(w) + '">' + HA.icon('sound') + '</button><button class="icon-btn sm" data-nb=\'' + esc(JSON.stringify([w, p, vi])) + '\'>' + HA.icon(HA.nb.has(w) ? 'check' : 'star') + '</button></span></div><div class="py">' + esc(p) + '</div><div class="ls-vi">' + esc(vi) + '</div></div>').join('') + '</div></div>';
      case 'ex': return '<div class="ls-ex"><b class="ls-sub">' + HA.icon('target') + ' ' + t('lsPractice') + '</b>' + b.items.map((q) => {
        const done = st(sec.__lid).ex[q.id];
        return '<div class="ls-q' + (done ? ' ok' : '') + '" data-q="' + esc(q.id) + '"><div class="ls-q-t"><span class="ls-q-n">' + esc(q.id) + '</span>' + zh(q.q) + '</div>' +
          (q.ans != null ? '<div class="row gap ls-q-in"><input class="input" inputmode="decimal" placeholder="' + t('lsAnswer') + (q.unit ? ' (' + esc(q.unit) + ')' : '') + '"' + (done ? ' value="' + esc(done) + '"' : '') + '><button class="btn sm blue" data-chk="' + bi + '|' + esc(q.id) + '">' + t('lsCheck') + '</button></div><div class="ls-q-r">' + (done ? '✓ ' + t('lsRight') : '') + '</div>' : '') +
          '<details class="ls-sol"><summary>' + t('lsSolution') + '</summary><div>' + zh(q.a) + '</div></details></div>';
      }).join('') + '</div>';
      case 'mcq': {
        const res = st(sec.__lid).mcq;
        return '<div class="ls-mcq" data-mcq="' + bi + '">' + b.items.map((q, i) => '<div class="ls-mq" data-i="' + i + '"><div class="ls-q-t"><span class="ls-q-n">' + (i + 1) + '</span>' + zh(q.q) + '</div><div class="ls-opts">' +
          q.opts.map((o, j) => '<button class="ls-opt" data-o="' + j + '"><b>' + 'ABCD'[j] + '</b> ' + zh(o, true) + '</button>').join('') + '</div><div class="ls-why" hidden>' + zh(q.why) + '</div></div>').join('') +
          '<div class="ls-mcq-foot"><button class="btn blue" data-submit>' + t('lsSubmit') + '</button><span class="ls-score">' + (res ? '🏆 ' + t('lsScore').replace('{a}', res.a).replace('{b}', res.b) : '') + '</span></div></div>';
      }
      default: return '';
    }
  }

  HA.renderLesson = function (id, d, L) {
    const P = st(id);
    const secs = L.sections;
    secs.forEach((s) => (s.__lid = id));
    let cur = Math.min(P.sec || 0, secs.length - 1);
    const allTerms = [].concat(...secs.map((s) => s.blocks.filter((b) => b.t === 'terms').map((b) => b.rows)).flat());
    const draw = () => {
      const s = secs[cur];
      const n = Object.keys(P.done).length;
      view().innerHTML = '<a class="back" href="#/finals">← ' + t('navFinals') + '</a>' +
        '<div class="card ls-head"><div class="ls-head-t"><h1>' + esc(L.title) + '</h1>' + (L.subtitle ? '<p class="zh muted">' + zh(L.subtitle) + '</p>' : '') + '</div>' +
        '<div class="ls-prog"><span>' + t('lsProgress') + ' ' + n + '/' + secs.length + '</span><div class="fn-prog"><i style="width:' + Math.round((n / secs.length) * 100) + '%"></i></div></div>' +
        (cur === 0 && L.intro ? '<p class="ls-intro">' + zh(L.intro) + '</p>' : '') +
        '<button class="btn sm ghost" id="lsAllNb">' + HA.icon('star') + ' ' + t('lsAllNb') + ' (' + allTerms.length + ')</button></div>' +
        '<div class="ls-tabs" id="lsTabs">' + secs.map((x, i) => '<button class="ls-tab' + (i === cur ? ' on' : '') + (P.done[x.id] ? ' done' : '') + '" data-sec="' + i + '"><b>' + (P.done[x.id] ? '✓ ' : '') + esc(x.tag) + '</b><small>' + esc(x.vi.split(' – ')[0]) + '</small></button>').join('') + '</div>' +
        '<article class="card ls-sec st"><div class="ls-sec-head"><span class="badge">' + esc(s.tag) + '</span><h2 class="zh">' + zh(s.zh) + '</h2><p class="muted">' + zh(s.vi) + '</p></div>' +
        s.blocks.map((b, bi) => block(b, s, bi)).join('') +
        '<div class="ls-foot"><button class="btn ' + (P.done[s.id] ? 'ghost' : 'green') + '" id="lsDone">' + HA.icon('check') + ' ' + t(P.done[s.id] ? 'lsDoneOk' : 'lsDone') + '</button>' +
        (secs[cur + 1] ? '<button class="btn blue" id="lsNext">' + t('lsNext') + ': ' + esc(secs[cur + 1].tag) + ' →</button>' : '') + '</div></article>';
      const tab = view().querySelector('.ls-tab.on'); if (tab) tab.scrollIntoView({ inline: 'center', block: 'nearest' });
    };
    const go = (i) => { cur = i; P.sec = i; HA.saveData(); draw(); const tb = $('#lsTabs'); if (tb) window.scrollTo({ top: tb.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' }); };
    draw();
    view().onclick = (e) => {
      const el = (s) => e.target.closest(s);
      let x;
      if ((x = el('[data-sec]'))) return go(+x.dataset.sec);
      if (el('#lsNext')) { P.done[secs[cur].id] = Date.now(); return go(cur + 1); }
      if (el('#lsDone')) { if (P.done[secs[cur].id]) delete P.done[secs[cur].id]; else { P.done[secs[cur].id] = Date.now(); if (Object.keys(P.done).length === secs.length && HA.confetti) HA.confetti(); } HA.saveData(); return draw(); }
      if (el('#lsAllNb')) { let k = 0; allTerms.forEach(([w, p, vi]) => { if (!HA.nb.has(w)) { HA.nb.add({ w, p, vi, lang: 'zh' }); k++; } }); HA.ui.toast(t('lsAddedN').replace('{n}', k), 'good'); return draw(); }
      if ((x = el('[data-say]'))) return HA.zh.speak(x.dataset.say);
      if ((x = el('[data-nb]'))) { const [w, p, vi] = JSON.parse(x.dataset.nb); const on = HA.nb.toggle({ w, p, vi, lang: 'zh' }); x.innerHTML = HA.icon(on ? 'check' : 'star'); HA.ui.toast(t(on ? 'added' : 'removed'), on ? 'good' : ''); return; }
      if ((x = el('[data-hidevi]'))) { const w = x.closest('.ls-terms-wrap'); const on = w.classList.toggle('hide-vi'); w.querySelectorAll('.ls-term').forEach((c) => c.classList.remove('show')); x.innerHTML = HA.icon('eye') + ' ' + t(on ? 'lsShowVi' : 'lsHideVi'); return; }
      if ((x = el('.hide-vi .ls-term')) && !el('button') && !el('.w')) { x.classList.toggle('show'); return; }
      if ((x = el('[data-chk]'))) {
        const [bi, qid] = x.dataset.chk.split('|');
        const q = secs[cur].blocks[+bi].items.find((z) => z.id === qid);
        const box = x.closest('.ls-q'); const inp = box.querySelector('input'); const r = box.querySelector('.ls-q-r');
        const ok = close(num(inp.value), q.ans);
        box.classList.toggle('ok', ok); box.classList.toggle('bad', !ok);
        r.textContent = ok ? '✓ ' + t('lsRight') : '✗ ' + t('lsWrong');
        if (ok) { P.ex[qid] = inp.value; HA.saveData(); if (HA.addXP) HA.addXP(2); }
        return;
      }
      if ((x = el('.ls-opt'))) {
        const mq = x.closest('.ls-mq'); if (mq.closest('.ls-mcq').classList.contains('graded')) return;
        mq.querySelectorAll('.ls-opt').forEach((o) => o.classList.toggle('sel', o === x));
        return;
      }
      if ((x = el('[data-submit]'))) {
        const box = x.closest('.ls-mcq'); const items = secs[cur].blocks[+box.dataset.mcq].items;
        if (box.classList.contains('graded')) { box.classList.remove('graded'); box.querySelectorAll('.ls-opt').forEach((o) => o.classList.remove('sel', 'ls-ok', 'ls-no')); box.querySelectorAll('.ls-why').forEach((w) => (w.hidden = true)); x.textContent = t('lsSubmit'); return; }
        const picks = [...box.querySelectorAll('.ls-mq')].map((m) => { const s = m.querySelector('.ls-opt.sel'); return s ? +s.dataset.o : -1; });
        if (picks.includes(-1)) { HA.ui.toast(t('lsAnswerAll'), 'bad'); const m = box.querySelectorAll('.ls-mq')[picks.indexOf(-1)]; m.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
        let a = 0;
        box.querySelectorAll('.ls-mq').forEach((m, i) => {
          const right = items[i].a; if (picks[i] === right) a++;
          m.querySelectorAll('.ls-opt').forEach((o, j) => { o.classList.toggle('ls-ok', j === right); o.classList.toggle('ls-no', j === picks[i] && j !== right); });
          m.querySelector('.ls-why').hidden = false;
        });
        box.classList.add('graded');
        P.mcq = { a, b: items.length, at: Date.now() }; HA.saveData();
        box.querySelector('.ls-score').textContent = '🏆 ' + t('lsScore').replace('{a}', a).replace('{b}', items.length);
        x.textContent = t('lsRetry');
        if (a === items.length && HA.confetti) HA.confetti();
        return;
      }
    };
  };
})();
