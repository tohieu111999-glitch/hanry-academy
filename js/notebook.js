/* Notebook: several notebooks per account (synced to the cloud), word list, review with a chosen number of words, games */
(function () {
  const { esc, $, $$ } = HA.ui;
  const t = HA.t;
  const S = HA.state;
  const view = () => $('#view');
  let cur = null; // selected notebook id, or 'all'

  /* ---------- Review session (kept on this device so a long review can be continued) ---------- */
  const rvKey = () => 'ha_review_' + (S.user ? S.user.email : 'guest');
  HA.review = {
    get() { const r = HA.LS.get(rvKey(), null); return r && r.ws && r.i < r.ws.length ? r : null; },
    set(r) { HA.LS.set(rvKey(), r); },
    clear() { HA.LS.del(rvKey()); },
    start(bk, mode, n) {
      const pool = (mode === 'due' ? HA.nb.due(bk === 'all' ? null : bk) : HA.nb.list(bk === 'all' ? null : bk)).filter((x) => !x.lang || x.lang === 'zh');
      const seen = new Set(); const ws = [];
      HA.ui.shuffle(pool.slice()).forEach((x) => { if (!seen.has(x.w)) { seen.add(x.w); ws.push(x.w); } });
      const pick = n === 'all' ? ws : ws.slice(0, Math.max(1, +n || 20));
      if (!pick.length) { HA.ui.toast(t('nbNoWords'), 'bad'); return false; }
      HA.review.set({ bk, mode, ws: pick, i: 0, known: 0, at: Date.now() });
      return true;
    }
  };

  HA.nb.openReview = (bk) => reviewModal(bk || 'all');
  function reviewModal(bk) {
    const b = bk === 'all' ? null : bk;
    const zh = (l) => l.filter((x) => !x.lang || x.lang === 'zh');
    const uniq = (l) => new Set(zh(l).map((x) => x.w)).size;
    const nAll = uniq(HA.nb.list(b)), nDue = uniq(HA.nb.due(b));
    const old = HA.review.get();
    const m = HA.ui.modal(
      '<h3>🃏 ' + t('nbReviewHow') + ' · ' + esc(bk === 'all' ? t('nbAll') : HA.nb.bookName(bk)) + '</h3>' +
      (old ? '<button class="btn blue full" id="rvResume">▶ ' + t('nbResume') + ' (' + old.i + ' / ' + old.ws.length + ')</button><div class="or-line"><span>' + t('orWord') + '</span></div>' : '') +
      '<label class="chk"><input type="radio" name="rvMode" value="due" ' + (nDue ? 'checked' : '') + '> ' + t('nbModeDue') + ' <b>(' + nDue + ')</b></label>' +
      '<label class="chk"><input type="radio" name="rvMode" value="all" ' + (nDue ? '' : 'checked') + '> ' + t('nbModeAll') + ' <b>(' + nAll + ')</b></label>' +
      '<p class="lbl">' + t('nbCount') + '</p>' +
      '<div class="row wrap rv-counts">' + ['20', '50', '100', '200', '500', 'all'].map((c) => '<button class="btn sm ghost" data-n="' + c + '">' + (c === 'all' ? t('nbCountAll') + ' (<span id="rvMax"></span>)' : c) + '</button>').join('') + '</div>' +
      '<input class="input" id="rvN" type="number" min="1" inputmode="numeric" style="margin-top:8px">' +
      '<p class="tiny muted">' + t('nbRandomNote') + '</p>' +
      '<button class="btn green full lg" id="rvGo">' + t('nbStart') + '</button>', { cls: 'small' });
    const mode = () => ($('[name=rvMode]:checked', m) || {}).value || 'all';
    const max = () => (mode() === 'due' ? nDue : nAll);
    let n = 'all';
    const paint = () => {
      $('#rvMax', m).textContent = max();
      $$('[data-n]', m).forEach((x) => x.classList.toggle('green', x.dataset.n === String(n)));
      $$('[data-n]', m).forEach((x) => { if (x.dataset.n !== 'all') x.disabled = +x.dataset.n > max() && max() > 0; });
      $('#rvN', m).value = n === 'all' ? max() : Math.min(+n, max());
    };
    n = max() > 20 ? '20' : 'all';
    paint();
    $$('[name=rvMode]', m).forEach((r) => { r.onchange = paint; });
    $$('[data-n]', m).forEach((x) => { x.onclick = () => { n = x.dataset.n; paint(); }; });
    $('#rvN', m).oninput = (e) => { const v = Math.floor(+e.target.value); n = v >= max() ? 'all' : v > 0 ? String(v) : n; $$('[data-n]', m).forEach((x) => x.classList.toggle('green', x.dataset.n === String(n))); };
    $('#rvGo', m).onclick = () => { if (HA.review.start(bk, mode(), n)) { HA.ui.closeModal(); location.hash = '#/game/flash?rv=1'; } };
    if (old) $('#rvResume', m).onclick = () => { HA.ui.closeModal(); location.hash = '#/game/flash?rv=1'; };
  }

  function srsChart(list) {
    const n = [0, 0, 0, 0, 0, 0, 0]; list.forEach((x) => { n[Math.min(6, x.box || 0)]++; });
    const max = Math.max(1, ...n);
    const lab = [t('srsNew'), '1', '2', '3', '4', '5', t('srsDeep')];
    return '<div class="card srs"><div class="row between"><b>' + t('srsChart') + '</b><span class="tiny muted">SRS</span></div><div class="srs-bars">' +
      n.map((v, i) => '<div class="srs-col"><span class="srs-v">' + v + '</span><i style="--h:' + Math.max(4, Math.round((v / max) * 100)) + '%;--d:' + (i * 60) + 'ms" class="b' + i + '"></i><small>' + lab[i] + '</small></div>').join('') + '</div></div>';
  }
  function syncLine() {
    const st = HA.nbSync.state;
    if (!S.user || HA.api.mode !== 'firebase') return '<span class="muted">📱 ' + t('nbLocalOnly') + '</span>';
    return st === 'ok' ? '<span class="muted">☁️ ' + t('nbSynced') + '</span>' : st === 'err' ? '<span class="warn-t">⚠️ ' + t('nbSyncErr') + '</span>' : '<span class="muted">⏳ ' + t('nbSyncing') + '</span>';
  }

  function nameModal(title, val, cb) {
    const m = HA.ui.modal('<h3>' + esc(title) + '</h3><input class="input" id="nbNm" maxlength="60" value="' + esc(val || '') + '"><div class="row" style="margin-top:12px;justify-content:flex-end"><button class="btn green" id="nbOk">' + t('ok') + '</button></div>', { cls: 'small' });
    const inp = $('#nbNm', m); inp.focus();
    const go = () => { const v = inp.value.trim(); if (!v) { inp.classList.add('err'); return; } HA.ui.closeModal(); cb(v); };
    $('#nbOk', m).onclick = go; inp.onkeydown = (e) => { if (e.key === 'Enter') go(); };
  }

  function moveModal(w, from) {
    const m = HA.ui.modal('<h3>📁 ' + t('nbMove') + '</h3><p class="zh lg">' + esc(HA.zh.disp(w)) + '</p><div class="col">' +
      HA.nb.books().filter((b) => b.id !== from).map((b) => '<button class="btn ghost full" data-to="' + esc(b.id) + '">' + esc(HA.nb.bookName(b.id)) + '</button>').join('') +
      '<button class="btn ghost full" data-to="__new">＋ ' + t('nbNew') + '</button></div>', { cls: 'small' });
    m.onclick = (e) => {
      const b = e.target.closest('[data-to]'); if (!b) return;
      HA.ui.closeModal();
      if (b.dataset.to === '__new') return nameModal(t('nbNew'), '', (nm) => { HA.nb.move(w, from, HA.nb.addBook(nm)); HA.dispatch(true); });
      HA.nb.move(w, from, b.dataset.to); HA.dispatch(true);
    };
  }

  HA.route(/^\/notebook(?:\/(\w+))?$/, function (tab) {
    tab = tab || 'words';
    const books = HA.nb.books();
    if (!cur || (cur !== 'all' && !books.some((b) => b.id === cur))) cur = HA.nb.active();
    const bk = cur === 'all' ? null : cur;
    const list = HA.nb.list(bk);
    const due = HA.nb.due(bk).length;
    const mastered = list.filter((x) => x.box >= 4).length;
    const zhCount = list.filter((x) => !x.lang || x.lang === 'zh').length;
    const active = HA.nb.active();
    const multi = books.length > 1;
    view().innerHTML =
      '<div class="page-head"><div><h1>⭐ ' + t('navNotebook') + '</h1><p class="muted">' + t('notebookIntro') + '</p><p class="tiny" id="nbSync">' + syncLine() + '</p></div><button class="btn green" id="nbReview">🃏 ' + t('review') + ' (' + due + ')</button></div>' +
      '<div class="nb-books">' +
        (multi ? '<button class="chip-btn ' + (cur === 'all' ? 'on' : '') + '" data-bk="all">📚 ' + t('nbAll') + ' <small>' + HA.nb.list().length + '</small></button>' : '') +
        books.map((b) => '<button class="chip-btn ' + (cur === b.id ? 'on' : '') + '" data-bk="' + esc(b.id) + '">' + (b.id === active && multi ? '📥 ' : '📒 ') + esc(HA.nb.bookName(b.id)) + ' <small>' + HA.nb.list(b.id).length + '</small></button>').join('') +
        '<button class="chip-btn add" id="nbAdd">＋ ' + t('nbNew') + '</button>' +
      '</div>' +
      (bk ? '<div class="row wrap small nb-tools">' +
        (multi ? (bk === active ? '<span class="muted">📥 ' + t('nbSaveTo') + ': <b>' + esc(HA.nb.bookName(bk)) + '</b></span>' : '<button class="btn sm ghost" id="nbDefault">📥 ' + t('nbSetDefault') + '</button>') : '') +
        '<button class="btn sm ghost" id="nbRename">✏️ ' + t('nbRename') + '</button>' +
        (bk !== HA.nb.MAIN ? '<button class="btn sm ghost red-t" id="nbDelBook">🗑 ' + t('nbDelBook') + '</button>' : '') +
      '</div>' : '') +
      '<div class="grid3"><div class="card stat-mini"><b>' + list.length + '</b><span>' + t('words') + '</span></div><div class="card stat-mini"><b>' + due + '</b><span>' + t('dueToday') + '</span></div><div class="card stat-mini"><b>' + mastered + '</b><span>' + t('mastered') + '</span></div></div>' +
      (list.length ? srsChart(list) : '') +
      '<div class="tabs small"><a href="#/notebook" class="' + (tab === 'words' ? 'on' : '') + '">📒 ' + t('wordList') + '</a><a href="#/notebook/games" class="' + (tab === 'games' ? 'on' : '') + '">🎮 ' + t('reviewGames') + '</a></div>' +
      (tab === 'games'
        ? (zhCount < 4 ? '<div class="note">' + t('needWords') + '</div>' : '') + HA.games.hubHTML(bk ? { bk } : {})
        : list.length
          ? '<div class="row between mb wrap"><input class="input" id="nbSearch" placeholder="🔎 ' + t('search') + '"><div class="row"><button class="btn sm ghost" id="nbExport">⬇ CSV</button><label class="btn sm ghost">⬆ ' + t('importF') + '<input type="file" id="nbImport" accept=".csv,.txt" hidden></label></div></div>' +
            '<div class="nb-list" id="nbList">' + list.map((x, i) => {
              const zh = !x.lang || x.lang === 'zh';
              return '<div class="nb-item" data-i="' + i + '"><div class="nb-zh ' + (zh ? 'zh' : '') + '">' + (zh ? HA.R(x.w, { ruby: false }) : esc(x.w)) + '</div><div class="nb-info"><div class="py">' + esc(zh ? HA.zh.phon(x.p) : HA.subjectName(HA.subjectOf(x.lang))) + '</div><div class="small">' + esc(HA.ui.meaningOf(x)).slice(0, 120) + '</div>' + (cur === 'all' && multi ? '<div class="tiny muted">📒 ' + esc(HA.nb.bookName(x.bk)) + '</div>' : '') + '</div>' +
                '<div class="nb-box" title="SRS">' + '●'.repeat(x.box || 0) + '<span class="muted">' + '○'.repeat(6 - (x.box || 0)) + '</span></div><div class="nb-act"><button class="icon-btn" data-speak="' + esc(x.w) + '" data-lang="' + esc(x.lang || 'zh') + '">🔊</button>' + (zh ? '<button class="icon-btn" data-write="' + esc(x.w) + '">✍️</button><a class="icon-btn" href="#/word/' + encodeURIComponent(x.w) + '">🔎</a>' : '') + (multi || books.length ? '<button class="icon-btn" data-move="' + i + '" title="' + esc(t('nbMove')) + '">📁</button>' : '') + '<button class="icon-btn" data-del="' + i + '">🗑</button></div></div>';
            }).join('') + '</div>'
          : '<div class="empty card"><div class="emoji-big">📒</div><p>' + t('notebookEmpty') + '</p><a class="btn green" href="#/vocab">' + t('navVocab') + '</a></div>');
    view().onclick = async (e) => {
      const sp = e.target.closest('[data-speak]'); if (sp) HA.zh.speak(sp.dataset.speak, { lang: sp.dataset.lang });
      const wr = e.target.closest('[data-write]'); if (wr) HA.games.writeModal(wr.dataset.write);
      const del = e.target.closest('[data-del]'); if (del) { const x = list[+del.dataset.del]; HA.nb.remove(x.w, x.bk); HA.dispatch(true); return; }
      const mv = e.target.closest('[data-move]'); if (mv) { const x = list[+mv.dataset.move]; moveModal(x.w, x.bk); return; }
      const bb = e.target.closest('[data-bk]'); if (bb) { cur = bb.dataset.bk; HA.dispatch(true); return; }
      const id = e.target.closest('button') && e.target.closest('button').id;
      if (id === 'nbReview') return reviewModal(cur);
      if (id === 'nbAdd') return nameModal(t('nbNew'), '', (nm) => { cur = HA.nb.addBook(nm); HA.nb.setActive(cur); HA.dispatch(true); });
      if (id === 'nbRename') return nameModal(t('nbRename'), HA.nb.bookName(bk), (nm) => { HA.nb.renameBook(bk, nm); HA.dispatch(true); });
      if (id === 'nbDefault') { HA.nb.setActive(bk); HA.dispatch(true); return; }
      if (id === 'nbDelBook') { if (await HA.ui.confirm(t('nbDelConfirm'))) { HA.nb.deleteBook(bk); cur = HA.nb.MAIN; HA.dispatch(true); } return; }
      if (id === 'nbExport') {
        const csv = '\ufeffword,pinyin,vietnamese,english,language,notebook\n' + list.map((x) => [x.w, x.p, x.vi, x.en, x.lang || 'zh', HA.nb.bookName(x.bk)].map((c) => '"' + String(c || '').replace(/"/g, '""') + '"').join(',')).join('\n');
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'hanry-notebook.csv'; a.click();
      }
    };
    view().oninput = (e) => {
      if (e.target.id !== 'nbSearch') return;
      const q = e.target.value.trim().toLowerCase();
      const qn = HA.zh.normPinyin(q);
      $$('.nb-item').forEach((el) => { const x = list[+el.dataset.i]; el.hidden = !!q && !(x.w.toLowerCase().includes(q) || (qn && HA.zh.normPinyin(x.p).includes(qn)) || ((x.vi || '') + (x.en || '')).toLowerCase().includes(q)); });
    };
    view().onchange = (e) => {
      if (e.target.id !== 'nbImport' || !e.target.files[0]) return;
      const target = bk || active;
      e.target.files[0].text().then((txt) => {
        let n = 0;
        txt.split(/\r?\n/).slice(1).forEach((line) => {
          const cells = line.match(/("([^"]|"")*"|[^,]*)(,|$)/g) || [];
          const c = cells.map((x) => x.replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"'));
          if (c[0] && HA.nb.add({ w: c[0].trim(), p: c[1], vi: c[2], en: c[3], lang: c[4] || (HA.zh.hasHan(c[0]) ? 'zh' : 'en') }, target)) n++;
        });
        HA.ui.toast(t('added') + ' +' + n, 'good'); HA.dispatch(true);
      });
    };
  });

  const onNb = () => location.hash.startsWith('#/notebook') && !document.querySelector('.modal-wrap') && !(document.activeElement && document.activeElement.id === 'nbSearch');
  document.addEventListener('ha:notebook', (e) => { if (e.detail && e.detail.remote && onNb()) HA.dispatch(true); });
  document.addEventListener('ha:nbsync', () => { const el = document.getElementById('nbSync'); if (el) el.innerHTML = syncLine(); });
})();
