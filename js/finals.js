/* Ôn tập cuối kỳ: the admin uploads a PDF; only accounts the admin unlocks can open it.
   Firestore: finals/{id} {title, desc, size, parts, created}
              finals/{id}/parts/{n} {d: base64 chunk}            (read: admin or unlocked)
              finalAccess/{id}__{uid|email} {doc, uid?, email?, label, at}
   The PDF never sits on the public site: it is stored in Firestore behind the rules. */
(function () {
  const { esc, $ } = HA.ui;
  const t = HA.t;
  const S = HA.state;
  const view = () => $('#view');
  const CHUNK = 900000;
  const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';

  Object.assign(HA.t.raw, {
    navFinals: ['Ôn tập cuối kỳ', 'Final review', '期末复习', '期末複習', '期末復習'],
    fnIntro: ['Tài liệu ôn tập cuối kỳ. Tài liệu nào được mở khoá cho tài khoản của bạn thì mới xem được.', 'Final review materials. You can open a document once it is unlocked for your account.', '期末复习资料。资料为你的账号解锁后才能查看。', '期末複習資料。資料為你的帳號解鎖後才能查看。', '期末復習資料。アカウントに解放された資料のみ閲覧できます。'],
    fnLogin: ['Đăng nhập để xem tài liệu ôn tập.', 'Sign in to see review materials.', '登录后查看复习资料。', '登入後查看複習資料。', 'ログインして資料を見る。'],
    fnLocked: ['Chưa mở khoá — liên hệ thầy cô hoặc Hanry Academy để được mở.', 'Locked — ask your teacher or Hanry Academy to unlock it.', '未解锁——请联系老师或 Hanry Academy。', '未解鎖——請聯繫老師或 Hanry Academy。', '未解放 — 先生または Hanry Academy に連絡してください。'],
    fnOpen: ['Mở tài liệu', 'Open', '打开', '打開', '開く'],
    fnEmpty: ['Chưa có tài liệu nào.', 'No documents yet.', '暂无资料。', '暫無資料。', '資料はまだありません。'],
    fnUpload: ['Tải tài liệu lên (PDF hoặc bài ôn tập .json)', 'Upload (PDF or lesson .json)', '上传（PDF 或课程 .json）', '上傳（PDF 或課程 .json）', 'アップロード（PDF / .json）'],
    fnTitle: ['Tên tài liệu', 'Title', '标题', '標題', 'タイトル'],
    fnDesc: ['Mô tả ngắn (tuỳ chọn)', 'Short description (optional)', '简介（可选）', '簡介（可選）', '説明（任意）'],
    fnUploading: ['Đang tải lên', 'Uploading', '上传中', '上傳中', 'アップロード中'],
    fnAccess: ['Quyền xem', 'Access', '查看权限', '查看權限', '閲覧権限'],
    fnWho: ['Email hoặc tên đăng nhập (VD: S411…)', 'Email or username (e.g. S411…)', '邮箱或账号（如 S411…）', '電子郵件或帳號（如 S411…）', 'メールまたはユーザー名'],
    fnUnlock: ['Mở khoá', 'Unlock', '解锁', '解鎖', '解放'],
    fnUnlockClass: ['Mở cho cả lớp', 'Unlock for a whole class', '为整个班级解锁', '為整個班級解鎖', 'クラス全員に解放'],
    fnClassNote: ['Học viên vào lớp sau khi mở thì bấm "Mở cho cả lớp" lần nữa.', 'Students who join later need another "Unlock for class".', '之后加入的学生需再按一次。', '之後加入的學生需再按一次。', '後から参加した学生にはもう一度押してください。'],
    fnNobody: ['Chưa mở cho ai.', 'Not unlocked for anyone yet.', '尚未为任何人解锁。', '尚未為任何人解鎖。', 'まだ誰にも解放されていません。'],
    fnLoading: ['Đang tải tài liệu', 'Loading document', '正在加载资料', '正在載入資料', '資料を読み込み中'],
    fnPage: ['Trang', 'Page', '页', '頁', 'ページ'],
    fnResume: ['Đọc tiếp trang', 'Continue at page', '继续阅读第', '繼續閱讀第', '続きから'],
    fnLessonKind: ['Bài ôn tập tương tác', 'Interactive review', '互动复习', '互動複習', 'インタラクティブ復習'],
    fnBadLesson: ['Chỉ nhận file PDF hoặc file bài ôn tập Hanry (.json).', 'Only PDF or Hanry lesson (.json) files.', '仅支持 PDF 或 Hanry 课程文件（.json）。', '僅支援 PDF 或 Hanry 課程檔（.json）。', 'PDF または Hanry 教材（.json）のみ。'],
    fnTooBig: ['File quá lớn (tối đa 15 MB).', 'File too large (max 15 MB).', '文件过大（最多 15 MB）。', '檔案過大（最多 15 MB）。', 'ファイルが大きすぎます（最大 15 MB）。'],
  });

  /* ---------- storage (Firestore, or this browser in demo mode) ---------- */
  const fb = () => (HA.api.mode === 'firebase' && window.firebase ? firebase.firestore() : null);
  const mem = (HA.__finals = HA.__finals || { docs: {}, parts: {}, access: {} });
  const accKey = (id, who) => id + '__' + who;
  const F = {
    async list() {
      const s = fb();
      const l = s ? (await s.collection('finals').get()).docs.map((d) => Object.assign({ id: d.id }, d.data())) : Object.values(mem.docs);
      return l.sort((a, b) => (b.created || 0) - (a.created || 0));
    },
    async canOpen(id) {
      const u = S.user; if (!u) return false; if (HA.isAdmin(u)) return true;
      const s = fb();
      if (!s) return !!(mem.access[accKey(id, u.uid)] || mem.access[accKey(id, (u.email || '').toLowerCase())]);
      const ok = async (k) => { try { return (await s.collection('finalAccess').doc(k).get()).exists; } catch (e) { return false; } };
      return (await ok(accKey(id, u.uid))) || (await ok(accKey(id, (u.email || '').toLowerCase())));
    },
    async load(id, n, onProg) {
      const s = fb(); let b64 = '';
      for (let i = 0; i < n; i++) {
        b64 += s ? (await s.collection('finals').doc(id).collection('parts').doc(String(i)).get()).data().d : mem.parts[id][i];
        onProg && onProg((i + 1) / n);
      }
      const bin = atob(b64); const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    },
    async upload(meta, file, onProg) {
      const b64 = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(file); });
      const parts = []; for (let i = 0; i < b64.length; i += CHUNK) parts.push(b64.slice(i, i + CHUNK));
      const id = 'f-' + Date.now().toString(36);
      const doc = { title: meta.title, desc: meta.desc || '', size: file.size, parts: parts.length, created: Date.now(), kind: meta.kind || 'pdf' };
      const s = fb();
      if (!s) { mem.docs[id] = Object.assign({ id }, doc); mem.parts[id] = parts; onProg && onProg(1); return id; }
      for (let i = 0; i < parts.length; i++) { await s.collection('finals').doc(id).collection('parts').doc(String(i)).set({ d: parts[i] }); onProg && onProg((i + 1) / parts.length); }
      await s.collection('finals').doc(id).set(doc);
      return id;
    },
    async remove(id, n) {
      const s = fb();
      if (!s) { delete mem.docs[id]; delete mem.parts[id]; Object.keys(mem.access).forEach((k) => k.startsWith(id + '__') && delete mem.access[k]); return; }
      for (const g of await F.grants(id)) await s.collection('finalAccess').doc(g.id).delete();
      for (let i = 0; i < n; i++) await s.collection('finals').doc(id).collection('parts').doc(String(i)).delete();
      await s.collection('finals').doc(id).delete();
    },
    async grants(id) {
      const s = fb();
      const l = s ? (await s.collection('finalAccess').where('doc', '==', id).get()).docs.map((d) => Object.assign({ id: d.id }, d.data())) : Object.keys(mem.access).filter((k) => k.startsWith(id + '__')).map((k) => Object.assign({ id: k }, mem.access[k]));
      return l.sort((a, b) => (b.at || 0) - (a.at || 0));
    },
    async grant(id, who) {   // who: {email} or {uid, label}
      const k = accKey(id, who.uid || who.email);
      const d = { doc: id, label: who.label || HA.loginName(who.email), at: Date.now(), by: S.user.email };
      if (who.uid) d.uid = who.uid; else d.email = who.email;
      const s = fb(); if (!s) { mem.access[k] = d; return; }
      await s.collection('finalAccess').doc(k).set(d);
    },
    async revoke(k) { const s = fb(); if (!s) { delete mem.access[k]; return; } await s.collection('finalAccess').doc(k).delete(); },
    async userName(uid) { const s = fb(); if (!s) return ''; try { const d = await s.collection('users').doc(uid).get(); return d.exists ? d.data().name || HA.loginName(d.data().email) : ''; } catch (e) { return ''; } },
  };
  HA.finals = F;

  const mb = (n) => (n / 1048576).toFixed(1) + ' MB';

  /* ---------- list page ---------- */
  HA.route(/^\/finals$/, async function () {
    if (!S.user) { view().innerHTML = '<div class="card empty"><p>' + HA.icon('lock') + ' ' + t('fnLogin') + '</p><button class="btn blue" onclick="HA.openLogin()">' + t('login') + '</button></div>'; return; }
    view().innerHTML = '<div class="loading"></div>';
    const admin = HA.isAdmin(S.user);
    let docs = [];
    try { docs = await F.list(); } catch (e) { HA.ui.toast(e.message, 'bad'); }
    const open = await Promise.all(docs.map((d) => F.canOpen(d.id)));
    view().innerHTML = '<div class="page-head"><div><h1>' + t('navFinals') + '</h1><p class="muted">' + t('fnIntro') + '</p></div></div>' +
      (admin ? '<form class="card fn-up" id="fnUp"><h3>' + HA.icon('up') + ' ' + t('fnUpload') + '</h3><div class="grid2"><input class="input" name="title" maxlength="160" placeholder="' + t('fnTitle') + '"><input class="input" name="desc" maxlength="300" placeholder="' + t('fnDesc') + '"></div><div class="row gap wrap mt"><input type="file" name="file" accept="application/pdf,.json,application/json" required><button class="btn blue">' + t('fnUpload') + '</button></div><div class="fn-prog" hidden><i></i></div></form>' : '') +
      '<div class="fn-list">' + (docs.length ? docs.map((d, i) => {
        const pg = (S.data.finalsPage || {})[d.id];
        return '<div class="card fn-item st"><div class="fn-ic">' + HA.icon(open[i] ? 'doc' : 'lock') + '</div><div class="fn-main"><h3>' + esc(d.title) + '</h3>' + (d.desc ? '<p class="muted small">' + esc(d.desc) + '</p>' : '') + '<p class="tiny muted">' + (d.kind === 'lesson' ? t('fnLessonKind') : 'PDF · ' + mb(d.size || 0)) + '</p>' +
          (open[i] ? '' : '<p class="small fn-lock">' + t('fnLocked') + '</p>') + '</div><div class="fn-act">' +
          (open[i] ? '<a class="btn blue" href="#/finals/' + esc(d.id) + '">' + (d.kind === 'lesson' ? (HA.lessonProgress ? HA.lessonProgress(d.id) : t('fnOpen')) : pg > 1 ? t('fnResume') + ' ' + pg : t('fnOpen')) + '</a>' : '') +
          (admin ? '<button class="btn ghost sm" data-acc="' + esc(d.id) + '">' + HA.icon('key') + ' ' + t('fnAccess') + '</button><button class="icon-btn" data-del="' + esc(d.id) + '" title="' + t('delete') + '">' + HA.icon('trash') + '</button>' : '') +
          '</div></div>';
      }).join('') : '<div class="card empty">' + t('fnEmpty') + '</div>') + '</div>';
    const up = $('#fnUp');
    if (up) up.onsubmit = async (e) => {
      e.preventDefault();
      const f = up.file.files[0]; if (!f) return;
      if (f.size > 15 * 1048576) return HA.ui.toast(t('fnTooBig'), 'bad');
      const bar = up.querySelector('.fn-prog'); bar.hidden = false; up.querySelector('button').disabled = true;
      try {
        const meta = { title: up.title.value.trim(), desc: up.desc.value.trim(), kind: 'pdf' };
        if (/\.json$/i.test(f.name) || f.type === 'application/json') {
          let L; try { L = JSON.parse(await f.text()); } catch (er) { throw new Error('JSON ✗'); }
          if (!L || L.type !== 'hanry-lesson' || !Array.isArray(L.sections)) throw new Error(t('fnBadLesson'));
          meta.kind = 'lesson'; meta.title = meta.title || L.title || f.name; meta.desc = meta.desc || L.subtitle || '';
        } else if (!/pdf$/i.test(f.type) && !/\.pdf$/i.test(f.name)) throw new Error(t('fnBadLesson'));
        meta.title = meta.title || f.name.replace(/\.[^.]+$/, '');
        await F.upload(meta, f, (p) => (bar.firstChild.style.width = Math.round(p * 100) + '%'));
        HA.ui.toast(t('fnUpload') + ' ✓', 'good'); HA.dispatch(true);
      } catch (err) { HA.ui.toast(err.message, 'bad'); up.querySelector('button').disabled = false; bar.hidden = true; }
    };
    view().onclick = async (e) => {
      const a = e.target.closest('[data-acc]'); if (a) return accessModal(docs.find((d) => d.id === a.dataset.acc));
      const del = e.target.closest('[data-del]');
      if (del && (await HA.ui.confirm(t('confirmDelete')))) { const d = docs.find((x) => x.id === del.dataset.del); try { await F.remove(d.id, d.parts); HA.dispatch(true); } catch (err) { HA.ui.toast(err.message, 'bad'); } }
    };
  });

  /* ---------- admin: who can open a document ---------- */
  async function accessModal(d) {
    let classes = [];
    try { classes = (await HA.api.allClasses()).sort((a, b) => (b.created || 0) - (a.created || 0)); } catch (e) {}
    HA.ui.modal('<h2>' + HA.icon('key') + ' ' + t('fnAccess') + '</h2><p class="muted small">' + esc(d.title) + '</p>' +
      '<div class="row gap"><input class="input" id="fnWho" placeholder="' + t('fnWho') + '"><button class="btn blue" id="fnAdd">' + t('fnUnlock') + '</button></div>' +
      (classes.length ? '<div class="row gap mt"><select class="input" id="fnCls">' + classes.map((c) => '<option value="' + esc(c.id) + '">' + esc(c.name) + ' · ' + (c.members || []).length + ' 👥</option>').join('') + '</select><button class="btn ghost" id="fnAddCls">' + t('fnUnlockClass') + '</button></div><p class="tiny muted">' + t('fnClassNote') + '</p>' : '') +
      '<ul class="fn-grants mt" id="fnGrants"><li class="muted">…</li></ul>');
    const q = (s) => document.querySelector(s);
    const load = async () => {
      const l = await F.grants(d.id);
      q('#fnGrants').innerHTML = l.length ? l.map((g) => '<li><span>' + HA.icon(g.uid ? 'user' : 'mail') + ' ' + esc(g.label || g.email || g.uid) + (g.cls ? ' <small class="muted">· ' + esc(g.cls) + '</small>' : '') + '</span><button class="icon-btn" data-rv="' + esc(g.id) + '">' + HA.icon('x') + '</button></li>').join('') : '<li class="muted">' + t('fnNobody') + '</li>';
    };
    load();
    q('#fnAdd').onclick = async () => {
      const v = q('#fnWho').value.trim(); if (!v) return;
      const em = HA.loginToEmail(v);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return HA.ui.toast(t('invalidEmail'), 'bad');
      try { await F.grant(d.id, { email: em }); q('#fnWho').value = ''; load(); } catch (e) { HA.ui.toast(e.message, 'bad'); }
    };
    const bc = q('#fnAddCls');
    if (bc) bc.onclick = async () => {
      const c = classes.find((x) => x.id === q('#fnCls').value); if (!c) return;
      bc.disabled = true;
      try {
        for (const uid of c.members || []) await F.grant(d.id, { uid, label: (await F.userName(uid)) || uid.slice(0, 8) });
        HA.ui.toast(t('fnUnlockClass') + ': ' + (c.members || []).length + ' ✓', 'good'); load();
      } catch (e) { HA.ui.toast(e.message, 'bad'); }
      bc.disabled = false;
    };
    q('#fnGrants').onclick = async (e) => { const b = e.target.closest('[data-rv]'); if (!b) return; try { await F.revoke(b.dataset.rv); load(); } catch (err) { HA.ui.toast(err.message, 'bad'); } };
  }

  /* ---------- reader ---------- */
  let libP = null;
  const loadLib = () => libP || (libP = new Promise((res, rej) => {
    if (window.pdfjsLib) return res(window.pdfjsLib);
    const s = document.createElement('script'); s.src = PDFJS + 'pdf.min.js';
    s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js'; res(window.pdfjsLib); };
    s.onerror = () => { libP = null; rej(new Error('pdf.js')); };
    document.head.appendChild(s);
  }));
  const cache = {};
  const watermark = (txt) => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="260" height="170"><text x="10" y="100" transform="rotate(-24 130 85)" font-family="Inter,Arial" font-size="15" fill="#123B79" fill-opacity=".07">' + String(txt).replace(/[<&>"]/g, '') + '</text></svg>';
    return 'url("data:image/svg+xml;utf8,' + encodeURIComponent(svg) + '")';
  };

  HA.route(/^\/finals\/([^/]+)$/, async function (id) {
    if (!S.user) { view().innerHTML = '<div class="card empty"><button class="btn blue" onclick="HA.openLogin()">' + t('login') + '</button></div>'; return; }
    view().innerHTML = '<div class="loading"></div>';
    const d = (await F.list().catch(() => [])).find((x) => x.id === id);
    if (!d || !(await F.canOpen(id))) { view().innerHTML = '<div class="card empty"><p>' + HA.icon('lock') + ' ' + t('fnLocked') + '</p><a class="btn ghost" href="#/finals">← ' + t('navFinals') + '</a></div>'; return; }
    if (d.kind === 'lesson') {
      if (!cache[id]) { try { cache[id] = JSON.parse(new TextDecoder().decode(await F.load(id, d.parts))); } catch (e) { view().innerHTML = '<div class="card empty bad">' + esc(e.message) + '</div>'; return; } }
      return HA.renderLesson(id, d, cache[id]);
    }
    view().innerHTML = '<div class="pdf-bar"><a class="icon-btn" href="#/finals">' + HA.icon('back') + '</a><b class="pdf-t">' + esc(d.title) + '</b><span class="pdf-pg"><input id="pgIn" type="number" min="1" value="1"> / <span id="pgN">…</span></span><button class="icon-btn" id="zOut">−</button><button class="icon-btn" id="zIn">+</button></div>' +
      '<div class="pdf-load card"><p>' + t('fnLoading') + '…</p><div class="fn-prog"><i id="ldBar"></i></div></div><div class="pdf-pages" id="pdfPages"></div>';
    let pdf;
    try {
      const [lib, data] = await Promise.all([loadLib(), cache[id] ? Promise.resolve(cache[id]) : F.load(id, d.parts, (p) => { const b = $('#ldBar'); if (b) b.style.width = Math.round(p * 100) + '%'; })]);
      cache[id] = data;
      pdf = await lib.getDocument({ data: data.slice() }).promise;
    } catch (e) { const l = $('.pdf-load'); if (l) l.innerHTML = '<p class="bad">' + esc(e.message) + '</p>'; return; }
    if (!$('#pdfPages')) return;
    $('.pdf-load').remove();
    const N = pdf.numPages; $('#pgN').textContent = N; $('#pgIn').max = N;
    const wrap = $('#pdfPages');
    wrap.style.setProperty('--wm', watermark(HA.loginName(S.user.email) + ' · Hanry Academy'));
    const first = await pdf.getPage(1); const vp0 = first.getViewport({ scale: 1 });
    let zoom = S.settings.pdfZoom || 1;
    const pages = [];
    for (let i = 1; i <= N; i++) { const p = document.createElement('div'); p.className = 'pdf-p'; p.dataset.n = i; p.style.aspectRatio = vp0.width + ' / ' + vp0.height; wrap.appendChild(p); pages.push(p); }
    const applyZoom = () => { wrap.style.setProperty('--z', zoom); };
    applyZoom();
    const render = async (el) => {
      if (el.dataset.done === String(zoom)) return; el.dataset.done = String(zoom);
      const page = await pdf.getPage(+el.dataset.n);
      const w = el.clientWidth || wrap.clientWidth;
      const vp = page.getViewport({ scale: (w / vp0.width) * Math.min(window.devicePixelRatio || 1, 2.5) });
      const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
      await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      el.querySelectorAll('canvas,.textLayer,.pdf-hit').forEach((x) => x.remove()); el.appendChild(c);
      try {   // invisible text layer on top of the image: tap a Chinese word to look it up
        const css = page.getViewport({ scale: w / vp0.width });
        const tl = document.createElement('div'); tl.className = 'textLayer'; tl.style.setProperty('--scale-factor', css.scale);
        el.appendChild(tl);
        await window.pdfjsLib.renderTextLayer({ textContentSource: await page.getTextContent(), container: tl, viewport: css, textDivs: [] }).promise;
      } catch (e) {}
    };
    const io = new IntersectionObserver((es) => es.forEach((en) => en.isIntersecting && render(en.target)), { rootMargin: '900px 0px' });
    pages.forEach((p) => io.observe(p));
    let cur = 1;
    const seen = new IntersectionObserver((es) => {
      es.forEach((en) => { if (en.isIntersecting) { cur = +en.target.dataset.n; const inp = $('#pgIn'); if (inp && document.activeElement !== inp) inp.value = cur; S.data.finalsPage = S.data.finalsPage || {}; S.data.finalsPage[id] = cur; } });
    }, { rootMargin: '-45% 0px -45% 0px' });
    pages.forEach((p) => seen.observe(p));
    const go = (n) => { n = Math.max(1, Math.min(N, n | 0)); pages[n - 1].scrollIntoView({ block: 'start' }); };
    const resume = (S.data.finalsPage || {})[id]; if (resume > 1) setTimeout(() => go(resume), 60);
    $('#pgIn').onchange = (e) => go(+e.target.value);
    const rezoom = (z) => { const n = cur; zoom = Math.max(0.6, Math.min(2.4, Math.round(z * 10) / 10)); S.settings.pdfZoom = zoom; HA.saveSettings(); applyZoom(); pages.forEach((p) => { p.dataset.done = ''; }); go(n); pages.slice(Math.max(0, n - 2), n + 2).forEach(render); };
    $('#zIn').onclick = () => rezoom(zoom + 0.2);
    $('#zOut').onclick = () => rezoom(zoom - 0.2);
    wrap.oncontextmenu = (e) => e.preventDefault();
    wrap.addEventListener('click', (e) => {
      const sp = e.target.closest('.textLayer span'); if (!sp) return;
      const node = sp.firstChild; if (!node || node.nodeType !== 3) return;
      let off = -1;
      if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(e.clientX, e.clientY); if (r && r.startContainer === node) off = r.startOffset; }
      else if (document.caretPositionFromPoint) { const r = document.caretPositionFromPoint(e.clientX, e.clientY); if (r && r.offsetNode === node) off = r.offset; }
      const text = node.textContent;
      if (off < 0) {   // fall back to measuring each character
        for (let i = 0; i < text.length; i++) { const r = document.createRange(); r.setStart(node, i); r.setEnd(node, i + 1); const b = r.getBoundingClientRect(); if (e.clientX >= b.left && e.clientX <= b.right) { off = i; break; } }
      }
      if (off < 0) return;
      // the caret lands between characters: prefer the character under the finger
      const ch = (i) => { const r = document.createRange(); r.setStart(node, i); r.setEnd(node, i + 1); return r.getBoundingClientRect(); };
      if (off > 0 && (off >= text.length || e.clientX < ch(off).left)) off--;
      let pos = 0, tok = null;
      for (const tk of HA.zh.analyze(text)) { const L = tk.text.length; if (off >= pos && off < pos + L) { tok = Object.assign({ start: pos }, tk); break; } pos += L; }
      if (!tok || !tok.han) return;
      e.stopPropagation();
      const r = document.createRange(); r.setStart(node, tok.start); r.setEnd(node, tok.start + tok.text.length);
      const b = r.getBoundingClientRect(), pb = sp.closest('.pdf-p').getBoundingClientRect();
      wrap.querySelectorAll('.pdf-hit').forEach((x) => x.remove());
      const hit = document.createElement('span'); hit.className = 'w pdf-hit'; hit.dataset.w = tok.text; hit.dataset.lang = 'zh';
      Object.assign(hit.style, { left: b.left - pb.left - 2 + 'px', top: b.top - pb.top - 2 + 'px', width: b.width + 4 + 'px', height: b.height + 4 + 'px' });
      sp.closest('.pdf-p').appendChild(hit);
      hit.click();
    });
    const save = () => HA.saveData();
    window.addEventListener('hashchange', save, { once: true });
  });
})();
