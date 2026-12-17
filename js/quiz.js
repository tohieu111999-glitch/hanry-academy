/* Class quizzes: the teacher pastes questions → students practise & submit → teacher gradebook.
 * Data: classes/{cid}/quizzes (questions, no answers), quizKeys (answers + explanations), attempts.
 * Scores are always recomputed from the answer key, so a student cannot fake a score. */
(function () {
  const { esc, $, $$ } = HA.ui;
  const t = HA.t;
  const S = HA.state;
  const view = () => $('#view');
  const L = 'ABCDEFGH';

  Object.assign(HA.t.raw, {
    quizzes: ['Bài kiểm tra', 'Quizzes', '测验', '測驗', 'テスト'],
    newQuiz: ['Tạo bài kiểm tra', 'New quiz', '新建测验', '新增測驗', 'テスト作成'],
    noQuiz: ['Chưa có bài kiểm tra.', 'No quizzes yet.', '还没有测验。', '還沒有測驗。', 'テストはまだありません。'],
    quizTitle: ['Tên bài', 'Quiz title', '测验名称', '測驗名稱', 'タイトル'],
    quizOpen: ['Mở cho học viên làm bài', 'Open for students', '开放作答', '開放作答', '受験を開放'],
    quizReveal: ['Cho xem đáp án & giải thích sau khi nộp', 'Show answers & explanations after submitting', '交卷后显示答案与解析', '交卷後顯示答案與解析', '提出後に解答と解説を表示'],
    quizPaste: ['Dán đề vào đây', 'Paste the questions here', '在此贴上题目', '在此貼上題目', 'ここに問題を貼り付け'],
    quizPasteHelp: ['Mỗi phần bắt đầu bằng dòng "一、…" hoặc "# Tên phần", sau đó là đoạn văn. Mỗi câu bắt đầu bằng "Q1 …" hoặc "1. …", các lựa chọn "A …" / "A. …". Có thể thêm dòng "答案：B" và "解析：…" dưới mỗi câu, hoặc một dòng đáp án chung "答案：1A 2D 3C …". Ảnh: dòng "img: https://…". Sau khi phân tích, bấm vào lựa chọn đúng ở phần xem trước.', 'Each part starts with "一、…" or "# Part name", then its passage. Each question starts with "Q1 …" or "1. …", options "A …" / "A. …". Optionally add "Answer: B" and "Explanation: …" under a question, or one key line "Answer: 1A 2D 3C …". Images: a line "img: https://…". After parsing, tap the correct option in the preview.', '每个部分以“一、…”或“# 名称”开头，接着是短文。题目以“Q1 …”或“1. …”开头，选项为“A …”/“A. …”。可在题目下加“答案：B”“解析：…”，或一行总答案“答案：1A 2D 3C …”。图片：“img: https://…”。解析后在预览中点选正确答案。', '每個部分以「一、…」或「# 名稱」開頭，接著是短文。題目以「Q1 …」或「1. …」開頭，選項為「A …」／「A. …」。可在題目下加「答案：B」「解析：…」，或一行總答案「答案：1A 2D 3C …」。圖片：「img: https://…」。解析後在預覽中點選正確答案。', '各パートは「一、…」または「# 名前」で始め、本文を続けます。問題は「Q1 …」か「1. …」、選択肢は「A …」/「A. …」。問題の下に「答案：B」「解析：…」、または「答案：1A 2D 3C …」の一行も可。画像は「img: https://…」。解析後、プレビューで正解をタップ。'],
    quizParse: ['Phân tích đề', 'Parse', '解析题目', '解析題目', '解析'],
    quizPreview: ['Xem trước — bấm vào đáp án đúng', 'Preview — tap the correct answer', '预览——点选正确答案', '預覽——點選正確答案', 'プレビュー — 正解をタップ'],
    quizNoAns: ['câu chưa chọn đáp án', 'questions without an answer', '题未设定答案', '題未設定答案', '問に正解が未設定'],
    quizExp: ['Giải thích (tuỳ chọn)', 'Explanation (optional)', '解析（选填）', '解析（選填）', '解説（任意）'],
    questionsN: ['câu', 'questions', '题', '題', '問'],
    takeQuiz: ['Làm bài', 'Take quiz', '作答', '作答', '受験'],
    gradebook: ['Bảng điểm', 'Gradebook', '成绩统计', '成績統計', '成績'],
    edit: ['Sửa', 'Edit', '编辑', '編輯', '編集'],
    studentName: ['Họ tên / số thứ tự', 'Name / seat number', '学生姓名／座号', '學生姓名／座號', '氏名／出席番号'],
    progress: ['Tiến độ', 'Progress', '作答进度', '作答進度', '進捗'],
    jumpTo: ['Đi nhanh', 'Jump to', '快速跳转', '快速跳轉', 'ジャンプ'],
    submitQuiz: ['Nộp bài & xem điểm', 'Submit & see score', '送出答案并查看成绩', '送出答案並查看成績', '提出して採点'],
    unanswered: ['Còn {n} câu chưa làm. Vẫn nộp?', '{n} questions unanswered. Submit anyway?', '还有 {n} 题未作答，确定交卷？', '還有 {n} 題未作答，確定交卷？', '未回答が {n} 問あります。提出しますか？'],
    yourScore: ['Điểm của bạn', 'Your score', '你的成绩', '你的成績', 'あなたの点数'],
    retry: ['Làm lại (luyện tập)', 'Try again (practice)', '再做一次（练习）', '再做一次（練習）', 'もう一度（練習）'],
    submitted: ['Đã nộp bài. Giáo viên sẽ xem điểm.', 'Submitted. Your teacher will see the score.', '已交卷，老师会看到成绩。', '已交卷，老師會看到成績。', '提出しました。先生が点数を確認します。'],
    previewMode: ['Chế độ xem thử của giáo viên — bài làm không được lưu.', 'Teacher preview — answers are not saved.', '教师预览模式——不会保存作答。', '教師預覽模式——不會儲存作答。', '教師プレビュー — 保存されません。'],
    quizClosed: ['Bài kiểm tra đang đóng.', 'This quiz is closed.', '此测验已关闭。', '此測驗已關閉。', 'このテストは締め切られています。'],
    closed: ['Đã đóng', 'Closed', '已关闭', '已關閉', '締切'],
    firstScore: ['Lần đầu', 'First try', '首次', '首次', '初回'],
    bestScore: ['Cao nhất', 'Best', '最高', '最高', '最高'],
    tries: ['Số lần', 'Tries', '次数', '次數', '回数'],
    submittedN: ['Đã nộp', 'Submitted', '已交卷', '已交卷', '提出済み'],
    notSubmitted: ['Chưa nộp', 'Not submitted', '未交卷', '未交卷', '未提出'],
    average: ['Trung bình', 'Average', '平均', '平均', '平均'],
    mostMissed: ['Câu sai nhiều nhất', 'Most-missed questions', '错误率最高的题目', '錯誤率最高的題目', '誤答の多い問題'],
    perQuestion: ['Thống kê từng câu', 'Per-question stats', '各题统计', '各題統計', '問題別統計'],
    correctRate: ['Tỉ lệ đúng', 'Correct', '正确率', '正確率', '正答率'],
    exportCsv: ['Tải CSV', 'Download CSV', '下载 CSV', '下載 CSV', 'CSV ダウンロード'],
    allowRedo: ['Xoá bài làm (cho làm lại từ đầu)', 'Delete (let them start over)', '删除（重新作答）', '刪除（重新作答）', '削除（やり直し）'],
    yourAnswer: ['Bạn chọn', 'Your answer', '你的答案', '你的答案', 'あなたの解答'],
    answerIs: ['Đáp án', 'Answer', '答案', '答案', '正解'],
    showPinyinQ: ['Hiện phiên âm', 'Show pronunciation', '显示拼音', '顯示拼音', '読みを表示'],
    quizShared: ['Học viên đã thấy', 'Visible to students', '学生可见', '學生可見', '生徒に公開中'],
    quizNotShared: ['Chỉ giáo viên & admin thấy — chờ admin bật cho lớp', 'Only teacher & admin can see — waiting for admin to enable', '仅老师与管理员可见——待管理员开启', '僅老師與管理員可見——待管理員開啟', '教師と管理者のみ — 管理者の有効化待ち'],
    adminClassQuiz: ['Lớp học & bài kiểm tra', 'Classes & quizzes', '班级与测验', '班級與測驗', 'クラスとテスト'],
    adminClassQuizD: ['Bài kiểm tra chỉ hiện cho học viên của lớp sau khi bật ở đây. Giáo viên chủ lớp và admin luôn thấy.', 'Quizzes appear to a class\'s students only after you enable them here. The class teacher and admins always see them.', '在此开启后，该班学生才看得到测验；班级老师与管理员一直可见。', '在此開啟後，該班學生才看得到測驗；班級老師與管理員一直可見。', 'ここで有効にすると生徒にテストが表示されます。担任と管理者は常に表示。'],
    quizEnable: ['Bật cho học viên', 'Enable for students', '对学生开启', '對學生開啟', '生徒に公開'],
    quizDisable: ['Đang bật — tắt', 'On — turn off', '已开启——关闭', '已開啟——關閉', '公開中 — 停止'],
    noAttempts: ['Chưa có ai nộp bài.', 'No submissions yet.', '还没有人交卷。', '還沒有人交卷。', 'まだ提出はありません。']
  });

  /* ---------- Parsing pasted text ---------- */
  const SEC_RE = /^(?:#+\s*(.+)|([一二三四五六七八九十]+[、．.]\s*\S.*)|((?:Phần|Part)\s*\d+.*))$/i;
  const Q_RE = /^(?:(?:Q|Câu|Question)\s*(\d{1,3})\s*[.、:：)）]?\s*|(\d{1,3})\s*[.、:：)）]\s*|第\s*(\d{1,3})\s*題\s*[.、:：]?\s*)(.*)$/i;
  const OPT_ONLY = /^\(?([A-H])\)?$/;
  const OPT_LINE = /^(?:\(([A-H])\)|([A-H])\s*[.．、:：)）]|([A-H])\s)\s*(.+)$/;
  const ANS_RE = /^(?:答案|正確答案|正确答案|Đáp án|Answers?|Ans|Key)\s*[:：]?\s*(.+)$/i;
  const EXP_RE = /^(?:解析|解釋|解释|說明|Giải thích|Explanation|Exp)\s*[:：]\s*(.+)$/i;
  const IMG_RE = /^(?:img|image|ảnh|hình|圖片|图片|圖)\s*[:：]\s*(https?:\/\/\S+)$/i;
  const SKIP_RE = /^原題號/;

  function parse(text) {
    const secs = []; let sec = null, q = null, pendLetter = null; const globalKey = {};
    const newSec = (title) => { sec = { title: title || '', passage: [], img: '', qs: [] }; secs.push(sec); q = null; pendLetter = null; };
    const lines = String(text || '').replace(/\r/g, '').split('\n').map((l) => l.trim()).filter(Boolean);
    for (const line of lines) {
      if (SKIP_RE.test(line)) continue;
      let m;
      if (pendLetter && q) { q.opts.push(line); pendLetter = null; continue; }
      if ((m = line.match(SEC_RE))) { newSec((m[1] || m[2] || m[3]).trim()); continue; }
      if ((m = line.match(IMG_RE))) { if (!sec) newSec(''); sec.img = m[1]; continue; }
      if ((m = line.match(ANS_RE))) {
        const pairs = [...m[1].matchAll(/(\d{1,3})\s*[:：.\-)]?\s*([A-Ha-h])/g)];
        if (pairs.length > 1 || (pairs.length === 1 && !q)) pairs.forEach((p) => { globalKey[+p[1]] = L.indexOf(p[2].toUpperCase()); });
        else if (q) { const l = m[1].trim().match(/^\(?([A-Ha-h])\b/); if (l) q.ans = L.indexOf(l[1].toUpperCase()); }
        continue;
      }
      if ((m = line.match(EXP_RE))) { if (q) q.exp = (q.exp ? q.exp + '\n' : '') + m[1]; continue; }
      if ((m = line.match(Q_RE)) && (m[4] || '').trim()) {
        if (!sec) newSec('');
        q = { no: +(m[1] || m[2] || m[3]), q: m[4].trim(), opts: [], ans: -1, exp: '' }; sec.qs.push(q); continue;
      }
      if (q && q.opts.length < 8) {
        if ((m = line.match(OPT_ONLY)) && L.indexOf(m[1]) === q.opts.length) { pendLetter = m[1]; continue; }
        if ((m = line.match(OPT_LINE)) && L.indexOf(m[1] || m[2] || m[3]) === q.opts.length) { q.opts.push(m[4].trim()); continue; }
        if (!q.opts.length) { q.q += '\n' + line; continue; }
      }
      // Text after a question's options (or before any question) is passage text for a new block
      if (!sec || (q && q.opts.length)) newSec(sec && q ? '' : '');
      sec.passage.push(line);
    }
    const out = secs.filter((s) => s.qs.length).map((s) => ({ title: s.title, passage: s.passage.join('\n'), img: s.img, qs: s.qs.filter((x) => x.opts.length >= 2) }));
    out.forEach((s) => s.qs.forEach((x) => { if (x.ans < 0 && globalKey[x.no] != null) x.ans = globalKey[x.no]; }));
    return out.filter((s) => s.qs.length);
  }

  function toText(quiz, key) {
    let i = 0; const out = [];
    (quiz.sections || []).forEach((s) => {
      out.push('# ' + (s.title || '-'));
      if (s.img) out.push('img: ' + s.img);
      if (s.passage) out.push(s.passage);
      s.qs.forEach((x) => {
        out.push('Q' + x.no + ' ' + x.q);
        x.opts.forEach((o, k) => out.push(L[k] + '. ' + o));
        const a = key && key.ans ? key.ans[i] : -1; const e = key && key.exp ? key.exp[i] : '';
        if (a >= 0) out.push('答案：' + L[a]);
        if (e) out.push('解析：' + e.replace(/\n/g, ' '));
        i++;
      });
      out.push('');
    });
    return out.join('\n');
  }

  const flat = (sections) => { const a = []; sections.forEach((s, si) => s.qs.forEach((q) => a.push(Object.assign({ si }, q)))); return a; };
  const scoreOf = (answers, ans) => ans.reduce((n, a, i) => n + (a >= 0 && answers[i] === a ? 1 : 0), 0);
  const isTrad = (txt) => { try { return HA.zh.toSimp(txt) !== txt; } catch (e) { return false; } };
  const R = (txt, quiz, tip) => HA.zh.render(txt, { script: quiz.script || 's', ruby: !!S.quizPy, tip: tip !== false }).replace(/\n/g, '<br>');
  const fmt = (ms) => (ms ? new Date(ms).toLocaleString() : '');
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const errBox = (e) => '<div class="empty card">⚠️ ' + esc(e.message || e) + '</div>';
  async function loadClass(cid) {
    let c = (await HA.api.myClasses()).find((x) => x.id === cid);
    if (!c && HA.isAdmin(S.user)) c = await HA.api.getClass(cid);
    if (!c) throw new Error(t('classNotFound'));
    c.manage = c.ownerUid === S.user.uid || HA.isAdmin(S.user);
    return c;
  }

  /* ---------- Quiz list inside a class page ---------- */
  HA.quiz = {
    parse, toText, scoreOf,
    async box(el, c, owner) {
      if (!owner && !c.quizOn) { el.innerHTML = ''; return; }
      el.innerHTML = '<h2 class="sec-title">📝 ' + t('quizzes') + '</h2><div class="loading">' + t('loading') + '</div>';
      try {
        const list = (await HA.api.listQuizzes(c.id)).filter((q) => owner || q.open);
        el.innerHTML = '<div class="row between wrap"><h2 class="sec-title">📝 ' + t('quizzes') + '</h2>' + (owner ? '<span class="badge' + (c.quizOn ? ' good">👥 ' + t('quizShared') : '">🔒 ' + t('quizNotShared')) + '</span>' : '') + (owner ? '<a class="btn purple sm" href="#/class/' + esc(c.id) + '/quiz-edit/new">+ ' + t('newQuiz') + '</a>' : '') + '</div>' +
          (list.length ? '<div class="quiz-list">' + list.map((q) => '<div class="quiz-card card"><div><b>' + esc(q.title) + '</b> ' + (q.open ? '' : '<span class="badge">🔒 ' + t('closed') + '</span>') +
            '<small class="muted"> · ' + q.n + ' ' + t('questionsN') + '</small></div><div class="row wrap">' +
            '<a class="btn green sm" href="#/class/' + esc(c.id) + '/quiz/' + esc(q.id) + '">✏️ ' + t('takeQuiz') + '</a>' +
            (owner ? '<a class="btn blue sm" href="#/class/' + esc(c.id) + '/quiz/' + esc(q.id) + '/results">📊 ' + t('gradebook') + '</a><a class="btn white sm" href="#/class/' + esc(c.id) + '/quiz-edit/' + esc(q.id) + '">' + t('edit') + '</a>' : '') +
            '</div></div>').join('') + '</div>' : '<div class="empty card">' + t('noQuiz') + '</div>');
      } catch (e) { el.innerHTML = errBox(e); }
    }
  };

  /* ---------- Editor (teacher) ---------- */
  HA.route(/^\/class\/([^/]+)\/quiz-edit\/([^/]+)$/, async function (cid, qid) {
    if (!S.user) { view().innerHTML = '<div class="empty card">🔐 ' + t('needLogin') + '</div>'; return; }
    view().innerHTML = '<div class="loading">' + t('loading') + '</div>';
    let c, quiz = null, key = null;
    try {
      c = await loadClass(cid);
      if (!c.manage) throw new Error('403');
      if (qid !== 'new') { quiz = await HA.api.getQuiz(cid, qid); key = await HA.api.getQuizKey(cid, qid); if (!quiz) throw new Error('404'); }
    } catch (e) { view().innerHTML = errBox(e); return; }
    let sections = quiz ? parse(toText(quiz, key)) : [];
    view().innerHTML = '<a class="back" href="#/class/' + esc(cid) + '">← ' + esc(c.name) + '</a><div class="page-head"><h1>📝 ' + (quiz ? t('edit') : t('newQuiz')) + '</h1></div>' +
      '<div class="card"><label class="lbl">' + t('quizTitle') + '</label><input class="input" id="qzTitle" maxlength="200" value="' + esc(quiz ? quiz.title : '') + '">' +
      '<label class="chk"><input type="checkbox" id="qzOpen"' + (!quiz || quiz.open ? ' checked' : '') + '> ' + t('quizOpen') + '</label>' +
      '<label class="chk"><input type="checkbox" id="qzReveal"' + (!quiz || quiz.reveal ? ' checked' : '') + '> ' + t('quizReveal') + '</label>' +
      '<label class="lbl">' + t('quizPaste') + '</label><p class="small muted">' + t('quizPasteHelp') + '</p>' +
      '<textarea class="input qz-src" id="qzSrc" rows="14">' + esc(quiz ? toText(quiz, key) : '') + '</textarea>' +
      '<div class="row wrap qz-gap"><button class="btn blue" id="qzParse">🔍 ' + t('quizParse') + '</button><span class="muted small" id="qzInfo"></span></div></div>' +
      '<h2 class="sec-title">' + t('quizPreview') + '</h2><div id="qzPrev"></div>' +
      '<div class="row wrap qz-gap"><button class="btn green" id="qzSave">💾 ' + t('save') + '</button>' + (quiz ? '<button class="btn red" id="qzDel">' + t('delete') + '</button>' : '') + '</div>';
    const draft = { title: quiz ? quiz.title : '' };
    const info = () => { const all = flat(sections); const miss = all.filter((x) => x.ans < 0).length; $('#qzInfo').textContent = sections.length + ' / ' + all.length + ' ' + t('questionsN') + (miss ? ' · ⚠️ ' + miss + ' ' + t('quizNoAns') : ' ✓'); };
    const prev = () => {
      const qz = { script: isTrad(JSON.stringify(sections)) ? 't' : 's' };
      $('#qzPrev').innerHTML = sections.map((s, si) => '<div class="card qz-sec"><h3>' + esc(s.title) + '</h3>' + (s.img ? '<img class="qz-img" src="' + esc(s.img) + '" alt="">' : '') +
        (s.passage ? '<div class="qz-passage">' + R(s.passage, qz, false) + '</div>' : '') +
        s.qs.map((q, qi) => '<div class="qz-q"><div class="qz-qt"><span class="qz-no">Q' + q.no + '</span> ' + esc(q.q) + '</div><div class="qz-opts">' +
          q.opts.map((o, k) => '<button class="qz-opt' + (q.ans === k ? ' right' : '') + '" data-set="' + si + ',' + qi + ',' + k + '"><b>' + L[k] + '</b> ' + esc(o) + '</button>').join('') +
          '</div><input class="input sm qz-exp" data-exp="' + si + ',' + qi + '" placeholder="' + t('quizExp') + '" value="' + esc(q.exp || '') + '"></div>').join('') + '</div>').join('');
      info();
    };
    prev();
    view().onclick = async (e) => {
      const set = e.target.closest('[data-set]');
      if (set) { const [si, qi, k] = set.dataset.set.split(',').map(Number); sections[si].qs[qi].ans = k; prev(); return; }
      if (e.target.id === 'qzParse') {
        // keep answers/explanations already chosen in the preview for questions that still exist
        const old = {}; flat(sections).forEach((x) => { old[x.no + '|' + x.q] = x; });
        sections = parse($('#qzSrc').value);
        sections.forEach((s) => s.qs.forEach((x) => { const o = old[x.no + '|' + x.q]; if (o) { if (x.ans < 0 && o.opts.length === x.opts.length) x.ans = o.ans; if (!x.exp) x.exp = o.exp; } }));
        prev(); return;
      }
      if (e.target.id === 'qzSave') {
        draft.title = $('#qzTitle').value.trim();
        if (!draft.title) { HA.ui.toast(t('quizTitle') + ' ✗', 'bad'); return; }
        const all = flat(sections);
        if (!all.length) { HA.ui.toast(t('quizParse') + ' ✗', 'bad'); return; }
        const miss = all.filter((x) => x.ans < 0).length;
        if (miss) { HA.ui.toast(miss + ' ' + t('quizNoAns'), 'bad'); return; }
        const q = {
          title: draft.title.slice(0, 200), open: $('#qzOpen').checked, reveal: $('#qzReveal').checked, n: all.length,
          script: isTrad(JSON.stringify(sections)) ? 't' : 's',
          sections: sections.map((s) => ({ title: s.title.slice(0, 200), passage: s.passage.slice(0, 20000), img: (s.img || '').slice(0, 500), qs: s.qs.map((x) => ({ no: x.no, q: x.q.slice(0, 2000), opts: x.opts.map((o) => o.slice(0, 500)) })) }))
        };
        const k = { ans: all.map((x) => x.ans), exp: all.map((x) => (x.exp || '').slice(0, 2000)) };
        try { const id = await HA.api.saveQuiz(cid, qid === 'new' ? null : qid, q, k); HA.ui.toast('✓', 'good'); location.hash = '#/class/' + cid + '/quiz/' + id + '/results'; } catch (err) { HA.ui.toast(err.message, 'bad'); }
      }
      if (e.target.id === 'qzDel' && (await HA.ui.confirm(t('confirmDelete')))) { await HA.api.deleteQuiz(cid, qid); location.hash = '#/class/' + cid; }
    };
    view().oninput = (e) => {
      const x = e.target.dataset.exp; if (!x) return;
      const [si, qi] = x.split(',').map(Number); sections[si].qs[qi].exp = e.target.value;
    };
  });

  /* ---------- Taking a quiz (student) / preview (teacher) ---------- */
  HA.route(/^\/class\/([^/]+)\/quiz\/([^/]+)$/, async function (cid, qid) {
    if (!S.user) { view().innerHTML = '<div class="empty card">🔐 ' + t('needLogin') + '</div>'; return; }
    view().innerHTML = '<div class="loading">' + t('loading') + '</div>';
    let c, quiz, owner, mine = [];
    try {
      c = await loadClass(cid); owner = c.manage;
      if (!owner && !c.quizOn) throw new Error(t('quizClosed'));
      quiz = await HA.api.getQuiz(cid, qid); if (!quiz) throw new Error('404');
      if (!owner) mine = (await HA.api.myAttempts(cid, qid)).sort((a, b) => a.created - b.created);
    } catch (e) { view().innerHTML = errBox(e); return; }
    const qs = flat(quiz.sections);
    const store = 'ha_quiz_' + qid;
    let answers = (() => { try { const a = JSON.parse(localStorage.getItem(store) || 'null'); return Array.isArray(a) && a.length === qs.length ? a : null; } catch (e) { return null; } })() || qs.map(() => -1);
    const saveLocal = () => { try { localStorage.setItem(store, JSON.stringify(answers)); } catch (e) { /* private mode */ } };
    let nameDefault = S.user.name || '';
    try { nameDefault = localStorage.getItem('ha_quizname_' + cid) || nameDefault; } catch (e) { /* ignore */ }
    let result = null; // {answers, key}

    const sectionsHtml = () => {
      let i = 0;
      return quiz.sections.map((s, si) => '<div class="card qz-sec" id="qs' + si + '"><h3>' + esc(s.title) + '</h3>' + (s.img ? '<img class="qz-img" src="' + esc(s.img) + '" alt="">' : '') +
        (s.passage ? '<div class="qz-passage zh-text">' + R(s.passage, quiz) + '</div>' : '') +
        s.qs.map((q) => {
          const n = i++; const a = result ? result.answers[n] : answers[n];
          const right = result && result.key ? result.key.ans[n] : -1;
          const cls = result && result.key ? (a === right ? ' ok' : ' bad') : '';
          return '<div class="qz-q' + cls + '" id="q' + n + '"><div class="qz-qt"><span class="qz-no">Q' + q.no + '</span> <span class="zh-text">' + R(q.q, quiz) + '</span></div><div class="qz-opts">' +
            q.opts.map((o, k) => {
              let c2 = '';
              if (result && result.key) { if (k === right) c2 = ' right'; else if (k === a) c2 = ' wrong'; } else if (k === a) c2 = ' on';
              return '<button class="qz-opt' + c2 + '" data-q="' + n + '" data-k="' + k + '"' + (result ? ' disabled' : '') + '><b>' + L[k] + '</b> <span class="zh-text">' + R(o, quiz, false) + '</span></button>';
            }).join('') + '</div>' +
            (result && result.key && result.key.exp && result.key.exp[n] ? '<div class="qz-expl">💡 ' + R(result.key.exp[n], quiz) + '</div>' : '') + '</div>';
        }).join('') + '</div>').join('');
    };
    const render = () => {
      const done = answers.filter((a) => a >= 0).length;
      let head = '';
      if (result) {
        if (result.key) {
          const sc = scoreOf(result.answers, result.key.ans);
          head = '<div class="card qz-score"><div class="qz-big">' + sc + ' / ' + qs.length + '</div><div>' + t('yourScore') + ' · ' + pct(sc, qs.length) + '%</div>' +
            '<div class="row center wrap qz-gap">' + (quiz.open || owner ? '<button class="btn green" id="qzRetry">🔁 ' + t('retry') + '</button>' : '') + '</div></div>';
        } else head = '<div class="card qz-score"><div class="qz-big">✅</div><p>' + t('submitted') + '</p>' + (quiz.open ? '<button class="btn green" id="qzRetry">🔁 ' + t('retry') + '</button>' : '') + '</div>';
      } else {
        head = '<div class="card qz-head">' + (owner ? '<div class="note">👀 ' + t('previewMode') + '</div>' : '') +
          (!quiz.open && !owner ? '<div class="note bad">🔒 ' + t('quizClosed') + '</div>' : '') +
          (owner ? '' : '<label class="lbl">' + t('studentName') + ' *</label><input class="input" id="qzName" maxlength="80" value="' + esc(nameDefault) + '">') +
          '<div class="qz-prog"><div class="row between"><span>' + t('progress') + '</span><b>' + done + ' / ' + qs.length + '</b></div><div class="bar"><i style="width:' + pct(done, qs.length) + '%"></i></div></div>' +
          '<div class="chips-row"><span class="muted small">' + t('jumpTo') + ':</span>' + quiz.sections.map((s, si) => '<a class="chip" data-jump="qs' + si + '">' + esc(s.title || '#' + (si + 1)) + ' (' + s.qs.length + ')</a>').join('') + '</div>' +
          '<label class="chk"><input type="checkbox" id="qzPy"' + (S.quizPy ? ' checked' : '') + '> ' + t('showPinyinQ') + '</label></div>';
      }
      view().innerHTML = '<a class="back" href="#/class/' + esc(cid) + '">← ' + esc(c.name) + '</a><div class="page-head"><h1>📝 ' + esc(quiz.title) + '</h1></div>' + head + sectionsHtml() +
        (result ? '' : '<div class="card"><button class="btn green full" id="qzSubmit"' + (!quiz.open && !owner ? ' disabled' : '') + '>📨 ' + t('submitQuiz') + '</button></div>');
    };
    const showResult = async (att) => {
      let key = null;
      try { key = await HA.api.getQuizKey(cid, qid); } catch (e) { key = null; }
      result = { answers: att.answers, key }; render(); window.scrollTo(0, 0);
    };
    if (mine.length) await showResult(mine[mine.length - 1]); else render();

    view().onclick = async (e) => {
      const o = e.target.closest('.qz-opt[data-q]');
      if (o && !result) {
        const n = +o.dataset.q, k = +o.dataset.k; answers[n] = answers[n] === k ? -1 : k; saveLocal();
        $$('.qz-opt[data-q="' + n + '"]').forEach((b) => b.classList.toggle('on', +b.dataset.k === answers[n]));
        const done = answers.filter((a) => a >= 0).length; const p = $('.qz-prog'); if (p) { $('b', p).textContent = done + ' / ' + qs.length; $('i', p).style.width = pct(done, qs.length) + '%'; }
        return;
      }
      const j = e.target.closest('[data-jump]'); if (j) { const el = document.getElementById(j.dataset.jump); if (el) el.scrollIntoView({ behavior: 'smooth' }); return; }
      if (e.target.id === 'qzPy') { S.quizPy = e.target.checked; render(); return; }
      if (e.target.id === 'qzRetry') { result = null; answers = qs.map(() => -1); saveLocal(); render(); window.scrollTo(0, 0); return; }
      if (e.target.id === 'qzSubmit') {
        const left = answers.filter((a) => a < 0).length;
        if (left && !(await HA.ui.confirm(t('unanswered').replace('{n}', left)))) return;
        if (owner) { let key = null; try { key = await HA.api.getQuizKey(cid, qid); } catch (err) { /* ignore */ } result = { answers: answers.slice(), key }; render(); window.scrollTo(0, 0); return; }
        const name = ($('#qzName').value || '').trim().slice(0, 80);
        if (!name) { HA.ui.toast(t('studentName') + ' *', 'bad'); $('#qzName').focus(); return; }
        try { localStorage.setItem('ha_quizname_' + cid, name); } catch (err) { /* ignore */ }
        e.target.disabled = true;
        try {
          const first = !mine.some((a) => a.id === qid + '_' + S.user.uid);
          const att = { name, answers: answers.slice(), first };
          const id = await HA.api.submitAttempt(cid, qid, att);
          mine.push({ id, answers: att.answers, created: Date.now() });
          try { localStorage.removeItem(store); } catch (err) { /* ignore */ }
          await showResult(att);
        } catch (err) { e.target.disabled = false; HA.ui.toast(err.message, 'bad'); }
      }
    };
  });

  /* ---------- Gradebook (teacher) ---------- */
  HA.route(/^\/class\/([^/]+)\/quiz\/([^/]+)\/results$/, async function (cid, qid) {
    if (!S.user) { view().innerHTML = '<div class="empty card">🔐 ' + t('needLogin') + '</div>'; return; }
    view().innerHTML = '<div class="loading">' + t('loading') + '</div>';
    let c, quiz, key, atts;
    try {
      c = await loadClass(cid); if (!c.manage) throw new Error('403');
      [quiz, key, atts] = await Promise.all([HA.api.getQuiz(cid, qid), HA.api.getQuizKey(cid, qid), HA.api.quizAttempts(cid, qid)]);
      if (!quiz || !key) throw new Error('404');
    } catch (e) { view().innerHTML = errBox(e); return; }
    const qs = flat(quiz.sections); const N = qs.length;
    const render = () => {
      atts.forEach((a) => { a.score = scoreOf(a.answers || [], key.ans); a.first = a.id === qid + '_' + a.uid; });
      const byUser = {};
      atts.sort((a, b) => a.created - b.created).forEach((a) => { (byUser[a.uid] = byUser[a.uid] || []).push(a); });
      const rows = Object.values(byUser).map((list) => {
        const first = list.find((a) => a.first) || list[0];
        return { uid: first.uid, name: list[list.length - 1].name, first, best: Math.max(...list.map((a) => a.score)), tries: list.length, last: list[list.length - 1].created };
      }).sort((a, b) => String(a.name).localeCompare(String(b.name), undefined, { numeric: true }));
      const firsts = rows.map((r) => r.first);
      const avg = firsts.length ? firsts.reduce((s, a) => s + a.score, 0) / firsts.length : 0;
      const stats = qs.map((q, i) => {
        const cnt = q.opts.map(() => 0); let right = 0, answered = 0;
        firsts.forEach((a) => { const v = (a.answers || [])[i]; if (v >= 0) { answered++; cnt[v] = (cnt[v] || 0) + 1; } if (v === key.ans[i]) right++; });
        return { i, q, right, rate: firsts.length ? right / firsts.length : 0, cnt, answered };
      });
      const missed = stats.filter((s) => s.rate < 1).sort((a, b) => a.rate - b.rate).slice(0, 5);
      const members = (c.members || []).filter((u) => u !== c.ownerUid);
      const notDone = members.filter((u) => !byUser[u]).length;
      view().innerHTML = '<a class="back" href="#/class/' + esc(cid) + '">← ' + esc(c.name) + '</a><div class="page-head"><h1>📊 ' + esc(quiz.title) + '</h1></div>' +
        '<div class="row wrap mb"><a class="btn white sm" href="#/class/' + esc(cid) + '/quiz/' + esc(qid) + '">👀 ' + t('takeQuiz') + '</a><a class="btn white sm" href="#/class/' + esc(cid) + '/quiz-edit/' + esc(qid) + '">' + t('edit') + '</a><button class="btn blue sm" id="csv">⬇️ ' + t('exportCsv') + '</button></div>' +
        '<div class="qz-stats"><div class="card"><b>' + rows.length + '</b><span>' + t('submittedN') + '</span></div><div class="card"><b>' + notDone + '</b><span>' + t('notSubmitted') + '</span></div>' +
        '<div class="card"><b>' + (Math.round(avg * 10) / 10) + ' / ' + N + '</b><span>' + t('average') + ' (' + t('firstScore') + ')</span></div></div>' +
        (rows.length ? '<div class="card tbl-wrap"><table class="tbl"><thead><tr><th>' + t('studentName') + '</th><th>' + t('firstScore') + '</th><th>' + t('bestScore') + '</th><th>' + t('tries') + '</th><th></th></tr></thead><tbody>' +
          rows.map((r) => '<tr><td><a href="javascript:void 0" data-detail="' + esc(r.uid) + '">' + esc(r.name) + '</a><br><small class="muted">' + fmt(r.last) + '</small></td><td><b>' + r.first.score + '</b>/' + N + ' <small class="muted">' + pct(r.first.score, N) + '%</small></td><td>' + r.best + '/' + N + '</td><td>' + r.tries + '</td>' +
            '<td><button class="btn ghost sm" data-redo="' + esc(r.uid) + '" title="' + t('allowRedo') + '">🗑️</button></td></tr>').join('') + '</tbody></table></div>' : '<div class="empty card">' + t('noAttempts') + '</div>') +
        (rows.length ? '<h2 class="sec-title">' + t('mostMissed') + '</h2><div class="card">' + (missed.length ? missed.map((s) => '<div class="qz-miss"><span class="qz-no">Q' + s.q.no + '</span> ' + esc(s.q.q.slice(0, 80)) + ' <b class="bad-t">' + Math.round(s.rate * 100) + '%</b></div>').join('') : '🎉') + '</div>' +
          '<h2 class="sec-title">' + t('perQuestion') + '</h2><div class="card tbl-wrap"><table class="tbl"><thead><tr><th>#</th><th>' + t('correctRate') + '</th>' + L.slice(0, Math.max(...qs.map((q) => q.opts.length))).split('').map((x) => '<th>' + x + '</th>').join('') + '</tr></thead><tbody>' +
          stats.map((s) => '<tr><td>Q' + s.q.no + '</td><td><div class="bar sm"><i style="width:' + Math.round(s.rate * 100) + '%"></i></div>' + Math.round(s.rate * 100) + '%</td>' + s.q.opts.map((o, k) => '<td' + (k === key.ans[s.i] ? ' class="good-t"' : '') + '>' + (s.cnt[k] || 0) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>' : '');
      view().onclick = async (e) => {
        const d = e.target.closest('[data-detail]');
        if (d) {
          const list = byUser[d.dataset.detail];
          HA.ui.modal('<h3>' + esc(list[list.length - 1].name) + '</h3>' + list.map((a, ai) => '<p><b>#' + (ai + 1) + '</b> ' + fmt(a.created) + ' — <b>' + a.score + '/' + N + '</b></p><div class="qz-grid">' +
            qs.map((q, i) => { const v = (a.answers || [])[i]; const ok = v === key.ans[i]; return '<span class="qz-cell ' + (ok ? 'ok' : 'bad') + '" title="' + t('yourAnswer') + ': ' + (v >= 0 ? L[v] : '-') + ' · ' + t('answerIs') + ': ' + L[key.ans[i]] + '">Q' + q.no + ' ' + (v >= 0 ? L[v] : '–') + '</span>'; }).join('') + '</div>').join(''));
          return;
        }
        const r = e.target.closest('[data-redo]');
        if (r && (await HA.ui.confirm(t('allowRedo') + '?'))) {
          try { for (const a of byUser[r.dataset.redo]) await HA.api.deleteAttempt(cid, a.id); atts = atts.filter((a) => a.uid !== r.dataset.redo); render(); } catch (err) { HA.ui.toast(err.message, 'bad'); }
          return;
        }
        if (e.target.id === 'csv') {
          const head = ['name', 'first_score', 'best_score', 'tries', 'submitted'].concat(qs.map((q) => 'Q' + q.no));
          const lines = [head].concat(rows.map((r) => [r.name, r.first.score, r.best, r.tries, new Date(r.first.created).toISOString()].concat(qs.map((q, i) => { const v = (r.first.answers || [])[i]; return v >= 0 ? L[v] : ''; }))));
          lines.push(['ANSWER', '', '', '', ''].concat(key.ans.map((a) => L[a])));
          const csv = '\ufeff' + lines.map((l) => l.map((x) => '"' + String(x).replace(/"/g, '""') + '"').join(',')).join('\n');
          const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = (quiz.title || 'quiz').replace(/[\\/:*?"<>|]/g, '_') + '.csv'; a.click();
        }
      };
    };
    render();
  });
})();
