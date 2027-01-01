/* Exams (Đề thi): practice tests sent by Hanry Academy, answers checked before publishing.
   Data: data/exams/exams.json — see docs/HUONG-DAN-QUAN-TRI.md (mục Đề thi) for the format. */
(function () {
  const { esc, $, $$ } = HA.ui;
  const t = HA.t;
  const S = HA.state;
  const view = () => $('#view');
  const BANDS = { A: ['A1', 'A2'], B: ['B1', 'B2'], C: ['C1', 'C2'] };

  HA.exams = [];
  HA.loadExams = function () {
    if (HA._examsP) return HA._examsP;
    HA._examsP = fetch('data/exams/exams.json').then((r) => (r.ok ? r.json() : [])).then((list) => (HA.exams = Array.isArray(list) ? list : [])).catch(() => []);
    return HA._examsP;
  };
  const results = () => (S.data.exams = S.data.exams || {});
  const allQ = (E) => E.sections.reduce((a, s) => a.concat(s.questions), []);
  const R = (x) => (HA.zh.hasHan(x || '') ? '<span class="zh">' + HA.R(x) + '</span>' : esc(x || ''));
  const bandOf = (E) => E.band || (Object.keys(BANDS).find((b) => BANDS[b].includes(E.level)) || '');
  const fmtTime = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

  /* ---------- Packs & locks ---------- */
  const PACKS = { 'hanry-band-a': 'packHanryA', 'eduverse-trai-nghiem': 'packTrial', 'eduverse-luyen-tap': 'packPractice', 'eduverse-chuyen-sau': 'packAdvanced' };
  HA.examPacks = PACKS;
  let locksP = null;
  HA.examLocks = (force) => (locksP && !force ? locksP : (locksP = HA.api.getExamLocks().catch(() => [])));
  const canOpen = async (E) => !E.pack || !(await HA.examLocks()).includes(E.pack) || HA.isAdmin(S.user) || S.bookAccess;

  /* ---------- List ---------- */
  HA.route(/^\/exams$/, async function () {
    view().innerHTML = '<div class="loading">…</div>';
    const [list, locks] = await Promise.all([HA.loadExams(), HA.examLocks(true)]);
    const free = HA.isAdmin(S.user) || S.bookAccess;
    const groups = {};
    list.forEach((E) => { const b = bandOf(E) || '?'; const k = E.pack || ''; ((groups[b] = groups[b] || {})[k] = groups[b][k] || []).push(E); });
    const card = (E) => {
      const r = results()[E.id];
      const n = allQ(E).length;
      const lock = E.pack && locks.includes(E.pack) && !free;
      const st = drafts()[E.id] ? 'draft' : r ? 'done' : 'new';
      return '<a class="unit-item ' + (r ? 'done' : '') + (lock ? ' locked' : '') + '" data-band="' + esc(bandOf(E)) + '" data-st="' + st + '" data-txt="' + esc(((E.title.zh || '') + ' ' + (E.title.vi || '') + ' ' + (E.level || '')).toLowerCase()) + '" href="#/exam/' + encodeURIComponent(E.id) + '"><span class="lb-level">' + esc(E.level || bandOf(E)) + '</span>' +
        '<span class="ui-text"><b>' + (lock ? '🔒 ' : '') + R(E.title.zh || E.title.vi) + '</b><small>' + esc(E.title.vi || '') + ' · ' + n + ' ' + t('examQs') + (E.duration ? ' · ' + E.duration + ' ' + t('examMin') : '') +
        (r ? ' · ' + t('best') + ' ' + r.best + '%' : '') + '</small></span>' + (st === 'draft' ? '<span class="ex-st draft">' + t('exDraftW') + '</span>' : r ? '<span class="ex-st done">' + r.best + '%</span>' : '') + '<span>›</span></a>';
    };
    view().innerHTML =
      '<div class="page-head"><div><h1>📝 ' + t('navExams') + '</h1><p class="muted">' + t('examsIntro') + '</p></div></div>' + toolsHTML() +
      (list.length ? Object.keys(groups).sort().map((b) => '<section class="unit-block"><div class="ub-head"><div><small>TOCFL</small><h2>Band ' + esc(b) + (BANDS[b] ? ' <span class="muted small">(' + BANDS[b].join(' – ') + ')</span>' : '') + '</h2></div></div>' +
        Object.keys(groups[b]).map((k) => '<details class="pack" ' + (Object.keys(groups[b]).length === 1 ? 'open' : '') + '><summary><b>' + esc(PACKS[k] ? t(PACKS[k]) : k || '—') + '</b> <span class="muted small">· ' + groups[b][k].length + ' ' + t('navExams').toLowerCase() + (locks.includes(k) ? ' · 🔒 ' + t('lockedW') : '') + '</span></summary><div class="unit-list">' + groups[b][k].map(card).join('') + '</div></details>').join('') + '</section>').join('')
        : '<div class="card empty"><p>📭 ' + t('noExams') + '</p></div>') + '<div class="card empty" id="exNone" hidden><p>🔍 ' + t('exNone') + '</p></div>';
    bindFilter();
  });

  /* ---------- helpers: drafts, wrong-question book, categories ---------- */
  Object.assign(HA.t.raw, {
    exSearch: ['Tìm đề (tên, cấp độ…)', 'Search tests', '搜索试题', '搜尋試題', '検索'],
    exAll: ['Tất cả', 'All', '全部', '全部', 'すべて'],
    exNew: ['Chưa làm', 'Not started', '未做', '未做', '未受験'],
    exDone: ['Đã làm', 'Done', '已做', '已做', '受験済'],
    exDraftW: ['Đang làm dở', 'In progress', '进行中', '進行中', '途中'],
    exNone: ['Không có đề nào khớp bộ lọc.', 'No tests match.', '没有符合的试题。', '沒有符合的試題。', '該当なし'],
    exWrongBook: ['Sổ câu sai', 'Mistake book', '错题本', '錯題本', '間違いノート'],
    exHistory: ['Lịch sử làm bài', 'History', '作答纪录', '作答紀錄', '履歴'],
    exResume: ['Bạn đang làm dở đề này', 'You have an unfinished attempt', '你有未完成的作答', '你有未完成的作答', '途中の解答があります'],
    exResumeD: ['{a}/{n} câu đã chọn', '{a}/{n} answered', '已答 {a}/{n}', '已答 {a}/{n}', '{a}/{n}'],
    exContinue: ['Làm tiếp', 'Continue', '继续', '繼續', '続ける'],
    exRestart: ['Làm lại từ đầu', 'Start over', '重新开始', '重新開始', 'やり直す'],
    exFlag: ['Chưa chắc', 'Unsure', '不确定', '不確定', '不安'],
    exNav: ['Bảng câu hỏi', 'Questions', '题目导航', '題目導航', '問題一覧'],
    exAnswered: ['Đã chọn', 'Answered', '已答', '已答', '解答済'],
    exSaved: ['Đã tự lưu', 'Saved', '已自动保存', '已自動儲存', '保存済'],
    exConfirmFlag: ['Còn {n} câu chưa làm và {f} câu đánh dấu chưa chắc. Vẫn nộp bài?', '{n} unanswered, {f} flagged. Submit anyway?', '还有 {n} 题未答、{f} 题标记不确定。仍要交卷？', '還有 {n} 題未答、{f} 題標記不確定。仍要交卷？', '提出しますか？'],
    exResult: ['Kết quả', 'Result', '成绩', '成績', '結果'],
    exQs: ['câu', 'questions', '题', '題', '問'],
    exAcc: ['Tỷ lệ chính xác', 'Accuracy', '正确率', '正確率', '正答率'],
    exRight: ['Đúng', 'Right', '对', '對', '正'],
    exWrong: ['Sai', 'Wrong', '错', '錯', '誤'],
    exBlankN: ['Bỏ trống', 'Blank', '空白', '空白', '空欄'],
    exTime: ['Thời gian', 'Time', '用时', '用時', '時間'],
    exAdvice: ['Đề xuất ôn tập', 'What to review', '复习建议', '複習建議', '復習のヒント'],
    exAdvWeak: ['Ôn thêm phần "{c}" — đang thấp nhất ({p}%).', 'Review "{c}" — your lowest part ({p}%).', '加强「{c}」——目前最低（{p}%）。', '加強「{c}」——目前最低（{p}%）。', '「{c}」を復習'],
    exAdvRedo: ['Làm lại {n} câu sai và bỏ trống (đã lưu vào Sổ câu sai).', 'Redo the {n} wrong questions (saved to the mistake book).', '重做 {n} 道错题（已存入错题本）。', '重做 {n} 道錯題（已存入錯題本）。', '間違えた{n}問をやり直す'],
    exAdvBlank: ['Có {n} câu bỏ trống — lần sau hãy đoán, không bị trừ điểm.', '{n} left blank — guess next time, there is no penalty.', '有 {n} 题空白——下次可以猜，不扣分。', '有 {n} 題空白——下次可以猜，不扣分。', '空欄{n}問'],
    exAdvGood: ['Rất tốt! Thử đề khó hơn hoặc làm đề có tính giờ.', 'Great! Try a harder or timed test.', '很好！试试更难或计时的试题。', '很好！試試更難或計時的試題。', '素晴らしい！'],
    exRedo: ['Làm lại câu sai', 'Redo wrong ones', '重做错题', '重做錯題', '間違いをやり直す'],
    exNoteScore: ['Điểm luyện tập, không quy đổi thành điểm TOCFL chính thức.', 'Practice score — not an official TOCFL score.', '练习成绩，不等同于 TOCFL 正式成绩。', '練習成績，不等同於 TOCFL 正式成績。', '練習用の得点です'],
    exReport: ['Báo lỗi câu này', 'Report this question', '回报此题错误', '回報此題錯誤', 'この問題を報告'],
    exReportQ: ['Câu này sai ở đâu? (đáp án, đề, chữ, hình…)', 'What is wrong? (answer, wording, image…)', '哪里有问题？（答案、题目、图片…）', '哪裡有問題？（答案、題目、圖片…）', '問題点は？'],
    exReported: ['Đã gửi, cảm ơn bạn! Admin sẽ kiểm tra.', 'Sent — thank you!', '已送出，谢谢！', '已送出，謝謝！', '送信しました'],
    exWbEmpty: ['Chưa có câu sai nào. Làm đề xong, câu sai sẽ tự vào đây.', 'No mistakes yet — wrong answers land here automatically.', '还没有错题。', '還沒有錯題。', 'まだありません'],
    exWbIntro: ['Câu làm sai trong các đề được lưu tự động. Làm đúng lại thì câu đó tự rời sổ.', 'Questions you got wrong are kept here; answer them right to clear them.', '做错的题会自动存入，答对即移出。', '做錯的題會自動存入，答對即移出。', '間違えた問題'],
    exWbPractice: ['Luyện lại tất cả', 'Practise them all', '全部重练', '全部重練', 'すべて練習'],
    exWbCleared: ['Đã rời sổ câu sai: {n} câu', 'Cleared from the book: {n}', '已移出错题本：{n} 题', '已移出錯題本：{n} 題', '{n}問クリア'],
    exHistEmpty: ['Chưa có lần làm nào.', 'No attempts yet.', '还没有作答纪录。', '還沒有作答紀錄。', 'まだありません'],
    exTries: ['Các lần làm', 'Attempts', '作答纪录', '作答紀錄', '履歴'],
    exCatPic: ['Xem tranh', 'Pictures', '看图', '看圖', '絵'],
    exCatSent: ['Hoàn thành câu', 'Sentences', '完成句子', '完成句子', '文完成'],
    exCatFill: ['Từ vựng – ngữ pháp', 'Vocabulary & grammar', '词汇语法', '詞彙語法', '語彙・文法'],
    exCatMat: ['Đọc tài liệu', 'Reading materials', '材料阅读', '材料閱讀', '資料読解'],
    exCatPass: ['Đọc hiểu đoạn văn', 'Passage reading', '短文阅读', '短文閱讀', '長文読解'],
    exCatListen: ['Nghe', 'Listening', '听力', '聽力', '聴解'],
  });
  const drafts = () => (S.data.examDraft = S.data.examDraft || {});
  const wrongBook = () => (S.data.wrongQ = S.data.wrongQ || {});
  function catOf(sec) {
    const ti = sec.title || '';
    if (sec.kind === 'listening') return 'exCatListen';
    if (/看圖/.test(ti)) return 'exCatPic';
    if (/完成句子/.test(ti)) return 'exCatSent';
    if (/選詞|克漏|詞彙|文法|填空/.test(ti)) return 'exCatFill';
    if (/材料/.test(ti)) return 'exCatMat';
    if (/短文|閱讀|綜合|理解/.test(ti)) return 'exCatPass';
    return '';
  }
  // tag every question with its exam/index/section once
  function tag(E) {
    if (E._tagged) return; let i = 0;
    E.sections.forEach((s) => { const c = catOf(s); s.questions.forEach((q) => { q._ref = E.id + ':' + i++; q._cat = c; q._sec = s; }); });
    E._tagged = true;
  }
  const catName = (c, sec) => (c ? t(c) : HA.zh.disp(sec.title || '—'));
  let saveT = null;
  const saveSoon = () => { clearTimeout(saveT); saveT = setTimeout(() => HA.saveData(), 800); };

  /* ---------- list: search, filters, links ---------- */
  function toolsHTML() {
    const nW = Object.keys(wrongBook()).length;
    return '<div class="ex-tools card"><div class="ex-search">' + HA.icon('search') + '<input id="exQ" class="input" placeholder="' + esc(t('exSearch')) + '"></div>' +
      '<div class="ex-filters"><div class="seg" id="exBand">' + [['', 'exAll'], ['A', 'Band A'], ['B', 'Band B'], ['C', 'Band C']].map(([v, l], i) => '<button data-v="' + v + '" class="' + (i ? '' : 'on') + '">' + (l.startsWith('Band') ? l : t(l)) + '</button>').join('') + '</div>' +
      '<div class="seg" id="exSt">' + [['', 'exAll'], ['new', 'exNew'], ['draft', 'exDraftW'], ['done', 'exDone']].map(([v, l], i) => '<button data-v="' + v + '" class="' + (i ? '' : 'on') + '">' + t(l) + '</button>').join('') + '</div></div>' +
      '<div class="ex-links"><a class="btn sm ghost" href="#/exams/wrong">📕 ' + t('exWrongBook') + (nW ? ' <span class="badge">' + nW + '</span>' : '') + '</a><a class="btn sm ghost" href="#/exams/history">📈 ' + t('exHistory') + '</a></div></div>';
  }
  function bindFilter() {
    const f = { q: '', band: '', st: '' };
    const apply = () => {
      let shown = 0;
      $$('.unit-item[data-st]').forEach((a) => {
        const ok = (!f.q || a.dataset.txt.includes(f.q)) && (!f.band || a.dataset.band === f.band) && (!f.st || a.dataset.st === f.st);
        a.hidden = !ok; if (ok) shown++;
      });
      $$('details.pack').forEach((d) => { const any = [...d.querySelectorAll('.unit-item')].some((a) => !a.hidden); d.hidden = !any; if (f.q || f.st || f.band) d.open = any; });
      $$('.unit-block').forEach((b) => { b.hidden = ![...b.querySelectorAll('details.pack')].some((d) => !d.hidden); });
      $('#exNone').hidden = shown > 0;
    };
    $('#exQ').oninput = (e) => { f.q = e.target.value.trim().toLowerCase(); apply(); };
    const seg = (id, key) => { $('#' + id).onclick = (e) => { const b = e.target.closest('button'); if (!b) return; f[key] = b.dataset.v; $$('#' + id + ' button').forEach((x) => x.classList.toggle('on', x === b)); apply(); }; };
    seg('exBand', 'band'); seg('exSt', 'st');
  }

  /* ---------- exam page ---------- */
  let timer = null;
  HA.route(/^\/exam\/([^/]+)$/, async function (id) {
    clearInterval(timer);
    const list = await HA.loadExams();
    const E = list.find((x) => x.id === decodeURIComponent(id));
    if (!E) { view().innerHTML = '<div class="card empty"><p>' + t('notFound') + '</p><a class="btn" href="#/exams">← ' + t('navExams') + '</a></div>'; return; }
    if (!(await canOpen(E))) { view().innerHTML = '<a class="back" href="#/exams">← ' + t('navExams') + '</a><div class="card empty"><p>🔒 ' + t('packLocked') + '</p><a class="btn blue" href="#/contact">✉️ ' + t('navContact') + '</a></div>'; return; }
    tag(E);
    const Q = allQ(E);
    const r = results()[E.id];
    const d = drafts()[E.id];
    const fixes = (E.checked && E.checked.fixes) || [];
    view().innerHTML =
      '<a class="back" href="#/exams">← ' + t('navExams') + '</a>' +
      '<div class="card exam-head"><div class="eh-top"><span class="lb-level">' + esc(E.level || bandOf(E)) + '</span><span class="chip">' + esc(E.exam || 'TOCFL') + ' · Band ' + esc(bandOf(E)) + '</span></div>' +
      '<h1>' + R(E.title.zh || '') + '</h1>' + (E.title.vi ? '<p class="muted">' + esc(E.title.vi) + '</p>' : '') +
      '<div class="eh-meta"><span>❓ ' + Q.length + ' ' + t('examQs') + '</span>' + (E.duration ? '<span>⏱ ' + E.duration + ' ' + t('examMin') + '</span>' : '') + (r ? '<span>🏆 ' + t('best') + ' ' + r.best + '%</span>' : '') + '</div>' +
      (E.levelNote ? '<p class="small">📊 <b>' + t('examLevelEst') + ':</b> ' + esc(E.levelNote) + '</p>' : '') +
      (E.checked ? '<p class="small">✅ ' + t('examChecked') + (fixes.length ? ' · ' + t('examFixed').replace('{n}', fixes.length) : '') + '</p>' : '') +
      (E.source ? '<p class="small muted">📚 ' + esc(E.source) + '</p>' : '') +
      (d ? '<div class="ex-resume"><div><b>⏸ ' + t('exResume') + '</b><small>' + t('exResumeD').replace('{a}', Object.keys(d.ans || {}).length).replace('{n}', Q.length) + (d.timed && d.left != null ? ' · ⏱ ' + fmtTime(d.left) : '') + '</small></div><button class="btn blue sm" id="exCont">▶ ' + t('exContinue') + '</button><button class="btn ghost sm" id="exDrop">↻ ' + t('exRestart') + '</button></div>' : '') +
      '<div class="row gap"><button class="btn green" id="exStart">▶ ' + t('examStart') + '</button><button class="btn" id="exPractice">📖 ' + t('examPractice') + '</button></div>' +
      (r && r.hist && r.hist.length ? histHTML(r.hist) : '') + '</div>' +
      '<div id="exBody"></div>';
    $('#exStart').onclick = () => run(E, true);
    $('#exPractice').onclick = () => run(E, false);
    if (d) {
      $('#exCont').onclick = () => run(E, d.timed, { draft: d });
      $('#exDrop').onclick = () => { delete drafts()[E.id]; HA.saveData(); HA.dispatch(true); };
    }
  });
  function histHTML(h) {
    const last = h.slice(-8);
    return '<div class="ex-hist"><b class="small">📈 ' + t('exTries') + '</b><div class="ex-hbars">' + last.map((x) => '<div class="ex-hb" title="' + new Date(x.at).toLocaleString() + '"><i style="height:' + Math.max(4, x.pct) + '%" class="' + (x.pct >= 80 ? 'g' : x.pct >= 60 ? 'o' : 'r') + '"></i><small>' + x.pct + '%</small><span>' + new Date(x.at).toLocaleDateString(undefined, { day: '2-digit', month: '2-digit' }) + '</span></div>').join('') + '</div></div>';
  }

  // opts: {draft, only:[refs], book:true}
  function run(E, timed, opts) {
    opts = opts || {};
    clearInterval(timer);
    tag(E);
    let sections = E.sections;
    if (opts.only) { const set = new Set(opts.only); sections = E.sections.map((s) => Object.assign({}, s, { questions: s.questions.filter((q) => set.has(q._ref)) })).filter((s) => s.questions.length); }
    const Q = sections.reduce((a, s) => a.concat(s.questions), []);
    const draftable = !opts.only && !opts.book;
    const st = opts.draft ? { ans: Object.assign({}, opts.draft.ans), flag: Object.assign({}, opts.draft.flag), left: opts.draft.left, used: opts.draft.used || 0 } : { ans: {}, flag: {}, left: timed && E.duration ? E.duration * 60 : null, used: 0 };
    const t0 = Date.now() - st.used * 1000;
    let n = 0;
    const qHTML = (q) => {
      const i = n++;
      return '<li class="q" id="exq' + i + '" data-i="' + i + '" value="' + (i + 1) + '"><button class="ex-flag' + (st.flag[i] ? ' on' : '') + '" data-flag="' + i + '" type="button">🚩 ' + t('exFlag') + '</button><div class="q-text">' + R(q.q) + '</div>' +
        (q.img ? '<img class="ex-img" src="' + esc(q.img) + '" alt="" loading="lazy">' : '') +
        '<div class="opts">' + q.o.map((o, k) => '<label class="opt"><input type="radio" name="eq' + i + '" value="' + k + '"' + (st.ans[i] === k ? ' checked' : '') + '> <b>' + 'ABCDEFGH'[k] + '.</b> ' + R(o) + '</label>').join('') + '</div>' +
        '<div class="why" hidden></div></li>';
    };
    $('#exBody').innerHTML =
      '<div class="ex-layout"><div class="ex-main">' +
      sections.map((s) => '<div class="card ex-sec"><h2>' + (s.kind === 'listening' ? '🎧 ' : '📖 ') + R(s.title || '') + '</h2>' +
        (s.instructions ? '<p class="muted">' + R(s.instructions) + '</p>' : '') +
        (s.audio ? '<audio controls preload="none" src="' + esc(s.audio) + '"></audio>' : s.script ? '<button class="btn" data-speak="' + esc(s.script) + '">🔊 ' + t('examPlay') + '</button>' : '') +
        (s.passage ? '<div class="ex-passage">' + s.passage.split(/\n+/).map((p) => '<p>' + R(p) + '</p>').join('') + '</div>' : '') +
        '<ol class="quiz" start="' + (n + 1) + '">' + s.questions.map(qHTML).join('') + '</ol></div>').join('') +
      '<div class="card"><div id="exRes"></div><button class="btn green full" id="exSubmit">' + t('submit') + '</button></div></div>' +
      '<aside class="ex-nav" id="exNav"><div class="ex-nav-h"><b>' + t('exNav') + ' <small class="muted" id="exCnt"></small></b>' + (st.left != null ? '<span class="ex-timer" id="exTimer">⏱ ' + fmtTime(st.left) + '</span>' : '') + '<button class="icon-btn ex-nav-t" id="exNavT">▾</button></div>' +
      '<div class="ex-grid">' + Q.map((q, i) => '<button data-go="' + i + '">' + (i + 1) + '</button>').join('') + '</div>' +
      '<div class="ex-leg tiny"><span><i class="a"></i>' + t('exAnswered') + '</span><span><i class="f"></i>' + t('exFlag') + '</span></div>' +
      '<div class="tiny muted" id="exSavedTag">' + (draftable ? '💾 ' + t('exSaved') : '') + '</div>' +
      '<button class="btn green sm full" id="exSubmit2">' + t('submit') + '</button></aside></div>';
    const body = $('#exBody');
    body.classList.toggle('no-tip', !!timed);
    const paint = () => { const c = $('#exCnt'); if (c) c.textContent = Object.keys(st.ans).length + '/' + Q.length; Q.forEach((q, i) => { const b = $('.ex-grid [data-go="' + i + '"]'); if (!b) return; b.classList.toggle('a', st.ans[i] != null); b.classList.toggle('f', !!st.flag[i]); }); };
    const save = () => { if (!draftable) return; st.used = Math.round((Date.now() - t0) / 1000); drafts()[E.id] = { ans: st.ans, flag: st.flag, left: st.left, used: st.used, timed: !!timed, at: Date.now() }; saveSoon(); };
    paint();
    body.scrollIntoView({ behavior: 'smooth' });
    body.onclick = (e) => {
      const sp = e.target.closest('[data-speak]'); if (sp) { HA.zh.speak(sp.dataset.speak); return; }
      const fl = e.target.closest('[data-flag]'); if (fl) { const i = +fl.dataset.flag; st.flag[i] = !st.flag[i]; if (!st.flag[i]) delete st.flag[i]; fl.classList.toggle('on', !!st.flag[i]); paint(); save(); return; }
      const go = e.target.closest('[data-go]'); if (go) { const el = $('#exq' + go.dataset.go); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.remove('hl'); void el.offsetWidth; el.classList.add('hl'); } if (innerWidth < 900) $('#exNav').classList.remove('open'); return; }
      if (e.target.closest('#exNavT')) { $('#exNav').classList.toggle('open'); return; }
      const rp = e.target.closest('[data-report]'); if (rp) { report(E, Q[+rp.dataset.report], +rp.dataset.report); return; }
    };
    body.onchange = (e) => { const m = /^eq(\d+)$/.exec(e.target.name || ''); if (!m) return; st.ans[+m[1]] = +e.target.value; paint(); save(); };
    if (st.left != null) {
      timer = setInterval(() => {
        const el = $('#exTimer');
        if (!el) { clearInterval(timer); return; }
        st.left--; el.textContent = '⏱ ' + fmtTime(Math.max(st.left, 0)); el.classList.toggle('low', st.left < 300);
        if (st.left % 15 === 0) save();
        if (st.left <= 0) { clearInterval(timer); HA.ui.toast && HA.ui.toast(t('examTimeUp')); grade(E, Q, st, opts, t0); }
      }, 1000);
    }
    const submit = () => {
      const blank = Q.filter((q, i) => st.ans[i] == null).length, fl = Object.keys(st.flag).length;
      if ((blank || fl) && !confirm(fl ? t('exConfirmFlag').replace('{n}', blank).replace('{f}', fl) : t('examConfirm').replace('{n}', blank))) return;
      grade(E, Q, st, opts, t0);
    };
    $('#exSubmit').onclick = submit; $('#exSubmit2').onclick = submit;
  }

  function grade(E, Q, st, opts, t0) {
    clearInterval(timer);
    const body = $('#exBody');
    body.classList.remove('no-tip');
    body.classList.add('graded');
    let right = 0, blank = 0; const cats = {}; const wrong = []; let cleared = 0;
    const wb = wrongBook();
    Q.forEach((q, i) => {
      const li = $('.q[data-i="' + i + '"]');
      const v = st.ans[i] == null ? -1 : st.ans[i];
      const ok = v === q.a;
      if (ok) right++; else if (v === -1) blank++;
      if (!ok) wrong.push(q._ref);
      const ck = q._cat || ('s:' + (q._sec && q._sec.title));
      const c = cats[ck] = cats[ck] || { name: catName(q._cat, q._sec || {}), n: 0, r: 0 };
      c.n++; if (ok) c.r++;
      if (ok && wb[q._ref]) { delete wb[q._ref]; cleared++; }
      if (!ok) wb[q._ref] = { at: Date.now() };
      $$('.opt', li).forEach((o, k) => { o.classList.toggle('right', k === q.a); o.classList.toggle('wrong', k === v && v !== q.a); });
      $$('input', li).forEach((x) => (x.disabled = true));
      const why = $('.why', li);
      why.innerHTML = (v === -1 ? '⚪ ' + t('examBlank') + ' · ' : '') + '✔ ' + t('examAnswer') + ': <b>' + 'ABCDEFGH'[q.a] + '</b>' + (q.why ? ' — ' + esc(HA.zh.disp(q.why)) : '') +
        ' <button class="ex-rep" data-report="' + i + '" type="button">⚑ ' + t('exReport') + '</button>';
      why.hidden = false;
      const gb = $('.ex-grid [data-go="' + i + '"]'); if (gb) { gb.classList.remove('a', 'f'); gb.classList.add(ok ? 'ok' : v === -1 ? 'bl' : 'no'); }
    });
    const pct = Q.length ? Math.round((right / Q.length) * 100) : 0;
    const secs = Math.round((Date.now() - t0) / 1000);
    if (!opts.only && !opts.book) {
      const r = results()[E.id] || { best: 0, tries: 0 };
      r.best = Math.max(r.best, pct); r.tries++; r.last = pct; r.at = Date.now();
      r.hist = (r.hist || []).concat([{ at: Date.now(), pct, right, n: Q.length, secs }]).slice(-30);
      results()[E.id] = r;
      delete drafts()[E.id];
    }
    HA.saveData();
    if (HA.addXP) HA.addXP(Math.round(pct / 5));
    const list = Object.values(cats).map((c) => Object.assign(c, { p: Math.round((100 * c.r) / c.n) }));
    const weak = list.filter((c) => c.n >= 2).sort((a, b) => a.p - b.p)[0];
    const adv = [];
    if (weak && weak.p < 80) adv.push(t('exAdvWeak').replace('{c}', weak.name).replace('{p}', weak.p));
    if (wrong.length) adv.push(t('exAdvRedo').replace('{n}', wrong.length));
    if (blank) adv.push(t('exAdvBlank').replace('{n}', blank));
    if (!adv.length || pct >= 90) adv.push(t('exAdvGood'));
    const col = (p) => (p >= 80 ? 'g' : p >= 60 ? 'o' : 'r');
    $('#exRes').innerHTML = '<div class="ex-result">' +
      '<div class="exr-top"><div><small class="muted">' + esc(opts.book ? t('exWrongBook') : HA.zh.disp(E.title.zh || E.title.vi || '')) + '</small><div class="exr-big ' + col(pct) + '">' + right + '/' + Q.length + ' ' + t('exQs') + '</div><div class="muted small">' + t('exAcc') + ' ' + pct + '%</div></div>' +
      '<div class="exr-chips"><span class="g">✔ ' + t('exRight') + ' ' + right + '</span><span class="r">✘ ' + t('exWrong') + ' ' + (Q.length - right - blank) + '</span><span>⚪ ' + t('exBlankN') + ' ' + blank + '</span><span>⏱ ' + fmtTime(secs) + '</span></div></div>' +
      (list.length > 1 ? '<div class="exr-bars">' + list.map((c) => '<div class="exr-bar"><div class="row between"><span>' + esc(c.name) + ' <small class="muted">' + c.r + '/' + c.n + '</small></span><b>' + c.p + '%</b></div><div class="exr-track"><i class="' + col(c.p) + '" style="width:' + c.p + '%"></i></div></div>').join('') + '</div>' : '') +
      '<div class="exr-adv"><b>' + t('exAdvice') + '</b><ul>' + adv.map((a) => '<li>' + esc(a) + '</li>').join('') + '</ul>' + (cleared ? '<p class="small">🎉 ' + t('exWbCleared').replace('{n}', cleared) + '</p>' : '') + '</div>' +
      '<div class="row gap wrap">' + (wrong.length ? '<button class="btn orange sm" id="exRedo">↻ ' + t('exRedo') + ' (' + wrong.length + ')</button>' : '') + '<a class="btn ghost sm" href="#/exams/wrong">📕 ' + t('exWrongBook') + '</a></div>' +
      '<p class="tiny muted">' + t('exNoteScore') + '</p></div>';
    const b = $('#exSubmit'); b.textContent = '↻ ' + t('retry'); b.onclick = () => (opts.book ? HA.dispatch(true) : run(E, !!E.duration));
    const b2 = $('#exSubmit2'); if (b2) b2.hidden = true;
    const rd = $('#exRedo'); if (rd) rd.onclick = () => run(E, false, { only: wrong, book: opts.book });
    $('#exRes').scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (pct >= 90 && HA.confetti) HA.confetti();
  }

  function report(E, q, i) {
    const m = HA.ui.modal('<h3>⚑ ' + t('exReport') + '</h3><p class="small muted">' + esc(HA.zh.disp(E.title.zh || '')) + ' · #' + (i + 1) + '</p><div class="small zh" style="margin:8px 0">' + R(q.q) + '</div><textarea class="input" id="exRepT" rows="3" placeholder="' + esc(t('exReportQ')) + '"></textarea><button class="btn blue full mt" id="exRepS">' + t('send') + '</button>', { cls: 'small' });
    m.querySelector('#exRepS').onclick = async () => {
      const msg = m.querySelector('#exRepT').value.trim(); if (!msg) return;
      try { await HA.api.submitReport({ type: 'exam', ref: q._ref, message: ('[' + E.id + ' #' + (+q._ref.split(':').pop() + 1) + '] ' + msg).slice(0, 2000), page: '#/exam/' + E.id }); HA.ui.closeModal(); HA.ui.toast(t('exReported'), 'good'); } catch (e) { HA.ui.toast(e.message, 'bad'); }
    };
  }

  /* ---------- mistake book ---------- */
  HA.route(/^\/exams\/wrong$/, async function () {
    view().innerHTML = '<div class="loading">…</div>';
    const list = await HA.loadExams(); list.forEach(tag);
    const wb = wrongBook();
    const byExam = {};
    Object.keys(wb).forEach((ref) => { const k = ref.lastIndexOf(':'); const id = ref.slice(0, k); (byExam[id] = byExam[id] || []).push(ref); });
    const ids = Object.keys(byExam).filter((id) => list.find((x) => x.id === id));
    const total = ids.reduce((a, id) => a + byExam[id].length, 0);
    view().innerHTML = '<a class="back" href="#/exams">← ' + t('navExams') + '</a><div class="page-head"><div><h1>📕 ' + t('exWrongBook') + ' <span class="muted">(' + total + ')</span></h1><p class="muted">' + t('exWbIntro') + '</p></div></div>' +
      (total ? '<div class="unit-list">' + ids.map((id) => { const E = list.find((x) => x.id === id); return '<button class="unit-item" data-wb="' + esc(id) + '"><span class="lb-level">' + esc(E.level || bandOf(E)) + '</span><span class="ui-text"><b>' + R(E.title.zh || '') + '</b><small>' + byExam[id].length + ' ' + t('exQs') + ' · ' + esc(E.title.vi || '') + '</small></span><span class="btn sm orange">↻ ' + t('exWbPractice') + '</span></button>'; }).join('') + '</div>' : '<div class="card empty"><p>🎉 ' + t('exWbEmpty') + '</p></div>') +
      '<div id="exBody"></div>';
    view().onclick = (e) => { const b = e.target.closest('[data-wb]'); if (!b) return; const E = list.find((x) => x.id === b.dataset.wb); run(E, false, { only: byExam[E.id], book: true }); };
  });

  /* ---------- history ---------- */
  HA.route(/^\/exams\/history$/, async function () {
    const list = await HA.loadExams();
    const rows = [];
    Object.entries(results()).forEach(([id, r]) => { const E = list.find((x) => x.id === id); if (!E) return; (r.hist && r.hist.length ? r.hist : [{ at: r.at, pct: r.last, secs: 0 }]).forEach((h) => rows.push({ E, h })); });
    rows.sort((a, b) => b.h.at - a.h.at);
    const avg = rows.length ? Math.round(rows.reduce((a, x) => a + (x.h.pct || 0), 0) / rows.length) : 0;
    const recent = rows.slice(0, 12).reverse();
    view().innerHTML = '<a class="back" href="#/exams">← ' + t('navExams') + '</a><div class="page-head"><div><h1>📈 ' + t('exHistory') + '</h1></div></div>' +
      (rows.length ? '<div class="card"><div class="row between"><b>' + t('exTries') + ': ' + rows.length + '</b><b>' + t('exAcc') + ' TB: ' + avg + '%</b></div>' + histHTML(recent.map((x) => x.h)) + '</div>' +
        '<div class="card"><table class="tbl"><tr><th>📅</th><th>' + t('navExams') + '</th><th>%</th><th>⏱</th></tr>' + rows.map((x) => '<tr><td>' + new Date(x.h.at).toLocaleString() + '</td><td><a href="#/exam/' + encodeURIComponent(x.E.id) + '">' + esc(HA.zh.disp(x.E.title.zh || '')) + '</a></td><td><b>' + (x.h.pct != null ? x.h.pct + '%' : '—') + '</b></td><td>' + (x.h.secs ? fmtTime(x.h.secs) : '—') + '</td></tr>').join('') + '</table></div>'
        : '<div class="card empty"><p>' + t('exHistEmpty') + '</p></div>');
  });
})();
