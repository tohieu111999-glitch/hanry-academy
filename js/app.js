/* App shell, router, settings, sign-in, profile, boot */
(function () {
  const { esc, $, $$ } = HA.ui;
  const t = HA.t;
  const S = HA.state;
  const view = () => $('#view');

  /* In-app browsers (LINE, Facebook, Zalo…) break Google sign-in. LINE can be told to open the real browser. */
  const UA = navigator.userAgent || '';
  HA.inApp = /FBAN|FBAV|FB_IAB|Instagram|\bLine\/|Zalo|MicroMessenger|KAKAOTALK|TikTok|musical_ly|Messenger/i.test(UA);
  HA.extUrl = () => { const u = new URL(location.href); u.searchParams.set('openExternalBrowser', '1'); return u.toString(); };
  if (/\bLine\//i.test(UA) && !/openExternalBrowser=1/.test(location.search)) { try { location.replace(HA.extUrl()); } catch (e) {} }

  /* ---------- Shell ---------- */
  function navItems() {
    const u = S.user;
    const items = [['#/', 'home', 'navHome'], ['#/learn', 'learn', 'navLearn'], ['#/exams', 'exam', 'navExams'], ['#/vocab', 'vocab', 'navVocab'], ['#/grammar', 'grammar', 'navGrammar'], ['#/notebook', 'notebook', 'navNotebook'], ['#/classes', 'school', 'navClasses']];
    if (u) items.push(['#/u/me', 'users', 'friendsW']);
    if (u) items.push(['#/finals', 'doc', 'navFinals']);
    if (u) items.push(['#/books', 'book', 'navBooks']);
    if (HA.isAdmin(u)) items.push(['#/admin', 'shield', 'navAdmin']);
    return items;
  }
  HA.renderShell = function () {
    document.documentElement.lang = { vi: 'vi', en: 'en', zhs: 'zh-Hans', zht: 'zh-Hant', ja: 'ja' }[S.settings.lang];
    document.documentElement.dataset.theme = S.settings.dark ? 'dark' : 'light';
    document.body.classList.toggle('no-ruby', !S.settings.showRuby);
    const u = S.user;
    const route = (location.hash.split('?')[0].split('/').slice(0, 2).join('/')) || '#/';
    const isActive = (h) => (h === '#/' ? ['#/', '#', '', '#/post', '#/search'].includes(route) : route === h || (h === '#/notebook' && route === '#/game') || (h === '#/exams' && route === '#/exam') || (h === '#/vocab' && route === '#/vocab') || (h === '#/grammar' && route === '#/grammar') || (h === '#/books' && route === '#/books') || (h === '#/u/me' && route === '#/u'));
    $('#side').innerHTML =
      '<a class="logo" href="#/">' + '<span class="logo-full"><img class="lf-light" src="img/logo-full.svg" alt="Hanry Academy"><img class="lf-dark" src="img/logo-full-dark.svg" alt="Hanry Academy"></span>' + '</a>' +
      '<a class="btn green full compose-btn" href="#/compose">' + HA.icon('pen') + ' ' + t('compose') + '</a>' +
      '<nav>' + navItems().map(([h, i, k]) => '<a href="' + h + '" class="' + (isActive(h) ? 'on' : '') + '"><span class="ni">' + HA.icon(i) + '</span><span>' + t(k) + '</span></a>').join('') + '</nav>' +
      '<div class="side-foot"><a href="#/feedback">' + t('navFeedback') + '</a><a href="#/contact">' + t('navContact') + '</a><a href="#/legal/terms">' + t('navTerms') + '</a></div>';
    $('#top').innerHTML =
      '<a class="logo m-only" href="#/">' + '<span class="logo-full"><img class="lf-light" src="img/logo-full.svg" alt="Hanry Academy"><img class="lf-dark" src="img/logo-full-dark.svg" alt="Hanry Academy"></span>' + '</a>' +
      '<div class="top-right">' +
      '<select id="langSel" class="sel" aria-label="' + t('uiLang') + '">' + HA.LANGS.map((l) => '<option value="' + l.code + '"' + (l.code === S.settings.lang ? ' selected' : '') + '>' + l.flag + ' ' + l.name + '</option>').join('') + '</select>' +
      '<button class="seg-btn" id="scriptBtn" title="' + t('script') + '">' + (S.settings.script === 't' ? '繁' : '简') + '</button>' +
      '<button class="seg-btn" id="phonBtn" title="' + t('phonetic') + '">' + (S.settings.phon === 'zhuyin' ? 'ㄅ' : 'pīn') + '</button>' +
      '<button class="icon-btn" id="qsBtn" title="Ctrl+K">' + HA.icon('search') + '</button>' +
      '<button class="icon-btn theme-btn" id="themeBtn" title="' + t('themeToggle') + '">' + HA.icon(S.settings.dark ? 'sun' : 'moon') + '</button>' +
      (HA.showInstall && HA.showInstall() ? '<button class="btn sm ghost install-btn" id="installBtn">' + HA.icon('down') + ' ' + t('installApp') + '</button>' : '') +
      '<button class="icon-btn" id="settingsBtn" title="' + t('settings') + '">' + HA.icon('settings') + '</button>' +
      (u ? '<a class="avatar" href="#/profile" title="' + esc(HA.loginName(u.email)) + '">' + (u.photo ? '<img src="' + esc(u.photo) + '" alt="">' : esc((u.name || u.email)[0].toUpperCase())) + '</a>'
        : '<button class="btn sm blue" id="loginBtn">' + t('login') + '</button>') +
      '</div>';
    $('#bottom').innerHTML = [['#/', 'home', 'navHome'], ['#/learn', 'learn', 'navLearn'], ['#/vocab', 'vocab', 'navVocab'], ['#/notebook', 'notebook', 'navNotebook']]
      .map(([h, i, k]) => '<a href="' + h + '" class="' + (isActive(h) ? 'on' : '') + '"><span>' + HA.icon(i) + '</span><small>' + t(k) + '</small></a>').join('') +
      '<a href="#" id="moreBtn"><span>' + HA.icon('menu') + '</span><small>' + t('more') + '</small></a>';
    $('#foot').innerHTML =
      '<div class="foot-grid">' +
      '<div><div class="logo">' + '<span class="logo-full"><img class="lf-light" src="img/logo-full.svg" alt="Hanry Academy"><img class="lf-dark" src="img/logo-full-dark.svg" alt="Hanry Academy"></span>' + '</div><p class="muted">' + t('tagline') + '</p>' +
      '<p>✉️ <a href="mailto:' + HA.config.contact.email + '">' + HA.config.contact.email + '</a><br>' + HA.config.contact.phones.map((p) => '📞 <a href="tel:' + p.tel + '">' + p.value + '</a>').join('<br>') + '</p></div>' +
      '<div><h4>Hanry Academy</h4><a href="#/">' + t('navHome') + '</a><a href="#/learn">' + t('navLearn') + '</a><a href="#/exams">' + t('navExams') + '</a><a href="#/vocab">' + t('navVocab') + '</a><a href="#/grammar">' + t('navGrammar') + '</a><a href="#/notebook">' + t('navNotebook') + '</a><a href="#/classes">' + t('navClasses') + '</a></div>' +
      '<div><h4>' + t('legal') + '</h4><a href="#/legal/terms">' + t('navTerms') + '</a><a href="#/legal/privacy">' + t('navPrivacy') + '</a><a href="#/legal/rights">' + t('navRights') + '</a><a href="#/legal/copyright">' + t('navCopyright') + '</a><a href="#/legal/community">' + t('navCommunityRules') + '</a><a href="#/legal/cookies">' + t('navCookies') + '</a></div>' +
      '<div><h4>' + t('navContact') + '</h4><a href="#/contact">' + t('navContact') + '</a><a href="#/feedback">' + t('navFeedback') + '</a><a href="#/feedback/copyright">' + t('fbCopyright') + '</a></div>' +
      '</div><p class="tiny muted">© ' + new Date().getFullYear() + ' Hanry Academy. ' + t('footerRights') + ' ' + t('dictCredit') + '</p>';
  };

  function bindShell() {
    document.addEventListener('change', (e) => {
      if (e.target.id === 'langSel') { S.settings.lang = e.target.value; if (e.target.value === 'zht') S.settings.script = 't'; if (e.target.value === 'zhs') S.settings.script = 's'; HA.saveSettings(); HA.ensureDict(); HA.refresh(); }
    });
    document.addEventListener('click', (e) => {
      const el = e.target.closest('button,a');
      const id = el && el.id;
      if (id === 'scriptBtn') { S.settings.script = S.settings.script === 't' ? 's' : 't'; HA.saveSettings(); HA.refresh(); }
      if (id === 'phonBtn') { S.settings.phon = S.settings.phon === 'zhuyin' ? 'pinyin' : 'zhuyin'; HA.saveSettings(); HA.refresh(); }
      if (id === 'settingsBtn') HA.openSettings();
      if (id === 'loginBtn') HA.openLogin();
      if (id === 'moreBtn') { e.preventDefault(); HA.openMore(); }
    });
  }

  HA.openMore = function () {
    const items = [['#/compose', 'pen', 'compose']].concat(navItems().filter((x) => !['#/', '#/learn', '#/vocab', '#/notebook'].includes(x[0])))
      .concat([['#/profile', 'user', 'navProfile'], ['#/feedback', 'chat', 'navFeedback'], ['#/contact', 'mail', 'navContact'], ['#/legal/terms', 'doc', 'navTerms'], ['#/legal/privacy', 'lock', 'navPrivacy'], ['#/legal/rights', 'help', 'navRights']]);
    HA.ui.modal('<h3>' + t('more') + '</h3><div class="more-grid">' + items.map(([h, i, k]) => '<a href="' + h + '" onclick="HA.ui.closeModal()"><span>' + HA.icon(i) + '</span>' + t(k) + '</a>').join('') +
      '<a href="#" onclick="HA.ui.closeModal();HA.openSettings();return false"><span>' + HA.icon('settings') + '</span>' + t('settings') + '</a></div>');
  };

  function voiceOptions(lang) {
    const list = HA.zh.voicesFor(lang);
    const cur = (S.settings.voices || {})[lang];
    if (!list.length) return '<option value="">' + t('noVoice') + '</option>';
    return list.map((v, i) => '<option value="' + esc(v.name) + '"' + ((cur ? v.name === cur : i === 0) ? ' selected' : '') + '>' + esc(v.name) + (i === 0 ? ' ★' : '') + '</option>').join('');
  }
  HA.openSettings = function () {
    const s = S.settings;
    const vlang = s.script === 't' ? 'zht' : 'zh';
    const m = HA.ui.modal(
      '<h3>⚙️ ' + t('settings') + '</h3>' +
      '<label class="fl">' + t('uiLang') + '<select id="s-lang" class="input">' + HA.LANGS.map((l) => '<option value="' + l.code + '"' + (l.code === s.lang ? ' selected' : '') + '>' + l.flag + ' ' + l.name + '</option>').join('') + '</select></label>' +
      '<div class="fl">' + t('script') + '<div class="seg" data-k="script"><button data-v="s" class="' + (s.script === 's' ? 'on' : '') + '">' + t('simplified') + ' 简</button><button data-v="t" class="' + (s.script === 't' ? 'on' : '') + '">' + t('traditional') + ' 繁</button></div></div>' +
      '<div class="fl">' + t('phonetic') + '<div class="seg" data-k="phon"><button data-v="pinyin" class="' + (s.phon === 'pinyin' ? 'on' : '') + '">' + t('pinyin') + ' (hàn)</button><button data-v="zhuyin" class="' + (s.phon === 'zhuyin' ? 'on' : '') + '">' + t('zhuyin') + ' (ㄏㄢˋ)</button></div></div>' +
      '<label class="fl row"><input type="checkbox" id="s-ruby"' + (s.showRuby ? ' checked' : '') + '> ' + t('showPhon') + '</label>' +
      '<label class="fl row"><input type="checkbox" id="s-dark"' + (s.dark ? ' checked' : '') + '> ' + t('darkMode') + '</label>' +
      '<div class="card soft"><b>🔊 ' + t('voiceTitle') + '</b><p class="tiny muted">' + t('voiceHelp') + '</p>' +
      '<label class="fl">' + t('voiceChinese') + '<select id="s-voice" class="input" data-lang="' + vlang + '">' + voiceOptions(vlang) + '</select></label>' +
      '<label class="fl">' + t('speechRate') + ' <input type="range" id="s-rate" min="0.5" max="1.3" step="0.05" value="' + s.rate + '"></label>' +
      '<button class="btn sm blue" id="s-test">▶ ' + t('voiceTest') + '</button></div>' +
      '<button class="btn green full" onclick="HA.ui.closeModal()">' + t('save') + '</button>'
    );
    const sample = '你好！欢迎来到Hanry Academy。今天天气很好，我们一起去公园散步，好吗？';
    m.addEventListener('click', (e) => {
      if (e.target.id === 's-test') HA.zh.speak(sample);
      const b = e.target.closest('.seg button'); if (!b) return;
      const k = b.parentElement.dataset.k; s[k] = b.dataset.v; HA.saveSettings();
      $$('button', b.parentElement).forEach((x) => x.classList.toggle('on', x === b)); HA.refresh();
    });
    m.addEventListener('change', (e) => {
      const id = e.target.id;
      if (id === 's-lang') { s.lang = e.target.value; HA.ensureDict(); }
      if (id === 's-ruby') s.showRuby = e.target.checked;
      if (id === 's-dark') s.dark = e.target.checked;
      if (id === 's-rate') { s.rate = +e.target.value; HA.zh.speak(sample); }
      if (id === 's-voice') { s.voices = Object.assign({}, s.voices, { [e.target.dataset.lang]: e.target.value }); HA.zh.speak(sample); }
      HA.saveSettings(); if (id !== 's-voice' && id !== 's-rate') HA.refresh();
    });
  };

  HA.openLogin = function (tab) {
    const local = HA.api.mode === 'local';
    let mode = tab === 'signup' ? 'signup' : 'login';
    const m = HA.ui.modal(
      '<div class="center"><div class="logo big">' + '<span class="logo-mark"><img src="img/logo.svg" alt=""></span>' + '</div><h3>Hanry Academy</h3></div>' +
      (local ? '<p class="note">' + t('localModeNote') + '</p>' : '') +
      (local ? '' : HA.inApp
        ? '<div class="note warn"><p>⚠️ ' + t('inAppWarn') + '</p><button class="btn white full" id="l-ext">🌐 ' + t('openBrowser') + '</button></div><div class="or-line"><span>' + t('orWord') + '</span></div>'
        : '<button class="btn white full" id="l-google">G ' + t('loginGoogle') + '</button><div class="or-line"><span>' + t('orWord') + '</span></div>') +
      '<div class="seg-tabs"><button class="seg-btn" data-tab="login">' + t('tabLogin') + '</button><button class="seg-btn" data-tab="signup">' + t('tabSignup') + '</button></div>' +
      '<label class="fl">' + t('loginId') + '<input class="input" id="l-id" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="S411234"><small class="muted">' + t('loginIdHint') + '</small></label>' +
      '<label class="fl l-su">' + t('fullName') + '<input class="input" id="l-name" maxlength="40" autocomplete="name"></label>' +
      '<label class="fl">' + t('password') + '<input class="input" id="l-pw" type="password" autocomplete="current-password"></label>' +
      '<label class="fl l-su">' + t('password2') + '<input class="input" id="l-pw2" type="password" autocomplete="new-password"></label>' +
      '<label class="fl row small"><input type="checkbox" id="l-agree"> <span>' + t('agreeTerms') + ' (<a href="#/legal/terms" onclick="HA.ui.closeModal()">' + t('navTerms') + '</a>, <a href="#/legal/privacy" onclick="HA.ui.closeModal()">' + t('navPrivacy') + '</a>)</span></label>' +
      '<p class="tiny muted">' + t('ageNote') + '</p>' +
      '<button class="btn green full" id="l-go"></button>' +
      '<p class="center small"><a href="javascript:void 0" id="l-forgot">' + t('forgotPw') + '</a></p>'
    , { cls: 'small' });
    const setMode = (md) => {
      mode = md;
      $$('[data-tab]', m).forEach((b) => b.classList.toggle('on', b.dataset.tab === md));
      $$('.l-su', m).forEach((x) => { x.style.display = md === 'signup' ? '' : 'none'; });
      $('#l-go', m).textContent = md === 'signup' ? t('tabSignup') : t('tabLogin');
      $('#l-pw', m).autocomplete = md === 'signup' ? 'new-password' : 'current-password';
      $('#l-forgot', m).style.display = md === 'signup' ? 'none' : '';
    };
    setMode(mode);
    $$('[data-tab]', m).forEach((b) => { b.onclick = () => setMode(b.dataset.tab); });
    const agreed = () => { if ($('#l-agree', m).checked) return true; HA.ui.toast(t('mustAgree'), 'bad'); return false; };
    const done = () => { HA.LS.set('ha_consent', { terms: HA.config.legalUpdated, at: Date.now() }); HA.ui.closeModal(); };
    if ($('#l-ext', m)) $('#l-ext', m).onclick = async () => {
      if (/\bLine\//i.test(UA)) { location.href = HA.extUrl(); return; }
      try { await navigator.clipboard.writeText(location.href.split('?')[0].split('#')[0]); HA.ui.toast(t('linkCopied'), 'good'); } catch (e) { HA.ui.toast(location.origin + location.pathname); }
    };
    if ($('#l-google', m)) $('#l-google', m).onclick = async () => { if (!agreed()) return; try { await HA.api.signIn(); done(); } catch (err) { HA.ui.toast(err.message || String(err), 'bad'); } };
    $('#l-forgot', m).onclick = async () => {
      const id = $('#l-id', m).value.trim(); if (!id) { $('#l-id', m).focus(); return HA.ui.toast(t('loginId'), 'bad'); }
      try { await HA.api.resetPassword(id); HA.ui.toast(t('resetSent'), 'good'); } catch (err) { HA.ui.toast(err.message, 'bad'); }
    };
    $('#l-go', m).onclick = async (e) => {
      if (!agreed()) return;
      const id = $('#l-id', m).value.trim(), pw = $('#l-pw', m).value;
      const okId = id.includes('@') ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(id) : /^[a-zA-Z0-9._-]{3,30}$/.test(id);
      if (!okId) { $('#l-id', m).focus(); return HA.ui.toast(t('badLoginId'), 'bad'); }
      if (pw.length < 6) return HA.ui.toast(t('errWeakPw'), 'bad');
      e.target.disabled = true;
      try {
        if (mode === 'signup') {
          const name = $('#l-name', m).value.trim();
          if (!name) { e.target.disabled = false; $('#l-name', m).focus(); return HA.ui.toast(t('fullName'), 'bad'); }
          if (pw !== $('#l-pw2', m).value) { e.target.disabled = false; return HA.ui.toast(t('pwMismatch'), 'bad'); }
          await HA.api.signUp(id, pw, name);
        } else await HA.api.signInPassword(id, pw);
        done();
      } catch (err) { e.target.disabled = false; HA.ui.toast(err.message || String(err), 'bad'); }
    };
  };
  HA.requireLogin = function () { if (S.user) return true; HA.ui.toast(t('needLogin')); HA.openLogin(); return false; };

  /* ---------- Router ---------- */
  const routes = [];
  HA.route = (re, fn) => routes.push([re, fn]);
  HA.refresh = function () { HA.zh.clearCache(); HA.renderShell(); HA.dispatch(true); };
  let lastHash = null;
  HA.dispatch = function (keepScroll) {
    const hash = location.hash || '#/';
    const path = hash.slice(1) || '/';
    HA.ui.hideTip();
    if (hash !== lastHash && !keepScroll) window.scrollTo(0, 0);
    lastHash = hash;
    for (const [re, fn] of routes) {
      const m = path.match(re);
      if (m) {
        const v = view();
        v.onclick = null; v.oninput = null; v.onchange = null; v.onsubmit = null; v.onkeydown = null;
        try { fn(...m.slice(1).map((x) => (x ? decodeURIComponent(x) : x))); } catch (e) { console.error(e); v.innerHTML = '<div class="card">Error: ' + esc(e.message) + '</div>'; }
        return;
      }
    }
    view().innerHTML = '<div class="empty"><h2>404</h2><a class="btn green" href="#/">' + t('navHome') + '</a></div>';
  };
  window.addEventListener('hashchange', () => {
    document.querySelectorAll('.practice-overlay').forEach((o) => o.remove());
    document.body.classList.remove('noscroll');
    HA.zh.stop();
    HA.ui.closeModal();
    HA.renderShell(); HA.dispatch();
  });

  HA.R = (text, opts) => HA.zh.render(text, opts);
  HA.levelOf = (n) => HA.LEVELS.find((l) => l.n === +n) || HA.LEVELS[0];
  HA.subjectOf = (id) => HA.config.subjects.find((s) => s.id === id) || HA.config.subjects[0];
  HA.subjectName = (s) => (S.settings.lang === 'vi' ? s.name : s.en);

  /* ---------- Profile ---------- */
  HA.route(/^\/profile$/, function () {
    const u = S.user;
    const d = S.data;
    const role = HA.roleOf(u);
    view().innerHTML =
      '<div class="card profile"><div class="avatar xl">' + (u && u.photo ? '<img src="' + esc(u.photo) + '" alt="">' : esc(u ? (u.name || u.email)[0].toUpperCase() : '🙂')) + '</div>' +
      '<div><h2>' + esc(u ? u.name || HA.loginName(u.email) : t('guest')) + '</h2>' + (u ? '<p class="muted">' + esc(HA.loginName(u.email)) + '</p><span class="badge ' + role + '">' + t(role === 'admin' ? 'admin' : role === 'teacher' ? 'teacher' : 'student') + '</span>' : '<button class="btn blue" onclick="HA.openLogin()">' + t('login') + '</button>') + '</div></div>' +
      '<div class="grid3"><div class="card stat-mini"><b>⭐ ' + d.notebook.length + '</b><span>' + t('statWords') + '</span></div><div class="card stat-mini"><b>📖 ' + Object.keys(d.lessons).length + '</b><span>' + t('postsRead') + '</span></div><div class="card stat-mini"><b>🧭 ' + Object.keys(d.course || {}).length + '</b><span>' + t('unitsDone') + '</span></div></div>' +
      '<div class="card"><h3>⚙️ ' + t('settings') + '</h3><div class="row wrap"><button class="btn ghost" onclick="HA.openSettings()">' + t('settings') + '</button>' +
      (u ? '<a class="btn ghost" href="#/compose?mine=1">📁 ' + t('myLessons') + '</a>' : '') +
      (u ? '<a class="btn ghost" href="#/u/me">👥 ' + t('myPage') + '</a>' : '') +
      (u && role === 'student' ? '<a class="btn purple" href="#/classes">🔑 ' + t('teacherKey') + '</a>' : '') +
      (u ? '<button class="btn ghost" id="logout">' + t('logout') + '</button>' : '') + '</div></div>' +
      '<div class="card"><h3>🛟 ' + t('yourRights') + '</h3><p class="small">' + t('yourRightsD') + '</p><div class="row wrap"><button class="btn ghost sm" id="exportData">⬇ ' + t('exportData') + '</button><a class="btn ghost sm" href="#/legal/rights">' + t('navRights') + '</a></div></div>' +
      '<div class="card danger-zone"><h3>⚠️</h3><button class="btn ghost" id="clearData">' + t('clearData') + '</button> ' + (u ? '<button class="btn red" id="delAcc">' + t('deleteAccount') + '</button>' : '') + '</div>';
    view().onclick = async (e) => {
      if (e.target.id === 'logout') { await HA.api.signOut(); location.hash = '#/'; }
      if (e.target.id === 'exportData') {
        const blob = new Blob([JSON.stringify({ account: u, settings: S.settings, learning: S.data }, null, 2)], { type: 'application/json' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'hanry-academy-data.json'; a.click();
      }
      if (e.target.id === 'clearData' && (await HA.ui.confirm(t('confirmDelete')))) { HA.LS.del('ha_data_' + (u ? u.email : 'guest')); HA.loadUserData(); HA.refresh(); }
      if (e.target.id === 'delAcc' && (await HA.ui.confirm(t('deleteAccount') + ' — ' + t('confirmDelete')))) {
        try { await HA.api.deleteAccount(); location.hash = '#/'; } catch (err) { HA.ui.toast(err.message, 'bad'); }
      }
    };
  });

  /* ---------- Boot ---------- */
  HA.ensureDict = function () {
    const lang = S.settings.lang === 'vi' ? 'vi' : 'en';
    HA.zh.loadDict(lang);
    if (lang === 'vi') HA.zh.loadHanViet();
  };
  let dictTimer = null;
  document.addEventListener('ha:dict', () => { clearTimeout(dictTimer); dictTimer = setTimeout(() => { HA.zh.clearCache(); if (!document.querySelector('.practice-overlay') && !document.querySelector('.game-live') && !document.querySelector('.composer-form')) HA.dispatch(true); }, 50); });

  HA.boot = function () {
    HA.registerCurated();
    HA.initBackend();
    bindShell();
    HA.ensureDict();
    HA.renderShell();
    HA.dispatch();
    HA.api.onAuth(async (u) => {
      S.user = u;
      if (HA.people) HA.people.reset();
      HA.loadUserData();
      HA.nbSync.start();
      S.bookAccess = false;
      HA.renderShell();
      HA.dispatch(true);
      if (u) { try { S.bookAccess = await HA.api.hasBookAccess(); } catch (e) {} HA.renderShell(); }
    });
    if (!S.settings.cookieOk) {
      const c = document.createElement('div');
      c.className = 'cookie';
      c.innerHTML = '<span>🍪 ' + t('cookieMsg') + ' <a href="#/legal/cookies">' + t('navCookies') + '</a></span><button class="btn sm green">' + t('ok') + '</button>';
      c.querySelector('button').onclick = () => { S.settings.cookieOk = true; HA.saveSettings(); c.remove(); };
      document.body.appendChild(c);
    }
  };
})();
