/* Class practice: the teacher assigns a text or dialogue (typed, or uploaded as PDF / Word) for role-play, read-aloud
   and dictation; students practise and their scores are logged; the teacher sees who did what and how well */
(function () {
  const HA = window.HA, S = HA.state, t = HA.t, ui = HA.ui;
  const esc = (s) => ui.esc(s);
  const $ = (s, r) => (r || document).querySelector(s);
  const view = () => $('#view');

  Object.assign(HA.t.raw, {
    prH: ['Bài luyện tập của lớp', 'Class practice', '课堂练习', '課堂練習', 'クラス練習'],
    prD: ['Giáo viên giao bài văn hoặc hội thoại để học viên luyện đọc nhập vai, đọc to và nghe chép. Kết quả được ghi lại cho giáo viên xem.', 'Assign a text or dialogue for role-play, reading aloud and dictation. Results are recorded for the teacher.', '老师指定课文或对话，让学生练习角色扮演、朗读与听写，成绩自动记录。', '老師指定課文或對話，讓學生練習角色扮演、朗讀與聽寫，成績自動記錄。', '練習を割り当てる'],
    prNew: ['Giao bài luyện', 'Assign practice', '布置练习', '布置練習', '練習を追加'],
    prEdit: ['Sửa bài luyện', 'Edit practice', '编辑练习', '編輯練習', '編集'],
    prTitle: ['Tên bài', 'Title', '标题', '標題', 'タイトル'],
    prTitlePh: ['VD: Bài 3 — 在咖啡店', 'e.g. Lesson 3 — At the café', '例：第三課 在咖啡店', '例：第三課 在咖啡店', '例：第3課'],
    prContent: ['Nội dung (mỗi dòng một câu)', 'Content (one line each)', '内容（每行一句）', '內容（每行一句）', '内容'],
    prFmt: ['Hội thoại: ghi tên người nói trước dấu hai chấm, VD "美玲：你好！". Nghĩa tiếng Việt (không bắt buộc) đặt sau dấu | hoặc ở dòng ngay dưới.', 'Dialogue: put the speaker before a colon, e.g. "美玲：你好！". An optional translation goes after | or on the next line.', '对话：说话人写在冒号前，如「美玲：你好！」。翻译（可不填）放在 | 后或下一行。', '對話：說話人寫在冒號前，如「美玲：你好！」。翻譯（可不填）放在 | 後或下一行。', '話者：本文'],
    prUpload: ['Tải lên PDF / Word', 'Upload PDF / Word', '上传 PDF / Word', '上傳 PDF / Word', 'PDF / Word'],
    prReading: ['Đang đọc file…', 'Reading the file…', '正在读取文件……', '正在讀取檔案……', '読み込み中…'],
    prParsed: ['{n} câu · {s} người nói', '{n} lines · {s} speakers', '{n} 句 · {s} 位说话人', '{n} 句 · {s} 位說話人', '{n} 行'],
    prModes: ['Hình thức luyện', 'Practice types', '练习方式', '練習方式', '練習方式'],
    mdRoleplay: ['Nhập vai', 'Role-play', '角色扮演', '角色扮演', 'ロールプレイ'],
    mdRead: ['Đọc to', 'Read aloud', '朗读', '朗讀', '音読'],
    mdDictation: ['Nghe chép', 'Dictation', '听写', '聽寫', 'ディクテーション'],
    prNeed2: ['cần ít nhất 2 người nói', 'needs 2+ speakers', '需要至少 2 位说话人', '需要至少 2 位說話人', '2人以上'],
    prDue: ['Hạn nộp (không bắt buộc)', 'Due date (optional)', '截止日期（可选）', '截止日期（可選）', '期限'],
    prSave: ['Lưu và giao cho lớp', 'Save and assign', '保存并布置', '儲存並布置', '保存'],
    prNone: ['Chưa có bài luyện nào.', 'No practice yet.', '还没有练习。', '還沒有練習。', 'まだありません'],
    prResults: ['Kết quả & phân tích', 'Results & analysis', '成绩与分析', '成績與分析', '結果'],
    prDoneN: ['{d}/{n} học viên đã làm', '{d}/{n} students done', '{d}/{n} 位学生已完成', '{d}/{n} 位學生已完成', '{d}/{n}'],
    prDueOn: ['Hạn', 'Due', '截止', '截止', '期限'],
    prLate: ['Quá hạn', 'Overdue', '已过期', '已過期', '期限切れ'],
    prMine: ['Điểm cao nhất của bạn', 'Your best', '你的最高分', '你的最高分', '最高点'],
    prNotYet: ['Chưa làm', 'Not done', '未完成', '未完成', '未'],
    prStudent: ['Học viên', 'Student', '学生', '學生', '学生'],
    prTries: ['lần', 'tries', '次', '次', '回'],
    prTime: ['Thời gian', 'Time', '用时', '用時', '時間'],
    prLast: ['Lần cuối', 'Last', '最近', '最近', '最終'],
    prAvg: ['Điểm TB lớp', 'Class average', '全班平均', '全班平均', '平均'],
    prRate: ['Tỉ lệ hoàn thành', 'Completion', '完成率', '完成率', '完了率'],
    prHard: ['Câu khó nhất (điểm TB thấp nhất)', 'Hardest lines (lowest average)', '最难的句子（平均分最低）', '最難的句子（平均分最低）', '難しい文'],
    prDetail: ['Chi tiết', 'Details', '详情', '詳情', '詳細'],
    prCsv: ['Tải bảng điểm (CSV)', 'Download scores (CSV)', '下载成绩（CSV）', '下載成績（CSV）', 'CSV'],
    prSaved: ['Đã lưu kết quả', 'Result saved', '成绩已保存', '成績已儲存', '保存しました'],
    prWeak: ['Cần kèm thêm', 'Needs help', '需要加强', '需要加強', '要フォロー'],
    prWeakD: ['Học viên có điểm TB dưới 60% hoặc chưa làm', 'Average below 60% or not done', '平均低于 60% 或未完成', '平均低於 60% 或未完成', '60%未満'],
    prRole: ['Vai', 'Role', '角色', '角色', '役'],
    prTyped: ['Đã viết', 'Typed', '写的', '寫的', '入力'],
    prDelQ: ['Xoá bài luyện này và toàn bộ kết quả?', 'Delete this practice and all its results?', '删除此练习及所有成绩？', '刪除此練習及所有成績？', '削除しますか？'],
  });
  const MODES = ['roleplay', 'read', 'dictation'];
  const MODE_T = { roleplay: 'mdRoleplay', read: 'mdRead', dictation: 'mdDictation' };
  const MODE_I = { roleplay: '🎭', read: '🎤', dictation: '✍️' };
  const fmtT = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => o[k]);
  const loc = () => ({ vi: 'vi-VN', en: 'en-GB', zhs: 'zh-CN', zht: 'zh-TW', ja: 'ja-JP' }[S.settings.lang] || 'vi-VN');
  const fmtD = (ms) => (ms ? new Date(ms).toLocaleDateString(loc()) : '');
  const fmtDT = (ms) => (ms ? new Date(ms).toLocaleString(loc(), { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) : '');
  const dur = (s) => (s >= 3600 ? Math.floor(s / 3600) + 'h' + String(Math.floor((s % 3600) / 60)).padStart(2, '0') : s >= 60 ? Math.floor(s / 60) + "'" + String(s % 60).padStart(2, '0') + '"' : (s || 0) + '"');
  const pcls = (p) => (p >= 85 ? 'ok' : p >= 60 ? 'near' : 'bad');
  const myName = () => (S.user && (S.user.name || String(S.user.email || '').split('@')[0])) || '—';

  /* ---------- text → lines ---------- */
  function parse(raw) {
    const out = [];
    String(raw || '').replace(/\r/g, '').split('\n').forEach((l0) => {
      let l = l0.trim(); if (!l) return;
      l = l.replace(/^(\d{1,3}[.、)]|[（(]\d{1,3}[)）])\s*/, '');
      const han = HA.zh.hasHan(l);
      if (!han && out.length && !out[out.length - 1].vi) { out[out.length - 1].vi = l.slice(0, 300); return; }
      if (!han) return;
      let sp = '', zh = l, vi = '';
      const bar = zh.split(/\s*[|｜]\s*/); zh = bar[0]; vi = bar.slice(1).join(' ');
      const m = /^([^：:，,。\s]{1,8})\s*[：:]\s*(.+)$/.exec(zh);
      if (m && !/^https?$/i.test(m[1])) { sp = m[1]; zh = m[2]; }
      out.push({ sp, zh: zh.slice(0, 400), vi: vi.slice(0, 300) });
    });
    return out.slice(0, 200);
  }
  const unparse = (L) => (L || []).map((x) => (x.sp ? x.sp + '：' : '') + x.zh + (x.vi ? ' | ' + x.vi : '')).join('\n');
  const speakersOf = (L) => [...new Set((L || []).map((x) => x.sp).filter(Boolean))];

  /* ---------- editor ---------- */
  function editor(c, P, done) {
    P = P || { modes: ['read', 'dictation'] };
    const m = ui.modal('<h3>🎯 ' + t(P.id ? 'prEdit' : 'prNew') + '</h3><form id="prForm" class="pr-form">' +
      '<label class="fl">' + t('prTitle') + '<input class="input" name="title" maxlength="200" required placeholder="' + esc(t('prTitlePh')) + '" value="' + esc(P.title || '') + '"></label>' +
      '<div class="pr-lab"><b>' + t('prContent') + '</b><label class="btn ghost sm pr-up">📄 ' + t('prUpload') + '<input type="file" id="prFile" accept=".pdf,.docx,application/pdf" hidden></label></div>' +
      '<textarea class="input zh pr-text" name="text" rows="9" placeholder="美玲：喂，大衛，你這個週末有空嗎？ | Alô David, cuối tuần này cậu rảnh không?&#10;大衛：星期天有空。怎麼了？">' + esc(unparse(P.text)) + '</textarea>' +
      '<p class="tiny muted">' + t('prFmt') + '</p><p class="small" id="prInfo"></p>' +
      '<div class="pr-lab"><b>' + t('prModes') + '</b></div><div class="pr-modes">' + MODES.map((k) => '<label class="pr-mode"><input type="checkbox" name="m_' + k + '"' + ((P.modes || []).includes(k) ? ' checked' : '') + '> ' + MODE_I[k] + ' ' + t(MODE_T[k]) + (k === 'roleplay' ? ' <small class="muted" id="prNeed">(' + t('prNeed2') + ')</small>' : '') + '</label>').join('') + '</div>' +
      '<label class="fl">' + t('prDue') + '<input class="input" type="date" name="due" value="' + (P.due ? new Date(P.due).toISOString().slice(0, 10) : '') + '"></label>' +
      '<div class="row end"><button class="btn green">' + t('prSave') + '</button></div></form>', { cls: 'wide' });
    const f = $('#prForm', m);
    const info = () => {
      const L = parse(f.text.value), sp = speakersOf(L);
      $('#prInfo', m).textContent = L.length ? '✓ ' + fmtT(t('prParsed'), { n: L.length, s: sp.length }) + (sp.length ? ' — ' + sp.join('、') : '') : '';
      const rp = f.m_roleplay; rp.disabled = sp.length < 2; if (rp.disabled) rp.checked = false; $('#prNeed', m).hidden = sp.length >= 2;
    };
    f.text.oninput = info; info();
    $('#prFile', m).onchange = async (e) => {
      const file = e.target.files[0]; if (!file) return;
      $('#prInfo', m).textContent = '⏳ ' + t('prReading');
      try {
        const txt = await HA.quiz.fileText(file);
        let L = parse(txt);
        // a short first line without punctuation is the lesson title
        if (L.length > 1 && !L[0].sp && L[0].zh.length <= 16 && !/[，。！？,.!?]/.test(L[0].zh)) { if (!f.title.value) f.title.value = L[0].zh.replace(/\s+/g, ' ').trim(); L = L.slice(1); }
        f.text.value = unparse(L);
        if (!f.title.value) f.title.value = file.name.replace(/\.(pdf|docx)$/i, '').slice(0, 200);
        if (speakersOf(parse(txt)).length >= 2) f.m_roleplay.checked = true;
        info();
      } catch (err) { $('#prInfo', m).textContent = '⚠️ ' + err.message; }
      e.target.value = '';
    };
    f.onsubmit = async (e) => {
      e.preventDefault();
      const L = parse(f.text.value); const modes = MODES.filter((k) => f['m_' + k].checked && !f['m_' + k].disabled);
      if (!L.length || !modes.length) { ui.toast(!L.length ? t('prContent') + '?' : t('prModes') + '?', 'bad'); return; }
      const x = { title: f.title.value.trim().slice(0, 200), text: L, modes, due: f.due.value ? new Date(f.due.value + 'T23:59:59').getTime() : 0, ownerUid: S.user.uid, created: P.created || Date.now(), updated: Date.now() };
      if (P.id) x.id = P.id;
      try { await HA.api.savePractice(c.id, x); ui.closeModal(); ui.toast('✓', 'good'); done && done(); } catch (err) { ui.toast(err.message, 'bad'); }
    };
  }

  /* ---------- students: run a mode and log it ---------- */
  function run(c, P, mode, mine, after) {
    const post = { id: 'pr_' + P.id, lang: 'zh', text: P.text };
    const save = async (r) => {
      const old = mine.find((l) => l.pid === P.id && l.mode === mode);
      const lines = mode === 'roleplay' && old ? (() => { const mp = {}; (old.lines || []).forEach((x) => (mp[x.i] = x)); r.lines.forEach((x) => (mp[x.i] = x)); return Object.values(mp); })() : r.lines;
      const rec = { pid: P.id, uid: S.user.uid, name: myName().slice(0, 80), mode, pct: r.pct, best: Math.max(r.pct, old ? old.best || 0 : 0), tries: (old ? old.tries || 0 : 0) + 1,
        lines: lines.slice(0, 400), secs: r.secs || 0, totalSecs: (old ? old.totalSecs || 0 : 0) + (r.secs || 0), first: old ? old.first || Date.now() : Date.now(), updated: Date.now() };
      try { await HA.api.logPractice(c.id, rec); ui.toast('✓ ' + t('prSaved'), 'good'); after && after(); } catch (e) { ui.toast(e.message, 'bad'); }
    };
    if (mode === 'roleplay') HA.rolePlay(post, { onDone: save });
    else if (mode === 'dictation') HA.dictation(post, { onDone: save });
    else {
      const t0 = Date.now();
      HA.speakCheck(P.text.map((x) => ({ text: x.zh })), { title: P.title, onFinish: (avg, arr) => save({ pct: avg, lines: arr.map((p, i) => ({ i, pct: p })), secs: Math.round((Date.now() - t0) / 1000) }) });
    }
  }

  /* ---------- class page box ---------- */
  async function box(el, c, manage) {
    if (!el || !S.user) return;
    let list = [], logs = [];
    try { [list, logs] = await Promise.all([HA.api.listPractice(c.id), manage ? HA.api.practiceLogs(c.id) : HA.api.myPracticeLogs(c.id)]); } catch (e) { el.innerHTML = ''; return; }
    if (!manage && !list.length) { el.innerHTML = ''; return; }
    const n = (c.members || []).length;
    const card = (P) => {
      const late = P.due && Date.now() > P.due;
      const chips = P.modes.map((k) => {
        if (manage) return '<span class="chip">' + MODE_I[k] + ' ' + t(MODE_T[k]) + '</span>';
        const l = logs.find((x) => x.pid === P.id && x.mode === k);
        return '<button class="btn sm ' + (l ? 'ghost' : 'blue') + ' pr-go" data-pr="' + esc(P.id) + '" data-mode="' + k + '">' + MODE_I[k] + ' ' + t(MODE_T[k]) + (l ? ' <span class="sk-pill ' + pcls(l.best) + '">' + l.best + '%</span>' : '') + '</button>';
      }).join('');
      const done = new Set(logs.filter((l) => l.pid === P.id).map((l) => l.uid)).size;
      return '<div class="pr-card"><div class="pr-top"><b class="zh">' + esc(HA.zh.disp(P.title)) + '</b>' + (P.due ? '<span class="badge ' + (late ? 'warn' : '') + '">' + (late ? t('prLate') : t('prDueOn')) + ' ' + fmtD(P.due) + '</span>' : '') + '</div>' +
        '<div class="small muted zh pr-peek">' + esc(HA.zh.disp(P.text.slice(0, 2).map((x) => (x.sp ? x.sp + '：' : '') + x.zh).join(' '))) + '</div>' +
        '<div class="row wrap pr-acts">' + chips + '</div>' +
        (manage ? '<div class="row wrap pr-acts"><a class="btn sm purple" href="#/class/' + esc(c.id) + '/practice/' + esc(P.id) + '">📊 ' + t('prResults') + '</a><span class="small muted">' + fmtT(t('prDoneN'), { d: done, n }) + '</span><span class="pr-sp"></span><button class="icon-btn" data-pred="' + esc(P.id) + '" title="' + t('prEdit') + '">✎</button><button class="icon-btn" data-prdel="' + esc(P.id) + '">🗑</button></div>' : '') + '</div>';
    };
    el.innerHTML = '<section class="card pr-box"><div class="pr-head"><div><h2>🎯 ' + t('prH') + '</h2>' + (manage ? '<p class="small muted">' + t('prD') + '</p>' : '') + '</div>' +
      (manage ? '<button class="btn green" id="prNew">＋ ' + t('prNew') + '</button>' : '') + '</div>' +
      (list.length ? '<div class="pr-list">' + list.map(card).join('') + '</div>' : '<p class="muted">' + t('prNone') + '</p>') + '</section>';
    const again = () => box(el, c, manage);
    el.onclick = async (e) => {
      if (e.target.closest('#prNew')) return editor(c, null, again);
      const ed = e.target.closest('[data-pred]'); if (ed) return editor(c, list.find((x) => x.id === ed.dataset.pred), again);
      const dl = e.target.closest('[data-prdel]'); if (dl) { if (await ui.confirm(t('prDelQ'))) { await HA.api.deletePractice(c.id, dl.dataset.prdel); again(); } return; }
      const go = e.target.closest('.pr-go'); if (go) run(c, list.find((x) => x.id === go.dataset.pr), go.dataset.mode, logs, again);
    };
  }
  HA.practice = { box, parse };

  /* ---------- teacher: results & analysis ---------- */
  HA.route(/^\/class\/([^/]+)\/practice\/([^/]+)$/, async function (cid, pid) {
    if (!S.user) { view().innerHTML = '<div class="empty card">🔐 ' + t('needLogin') + '</div>'; return; }
    view().innerHTML = '<div class="loading">' + t('loading') + '</div>';
    let c, P, logs;
    try {
      c = (await HA.api.myClasses()).find((x) => x.id === cid) || (HA.isAdmin(S.user) ? await HA.api.getClass(cid) : null);
      if (!c || !(c.ownerUid === S.user.uid || HA.isAdmin(S.user))) throw new Error('403');
      P = (await HA.api.listPractice(cid)).find((x) => x.id === pid); if (!P) throw new Error('404');
      logs = await HA.api.practiceLogs(cid, pid);
    } catch (e) { view().innerHTML = '<div class="empty card">⚠️ ' + esc(e.message) + '</div>'; return; }
    const D = HA.zh.disp;
    // everyone in the class, named from their logs or profile
    const names = {}; logs.forEach((l) => (names[l.uid] = l.name));
    await Promise.all((c.members || []).slice(0, 300).filter((u) => !names[u]).map(async (u) => { const p = await HA.api.getProfile(u).catch(() => null); names[u] = (p && p.name) || u.slice(0, 6); }));
    const uids = [...new Set((c.members || []).concat(logs.map((l) => l.uid)))];
    const L = (u, k) => logs.find((l) => l.uid === u && l.mode === k);
    const avgOf = (u) => { const v = P.modes.map((k) => L(u, k)).filter(Boolean).map((l) => l.best); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / P.modes.length) : -1; };
    const rows = uids.map((u) => ({ u, name: names[u] || '—', avg: avgOf(u), time: P.modes.reduce((a, k) => a + ((L(u, k) || {}).totalSecs || 0), 0), last: Math.max(0, ...P.modes.map((k) => (L(u, k) || {}).updated || 0)) }))
      .sort((a, b) => b.avg - a.avg || a.name.localeCompare(b.name, undefined, { numeric: true }));
    const stat = P.modes.map((k) => { const ls = logs.filter((l) => l.mode === k); return { k, done: ls.length, avg: ls.length ? Math.round(ls.reduce((a, l) => a + l.best, 0) / ls.length) : 0 }; });
    const sentences = HA.dictSentences({ text: P.text });
    const lineText = (k, i) => (k === 'dictation' ? (sentences[i] || {}).zh : (P.text[i] || {}).zh) || '';
    const hard = P.modes.map((k) => {
      const acc = {}; logs.filter((l) => l.mode === k).forEach((l) => (l.lines || []).forEach((x) => { (acc[x.i] = acc[x.i] || []).push(x.pct); }));
      return { k, list: Object.entries(acc).map(([i, v]) => ({ i: +i, avg: Math.round(v.reduce((a, b) => a + b, 0) / v.length), n: v.length })).sort((a, b) => a.avg - b.avg).slice(0, 5) };
    });
    const weak = rows.filter((r) => r.avg < 60);
    const cell = (u, k) => { const l = L(u, k); return l ? '<td><span class="sk-pill ' + pcls(l.best) + '">' + l.best + '%</span><br><small class="muted">' + l.tries + ' ' + t('prTries') + (l.pct !== l.best ? ' · ' + l.pct + '%' : '') + '</small></td>' : '<td><span class="muted small">' + t('prNotYet') + '</span></td>'; };
    view().innerHTML = '<a class="back" href="#/class/' + esc(cid) + '">← ' + esc(c.name) + '</a>' +
      '<div class="page-head"><div><h1>📊 <span class="zh">' + esc(D(P.title)) + '</span></h1><p class="muted">' + P.modes.map((k) => MODE_I[k] + ' ' + t(MODE_T[k])).join(' · ') + (P.due ? ' · ' + t('prDueOn') + ' ' + fmtD(P.due) : '') + ' · ' + P.text.length + ' ' + t('dcSent') + '</p></div>' +
      '<button class="btn ghost" id="prCsv">⬇ ' + t('prCsv') + '</button></div>' +
      '<div class="pr-stats">' + stat.map((s) => '<div class="card pr-stat"><small>' + MODE_I[s.k] + ' ' + t(MODE_T[s.k]) + '</small><div class="pr-ring" style="--p:' + Math.round(100 * s.done / Math.max(1, uids.length)) + '"><b>' + s.done + '/' + uids.length + '</b></div><span>' + t('prRate') + '</span><b class="pr-avg ' + pcls(s.avg) + '">' + (s.done ? s.avg + '%' : '—') + '</b><span>' + t('prAvg') + '</span></div>').join('') +
      '<div class="card pr-stat warn"><small>⚠️ ' + t('prWeak') + '</small><b class="pr-big">' + weak.length + '</b><span class="tiny muted">' + t('prWeakD') + '</span><div class="pr-weak">' + weak.slice(0, 8).map((r) => '<span>' + esc(r.name) + '</span>').join('') + '</div></div></div>' +
      '<div class="card"><table class="tbl pr-tbl"><thead><tr><th>' + t('prStudent') + '</th>' + P.modes.map((k) => '<th>' + MODE_I[k] + ' ' + t(MODE_T[k]) + '</th>').join('') + '<th>' + t('prTime') + '</th><th>' + t('prLast') + '</th><th></th></tr></thead><tbody>' +
      rows.map((r) => '<tr class="' + (r.avg < 0 ? 'pr-none' : '') + '"><td><b>' + esc(r.name) + '</b></td>' + P.modes.map((k) => cell(r.u, k)).join('') + '<td>' + (r.time ? dur(r.time) : '—') + '</td><td><small>' + (r.last ? fmtDT(r.last) : '—') + '</small></td><td>' + (r.avg >= 0 ? '<button class="btn ghost xs" data-prd="' + esc(r.u) + '">' + t('prDetail') + '</button>' : '') + '</td></tr>').join('') + '</tbody></table></div>' +
      '<div class="card"><h3>🔎 ' + t('prHard') + '</h3><div class="pr-hard">' + hard.map((h) => '<div><h4>' + MODE_I[h.k] + ' ' + t(MODE_T[h.k]) + '</h4>' + (h.list.length ? h.list.map((x) => '<div class="pr-hl"><span class="zh">' + esc(D(lineText(h.k, x.i))) + '</span><div class="pl-pb"><i class="' + (x.avg >= 85 ? 'g' : x.avg >= 60 ? 'o' : 'r') + '" style="width:' + x.avg + '%"></i></div><b>' + x.avg + '%</b></div>').join('') : '<p class="muted small">—</p>') + '</div>').join('') + '</div></div>';
    view().onclick = (e) => {
      const d = e.target.closest('[data-prd]');
      if (d) {
        const u = d.dataset.prd;
        ui.modal('<h3>👤 ' + esc(names[u]) + ' · <span class="zh">' + esc(D(P.title)) + '</span></h3>' + P.modes.map((k) => {
          const l = L(u, k);
          if (!l) return '<h4>' + MODE_I[k] + ' ' + t(MODE_T[k]) + '</h4><p class="muted">' + t('prNotYet') + '</p>';
          return '<h4>' + MODE_I[k] + ' ' + t(MODE_T[k]) + ' — <span class="sk-pill ' + pcls(l.best) + '">' + l.best + '%</span> <small class="muted">' + l.tries + ' ' + t('prTries') + ' · ' + dur(l.totalSecs || 0) + ' · ' + fmtDT(l.updated) + '</small></h4>' +
            '<div class="pr-lines">' + (l.lines || []).slice().sort((a, b) => a.i - b.i).map((x) => '<div class="pr-ln"><span class="sk-pill ' + pcls(x.pct) + '">' + x.pct + '%</span><span class="zh">' + esc(D(lineText(k, x.i))) + (x.typed ? '<br><small class="muted">' + t('prTyped') + ': ' + esc(x.typed) + '</small>' : '') + '</span></div>').join('') + '</div>';
        }).join(''), { cls: 'wide' });
      }
      if (e.target.closest('#prCsv')) {
        const head = [t('prStudent')].concat(P.modes.map((k) => t(MODE_T[k]) + ' (best %)'), P.modes.map((k) => t(MODE_T[k]) + ' (' + t('prTries') + ')'), [t('prTime') + ' (s)', t('prLast')]);
        const body = rows.map((r) => [r.name].concat(P.modes.map((k) => (L(r.u, k) ? L(r.u, k).best : '')), P.modes.map((k) => (L(r.u, k) ? L(r.u, k).tries : 0)), [r.time, r.last ? new Date(r.last).toISOString() : '']));
        const csv = '\ufeff' + [head].concat(body).map((a) => a.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\n');
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = (P.title || 'practice').replace(/[\\/:*?"<>|]/g, '_') + '.csv'; a.click();
      }
    };
  });
})();
