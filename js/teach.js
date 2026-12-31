/* Teaching tools for the class owner: overview + whole-class gradebook, invitation kit (QR + link +
   bilingual message), present mode for teaching in class, review quiz from missed questions,
   copy a quiz to another class, printable test. Uses existing data only (no new Firestore rules). */
(function () {
  const { esc, $ } = HA.ui;
  const t = HA.t;
  const S = HA.state;
  const view = () => $('#view');
  const L = 'ABCDEFGH';
  const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/';

  Object.assign(HA.t.raw, {
    tcPanel: ['Bảng điều khiển giáo viên', 'Teacher dashboard', '教师控制台', '教師控制台', '教師ダッシュボード'],
    tcOverview: ['Tổng quan', 'Overview', '概览', '概覽', '概要'],
    tcGrades: ['Bảng điểm cả lớp', 'Class gradebook', '全班成绩', '全班成績', 'クラス成績'],
    tcInvite: ['Mời học viên', 'Invite students', '邀请学生', '邀請學生', '学生を招待'],
    tcStudents: ['Học viên', 'Students', '学生', '學生', '学生'],
    tcQuizzes: ['Bài kiểm tra', 'Quizzes', '测验', '測驗', 'テスト'],
    tcAvg: ['Điểm TB lớp', 'Class average', '全班平均', '全班平均', 'クラス平均'],
    tcSubmitRate: ['Tỷ lệ nộp bài', 'Submission rate', '交卷率', '交卷率', '提出率'],
    tcNeedHelp: ['Cần kèm thêm (TB < 60%)', 'Needs support (avg < 60%)', '需要加强（平均 < 60%）', '需要加強（平均 < 60%）', '要サポート（平均60%未満）'],
    tcNoData: ['Chưa có bài làm nào — giao bài kiểm tra để xem thống kê.', 'No submissions yet.', '还没有作答记录。', '還沒有作答記錄。', 'まだ提出がありません。'],
    tcStudent: ['Học viên', 'Student', '学生', '學生', '学生'],
    tcAvgCol: ['TB', 'Avg', '平均', '平均', '平均'],
    tcLink: ['Link vào lớp', 'Join link', '加入链接', '加入連結', '参加リンク'],
    tcCopyMsg: ['Sao chép lời mời (Việt + 中文)', 'Copy invitation (VI + 中文)', '复制邀请（越南文 + 中文）', '複製邀請（越南文 + 中文）', '招待文をコピー'],
    tcCopyLink: ['Sao chép link', 'Copy link', '复制链接', '複製連結', 'リンクをコピー'],
    tcScan: ['Học viên quét mã này bằng camera điện thoại để vào lớp.', 'Students scan this with their phone camera to join.', '学生用手机相机扫码即可加入。', '學生用手機相機掃碼即可加入。', 'スマホのカメラで読み取って参加。'],
    tcFull: ['Phóng to để chiếu', 'Show full screen', '全屏展示', '全螢幕展示', '全画面表示'],
    tcPresent: ['Trình chiếu', 'Present', '投影', '投影', 'プレゼン'],
    tcCopyTo: ['Sao chép sang lớp khác', 'Copy to another class', '复制到其他班级', '複製到其他班級', '他のクラスへコピー'],
    tcPrint: ['In đề', 'Print', '打印试卷', '列印試卷', '印刷'],
    tcPrintKey: ['In kèm đáp án', 'Print with answers', '附答案打印', '附答案列印', '解答付きで印刷'],
    tcReview: ['Tạo bài ôn từ câu sai', 'Review quiz from missed questions', '用错题生成复习测验', '用錯題生成複習測驗', '間違えた問題で復習テスト'],
    tcReviewDone: ['Đã tạo bài ôn {n} câu (đang đóng) — kiểm tra rồi bật "Mở cho học viên làm bài".', 'Created a {n}-question review quiz (closed) — check it, then open it.', '已生成 {n} 题复习测验（未开放）——检查后再开放。', '已生成 {n} 題複習測驗（未開放）——檢查後再開放。', '{n}問の復習テストを作成（非公開）。'],
    tcReviewNone: ['Chưa có câu nào dưới 70% đúng.', 'No question below 70% correct.', '没有正确率低于 70% 的题目。', '沒有正確率低於 70% 的題目。', '正答率70%未満の問題はありません。'],
    tcPickClass: ['Chọn lớp nhận bài', 'Choose the class', '选择班级', '選擇班級', 'クラスを選択'],
    tcCopied: ['Đã sao chép bài sang lớp {c} (đang đóng).', 'Copied to {c} (closed).', '已复制到 {c}（未开放）。', '已複製到 {c}（未開放）。', '{c} にコピーしました。'],
    tcNoOther: ['Bạn chưa có lớp khác.', 'You have no other class.', '你没有其他班级。', '你沒有其他班級。', '他のクラスがありません。'],
    tcShow: ['Hiện đáp án', 'Show answer', '显示答案', '顯示答案', '解答を表示'],
    tcHide: ['Ẩn đáp án', 'Hide answer', '隐藏答案', '隱藏答案', '解答を隠す'],
    tcTimer: ['Đếm giờ 30s', '30s timer', '30 秒计时', '30 秒計時', '30秒タイマー'],
    tcClassPicked: ['Lớp chọn', 'Class picks', '全班选择', '全班選擇', 'クラスの回答'],
    tcExit: ['Thoát', 'Exit', '退出', '退出', '終了'],
    tcJoining: ['Đang vào lớp…', 'Joining…', '正在加入……', '正在加入……', '参加中…'],
    tcJoinLogin: ['Đăng nhập để vào lớp có mã', 'Sign in to join the class with code', '登录后加入班级，代码', '登入後加入班級，代碼', 'ログインしてクラスに参加：'],
    tcName: ['Họ tên', 'Name', '姓名', '姓名', '氏名'],
    tcDate: ['Ngày', 'Date', '日期', '日期', '日付'],
    tcScore: ['Điểm', 'Score', '分数', '分數', '点数'],
    tcAnswerKey: ['Đáp án', 'Answer key', '答案', '答案', '解答'],
  });

  const joinUrl = (code) => location.origin + location.pathname + '#/join/' + encodeURIComponent(code);
  const loadScript = (src, name) => (window[name] ? Promise.resolve(window[name]) : new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = () => res(window[name]); s.onerror = () => rej(new Error('Network')); document.head.appendChild(s); }));
  const qrSvg = async (text, cell) => { const qrcode = await loadScript(CDN + 'qrcode-generator/1.4.4/qrcode.min.js', 'qrcode'); const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: cell || 6, margin: 2, scalable: true }); };
  const flat = (sections) => { const a = []; (sections || []).forEach((s, si) => s.qs.forEach((q) => a.push(Object.assign({ si }, q)))); return a; };
  const score = (ans, key) => key.reduce((n, a, i) => n + (a >= 0 && ans[i] === a ? 1 : 0), 0);
  const pc = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const tone = (p) => (p == null ? '' : p >= 85 ? 'g4' : p >= 70 ? 'g3' : p >= 50 ? 'g2' : 'g1');

  /* data for one class: quizzes + keys + first attempts */
  async function classData(c) {
    const quizzes = (await HA.api.listQuizzes(c.id)).sort((a, b) => (a.created || 0) - (b.created || 0));
    const per = await Promise.all(quizzes.map(async (q) => {
      const [key, atts] = await Promise.all([HA.api.getQuizKey(c.id, q.id).catch(() => null), HA.api.quizAttempts(c.id, q.id).catch(() => [])]);
      return { q, key, atts: atts || [] };
    }));
    const students = {};
    per.forEach(({ q, key, atts }) => {
      if (!key) return;
      const N = key.ans.length;
      atts.forEach((a) => {
        const first = a.id === q.id + '_' + a.uid;
        const st = (students[a.uid] = students[a.uid] || { uid: a.uid, name: a.name, cells: {} });
        if (a.created >= (st.last || 0)) { st.name = a.name; st.last = a.created; }
        if (first || !st.cells[q.id]) st.cells[q.id] = pc(score(a.answers || [], key.ans), N);
      });
    });
    const list = Object.values(students).map((s) => { const v = Object.values(s.cells); s.avg = v.length ? Math.round(v.reduce((x, y) => x + y, 0) / v.length) : null; return s; })
      .sort((a, b) => String(a.name).localeCompare(String(b.name), undefined, { numeric: true }));
    return { quizzes, per, list };
  }

  /* ---------- teacher panel on the class page ---------- */
  async function panel(el, c) {
    const members = (c.members || []).filter((u) => u !== c.ownerUid);
    let tab = sessionStorage.getItem('ha_tc_tab') || 'ov';
    el.innerHTML = '<div class="card tc"><div class="tc-head"><h2>' + HA.icon('chart') + ' ' + t('tcPanel') + '</h2><div class="tc-tabs">' +
      [['ov', 'tcOverview'], ['gb', 'tcGrades'], ['inv', 'tcInvite']].map(([k, l]) => '<button class="tc-tab' + (k === tab ? ' on' : '') + '" data-tct="' + k + '">' + t(l) + '</button>').join('') + '</div></div><div class="tc-body"><div class="loading"></div></div></div>';
    let D = null;
    const body = () => el.querySelector('.tc-body');
    const draw = async () => {
      el.querySelectorAll('.tc-tab').forEach((b) => b.classList.toggle('on', b.dataset.tct === tab));
      if (tab === 'inv') return drawInvite();
      if (!D) { body().innerHTML = '<div class="loading"></div>'; try { D = await classData(c); } catch (e) { body().innerHTML = '<p class="bad">' + esc(e.message) + '</p>'; return; } }
      tab === 'ov' ? drawOverview() : drawGrades();
    };
    const drawOverview = () => {
      const { quizzes, per, list } = D;
      const done = per.reduce((n, p) => n + new Set(p.atts.map((a) => a.uid)).size, 0);
      const rate = quizzes.length && members.length ? Math.min(100, pc(done, quizzes.length * members.length)) : 0;
      const avgs = list.filter((s) => s.avg != null);
      const avg = avgs.length ? Math.round(avgs.reduce((x, s) => x + s.avg, 0) / avgs.length) : null;
      const weak = avgs.filter((s) => s.avg < 60).sort((a, b) => a.avg - b.avg);
      const qAvg = per.filter((p) => p.key && p.atts.length).map((p) => { const firsts = p.atts.filter((a) => a.id === p.q.id + '_' + a.uid); const v = (firsts.length ? firsts : p.atts).map((a) => pc(score(a.answers || [], p.key.ans), p.key.ans.length)); return { title: p.q.title, v: Math.round(v.reduce((x, y) => x + y, 0) / v.length), n: v.length }; });
      body().innerHTML = '<div class="tc-stats">' +
        [[members.length, 'tcStudents', 'users'], [quizzes.length, 'tcQuizzes', 'doc'], [avg == null ? '–' : avg + '%', 'tcAvg', 'target'], [rate + '%', 'tcSubmitRate', 'check']].map(([v, l, ic]) => '<div class="tc-stat"><span class="tc-ic">' + HA.icon(ic) + '</span><b data-count>' + v + '</b><small>' + t(l) + '</small></div>').join('') + '</div>' +
        (qAvg.length ? '<div class="tc-chart">' + qAvg.map((x) => '<div class="tc-cb"><span class="tc-cl" title="' + esc(x.title) + '">' + esc(x.title) + '</span><span class="tc-bar"><i class="' + tone(x.v) + '" style="--w:' + x.v + '%"></i></span><b>' + x.v + '%</b><small>' + x.n + ' 👤</small></div>').join('') + '</div>' : '<p class="muted">' + t('tcNoData') + '</p>') +
        (weak.length ? '<h4 class="tc-sub">' + HA.icon('alert') + ' ' + t('tcNeedHelp') + '</h4><div class="tc-weak">' + weak.map((s) => '<span class="chip">' + esc(s.name) + ' · ' + s.avg + '%</span>').join('') + '</div>' : '');
    };
    const drawGrades = () => {
      const { quizzes, list } = D;
      const qz = quizzes.filter((q) => list.some((s) => s.cells[q.id] != null));
      if (!list.length) { body().innerHTML = '<p class="muted">' + t('tcNoData') + '</p>'; return; }
      body().innerHTML = '<div class="row between wrap gap"><p class="small muted">% = ' + t('firstScore') + '</p><button class="btn sm blue" id="tcCsv">' + HA.icon('down') + ' ' + t('exportCsv') + '</button></div><div class="tc-gbw"><table class="tc-gb"><thead><tr><th>' + t('tcStudent') + '</th>' + qz.map((q, i) => '<th title="' + esc(q.title) + '">' + (i + 1) + '. ' + esc(q.title.slice(0, 14)) + '</th>').join('') + '<th>' + t('tcAvgCol') + '</th></tr></thead><tbody>' +
        list.map((s) => '<tr><td>' + esc(s.name) + '</td>' + qz.map((q) => { const v = s.cells[q.id]; return '<td class="' + tone(v) + '">' + (v == null ? '–' : v + '%') + '</td>'; }).join('') + '<td class="' + tone(s.avg) + '"><b>' + (s.avg == null ? '–' : s.avg + '%') + '</b></td></tr>').join('') + '</tbody></table></div>';
      $('#tcCsv').onclick = () => {
        const rows = [['name'].concat(qz.map((q) => q.title), ['avg'])].concat(list.map((s) => [s.name].concat(qz.map((q) => (s.cells[q.id] == null ? '' : s.cells[q.id])), [s.avg == null ? '' : s.avg])));
        const csv = '\ufeff' + rows.map((r) => r.map((x) => '"' + String(x).replace(/"/g, '""') + '"').join(',')).join('\n');
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = c.name.replace(/[\\/:*?"<>|]/g, '_') + '-bang-diem.csv'; a.click();
      };
    };
    const msg = () => 'Chào các bạn! Mời các bạn vào lớp "' + c.name + '" trên Hanry Academy:\n' + joinUrl(c.code) + '\nHoặc vào ' + location.origin + location.pathname + ' → Lớp học → nhập mã lớp: ' + c.code + '\n\n同學們好！歡迎加入 Hanry Academy 的「' + c.name + '」班級：\n' + joinUrl(c.code) + '\n或打開網站 → 班級 → 輸入班級代碼：' + c.code;
    const drawInvite = async () => {
      body().innerHTML = '<div class="tc-inv"><div class="tc-qr" id="tcQr"><div class="loading"></div></div><div class="tc-inv-r"><p class="small muted">' + t('tcScan') + '</p><div class="tc-code">' + esc(c.code) + '</div><label class="lbl">' + t('tcLink') + '</label><div class="row gap"><input class="input" readonly value="' + esc(joinUrl(c.code)) + '"><button class="btn ghost" id="tcCopyLink">' + HA.icon('copy') + '</button></div>' +
        '<div class="row gap wrap mt"><button class="btn blue" id="tcCopyMsg">' + HA.icon('chat') + ' ' + t('tcCopyMsg') + '</button><button class="btn ghost" id="tcFull">' + HA.icon('grid') + ' ' + t('tcFull') + '</button></div><pre class="tc-msg">' + esc(msg()) + '</pre></div></div>';
      try { $('#tcQr').innerHTML = await qrSvg(joinUrl(c.code), 6); } catch (e) { $('#tcQr').innerHTML = '<p class="muted small">QR ✗</p>'; }
      const cp = (s) => { navigator.clipboard && navigator.clipboard.writeText(s); HA.ui.toast(t('copied'), 'good'); };
      $('#tcCopyLink').onclick = () => cp(joinUrl(c.code));
      $('#tcCopyMsg').onclick = () => cp(msg());
      $('#tcFull').onclick = async () => {
        const w = document.createElement('div'); w.className = 'tc-full';
        w.innerHTML = '<div class="tc-full-in"><h1>' + esc(c.name) + '</h1><div class="tc-full-qr">' + (await qrSvg(joinUrl(c.code), 10)) + '</div><div class="tc-full-code">' + esc(c.code) + '</div><p>' + t('tcScan') + '</p><button class="btn ghost">' + t('tcExit') + '</button></div>';
        document.body.appendChild(w); w.onclick = () => w.remove();
      };
    };
    el.onclick = (e) => { const b = e.target.closest('[data-tct]'); if (b) { tab = b.dataset.tct; sessionStorage.setItem('ha_tc_tab', tab); draw(); } };
    draw();
  }

  /* ---------- join link: #/join/CODE ---------- */
  HA.route(/^\/join\/([^/]+)$/, async function (code) {
    code = decodeURIComponent(code).toUpperCase();
    if (!S.user) {
      sessionStorage.setItem('ha_join', code);
      view().innerHTML = '<div class="card empty"><h2>' + HA.icon('school') + '</h2><p>' + t('tcJoinLogin') + ' <b class="tc-code sm">' + esc(code) + '</b></p><button class="btn blue" onclick="HA.openLogin()">' + t('login') + '</button></div>';
      return;
    }
    view().innerHTML = '<div class="card empty"><p>' + t('tcJoining') + '</p><div class="loading"></div></div>';
    sessionStorage.removeItem('ha_join');
    try { const r = await HA.api.joinClass(code); HA.ui.toast(t('joined'), 'good'); location.replace('#/class/' + r.id); }
    catch (e) { view().innerHTML = '<div class="card empty"><p class="bad">' + esc(e.message) + '</p><a class="btn ghost" href="#/classes">' + t('navClasses') + '</a></div>'; }
  });

  /* ---------- present mode: one question per screen, big text, reveal + class distribution ---------- */
  async function present(cid, qid) {
    const [quiz, key, atts] = await Promise.all([HA.api.getQuiz(cid, qid), HA.api.getQuizKey(cid, qid).catch(() => null), HA.api.quizAttempts(cid, qid).catch(() => [])]);
    const qs = flat(quiz.sections); if (!qs.length) return;
    const firsts = (atts || []).filter((a) => a.id === qid + '_' + a.uid);
    const zh = (x) => HA.zh.render(x || '', { script: quiz.script || 's', ruby: false, tip: false }).replace(/\n/g, '<br>');
    let i = 0, shown = false, timer = null;
    const w = document.createElement('div'); w.className = 'pr'; document.body.appendChild(w); document.body.classList.add('noscroll');
    const close = () => { clearInterval(timer); w.remove(); document.body.classList.remove('noscroll'); document.removeEventListener('keydown', key2); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
    const draw = () => {
      const q = qs[i]; const s = quiz.sections[q.si]; const a = key ? key.ans[i] : -1;
      const cnt = q.opts.map((o, k) => firsts.filter((x) => (x.answers || [])[i] === k).length); const tot = firsts.length;
      w.innerHTML = '<div class="pr-top"><b>' + esc(quiz.title) + '</b><span>' + (i + 1) + ' / ' + qs.length + '</span><span class="pr-timer" id="prT"></span><button class="pr-x" data-pr="x">✕</button></div>' +
        '<div class="pr-main">' + (s.passage && (i === 0 || qs[i - 1].si !== q.si || shown) ? '<div class="pr-pass">' + zh(s.passage) + '</div>' : '') + (s.img ? '<img class="pr-img" src="' + esc(s.img) + '" alt="">' : '') +
        '<div class="pr-q"><span class="pr-no">Q' + q.no + '</span>' + zh(q.q) + '</div><div class="pr-opts">' +
        q.opts.map((o, k) => '<div class="pr-opt' + (shown && k === a ? ' ok' : '') + (shown && k !== a ? ' dim' : '') + '"><b>' + L[k] + '</b><span>' + zh(o) + '</span>' + (shown && tot ? '<em style="--w:' + pc(cnt[k], tot) + '%"></em><small>' + pc(cnt[k], tot) + '%</small>' : '') + '</div>').join('') + '</div>' +
        (shown && key && key.exp && key.exp[i] ? '<div class="pr-exp">' + HA.icon('bulb') + ' ' + zh(key.exp[i]) + '</div>' : '') + (shown && tot ? '<p class="pr-note">' + t('tcClassPicked') + ' · ' + tot + ' 👤</p>' : '') + '</div>' +
        '<div class="pr-bar"><button class="btn ghost" data-pr="prev">←</button>' + (key ? '<button class="btn ' + (shown ? 'ghost' : 'green') + '" data-pr="show">' + t(shown ? 'tcHide' : 'tcShow') + '</button>' : '') + '<button class="btn ghost" data-pr="timer">' + HA.icon('clock') + ' ' + t('tcTimer') + '</button><button class="btn ghost" data-pr="next">→</button></div>';
    };
    const go = (d) => { const n = i + d; if (n < 0 || n >= qs.length) return; i = n; shown = false; clearInterval(timer); draw(); };
    const key2 = (e) => { if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); go(1); } else if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'Escape') close(); else if (e.key === 'Enter' && key) { shown = !shown; draw(); } };
    document.addEventListener('keydown', key2);
    w.onclick = (e) => {
      const b = e.target.closest('[data-pr]'); if (!b) return;
      const k = b.dataset.pr;
      if (k === 'x') close(); else if (k === 'prev') go(-1); else if (k === 'next') go(1); else if (k === 'show') { shown = !shown; draw(); }
      else if (k === 'timer') { clearInterval(timer); let left = 30; const T = () => { const el = $('#prT'); if (!el) return clearInterval(timer); el.textContent = '⏱ ' + left + 's'; el.classList.toggle('low', left <= 5); if (left-- <= 0) { clearInterval(timer); el.textContent = '⏰'; } }; T(); timer = setInterval(T, 1000); }
    };
    draw();
    if (w.requestFullscreen && matchMedia('(min-width: 900px)').matches) w.requestFullscreen().catch(() => {});
  }

  /* ---------- copy a quiz to another class the teacher owns ---------- */
  async function copyTo(cid, qid) {
    const mine = (await HA.api.myClasses()).filter((x) => x.id !== cid && (x.ownerUid === S.user.uid || HA.isAdmin(S.user)));
    if (!mine.length) return HA.ui.toast(t('tcNoOther'), 'bad');
    HA.ui.modal('<h3>' + t('tcCopyTo') + '</h3><p class="muted small">' + t('tcPickClass') + '</p><div class="tc-pick">' + mine.map((x) => '<button class="btn ghost" data-to="' + esc(x.id) + '">' + HA.icon('school') + ' ' + esc(x.name) + '</button>').join('') + '</div>');
    document.querySelector('.tc-pick').onclick = async (e) => {
      const b = e.target.closest('[data-to]'); if (!b) return; b.disabled = true;
      try {
        const [quiz, key] = await Promise.all([HA.api.getQuiz(cid, qid), HA.api.getQuizKey(cid, qid)]);
        const q = JSON.parse(JSON.stringify(quiz)); ['id', 'created', 'updated', 'ownerUid', 'bankId'].forEach((k) => delete q[k]); q.open = false; q.reveal = false; q.openAt = 0; q.closeAt = 0;
        await HA.api.saveQuiz(b.dataset.to, null, q, key);
        HA.ui.closeModal(); HA.ui.toast(t('tcCopied').replace('{c}', mine.find((x) => x.id === b.dataset.to).name), 'good');
      } catch (err) { HA.ui.toast(err.message, 'bad'); b.disabled = false; }
    };
  }

  /* ---------- review quiz from questions under 70% correct ---------- */
  async function reviewQuiz(cid, qid) {
    const [quiz, key, atts] = await Promise.all([HA.api.getQuiz(cid, qid), HA.api.getQuizKey(cid, qid), HA.api.quizAttempts(cid, qid)]);
    const firsts = atts.filter((a) => a.id === qid + '_' + a.uid); const base = firsts.length ? firsts : atts;
    if (!base.length) return HA.ui.toast(t('tcNoData'), 'bad');
    let i = 0; const keep = []; const sections = [];
    quiz.sections.forEach((s) => {
      const qs = [];
      s.qs.forEach((q) => { const right = base.filter((a) => (a.answers || [])[i] === key.ans[i]).length; if (right / base.length < 0.7) { qs.push(JSON.parse(JSON.stringify(q))); keep.push(i); } i++; });
      if (qs.length) sections.push(Object.assign({}, s, { qs }));
    });
    if (!keep.length) return HA.ui.toast(t('tcReviewNone'), 'good');
    const q = { title: '♻️ ' + quiz.title + ' (ôn lại)', reveal: false, open: false, openAt: 0, closeAt: 0, timeLimit: quiz.timeLimit || 0, idPrefix: quiz.idPrefix, script: quiz.script, n: keep.length, sections };
    const id = await HA.api.saveQuiz(cid, null, q, { ans: keep.map((k) => key.ans[k]), exp: keep.map((k) => (key.exp || [])[k] || '') });
    HA.ui.toast(t('tcReviewDone').replace('{n}', keep.length), 'good');
    location.hash = '#/class/' + cid + '/quiz-edit/' + id;
  }

  /* ---------- printable test (optionally with answer key) ---------- */
  async function printQuiz(cid, qid, withKey) {
    const [quiz, key] = await Promise.all([HA.api.getQuiz(cid, qid), withKey ? HA.api.getQuizKey(cid, qid) : null]);
    const zh = (x) => esc(HA.zh.disp ? x : x).replace(/\n/g, '<br>');
    let i = 0;
    const html = '<div class="print-sheet"><div class="ps-head"><img src="img/logo-full.svg" alt=""><div><h1>' + esc(quiz.title) + '</h1><p>' + t('tcName') + ': ____________________ &nbsp; MSSV: ______________ &nbsp; ' + t('tcDate') + ': __________ &nbsp; ' + t('tcScore') + ': ______ / ' + quiz.n + '</p></div></div>' +
      quiz.sections.map((s) => '<section><h2>' + esc(s.title || '') + '</h2>' + (s.img ? '<img class="ps-img" src="' + esc(s.img) + '">' : '') + (s.passage ? '<div class="ps-pass">' + zh(s.passage) + '</div>' : '') +
        s.qs.map((q) => { const a = key ? key.ans[i] : -1; const ex = key && key.exp ? key.exp[i] : ''; i++; return '<div class="ps-q"><p><b>' + q.no + '.</b> ' + zh(q.q) + '</p><ol type="A">' + q.opts.map((o, k) => '<li' + (k === a ? ' class="ok"' : '') + '>' + zh(o) + '</li>').join('') + '</ol>' + (ex ? '<p class="ps-ex">💡 ' + zh(ex) + '</p>' : '') + '</div>'; }).join('') + '</section>').join('') +
      (key ? '<div class="ps-key"><h2>' + t('tcAnswerKey') + '</h2><p>' + key.ans.map((a, k) => (k + 1) + '.' + L[a]).join(' &nbsp; ') + '</p></div>' : '') + '</div>';
    const w = document.createElement('div'); w.className = 'print-wrap'; w.innerHTML = html; document.body.appendChild(w); document.body.classList.add('printing');
    const done = () => { w.remove(); document.body.classList.remove('printing'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    setTimeout(() => { window.print(); if (HA.__noPrintCleanup) return; setTimeout(done, 500); }, 300);
  }

  HA.teach = { panel, present, copyTo, reviewQuiz, printQuiz };

  /* buttons in the class quiz list and on the gradebook page */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tq]'); if (!b) return;
    e.preventDefault();
    const [act, cid, qid] = b.dataset.tq.split('|');
    const run = (p) => p.catch((err) => HA.ui.toast(err.message, 'bad'));
    if (act === 'present') run(present(cid, qid));
    else if (act === 'copy') run(copyTo(cid, qid));
    else if (act === 'review') run(reviewQuiz(cid, qid));
    else if (act === 'print') run(printQuiz(cid, qid, false));
    else if (act === 'printkey') run(printQuiz(cid, qid, true));
  });
})();
