/* State, persistence and backend adapters (local / Firebase) */
(function () {
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  HA.LS = LS;
  const today = () => new Date().toISOString().slice(0, 10);
  HA.today = today;

  const defSettings = { lang: 'vi', script: 't', phon: 'pinyin', showRuby: false, showTrans: false, dark: false, rate: 0.85, dailyGoal: 30, cookieOk: false };
  const navLang = (navigator.language || 'vi').toLowerCase();
  if (!LS.get('ha_settings')) {
    if (navLang.startsWith('ja')) defSettings.lang = 'ja';
    else if (/zh-(tw|hk|hant)/.test(navLang)) { defSettings.lang = 'zht'; defSettings.script = 't'; defSettings.phon = 'zhuyin'; }
    else if (navLang.startsWith('zh')) { defSettings.lang = 'zhs'; defSettings.script = 's'; }
    if (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) defSettings.dark = true;
  }
  const S = (HA.state = {
    settings: Object.assign({}, defSettings, LS.get('ha_settings', {})),
    user: null
  });
  HA.saveSettings = () => LS.set('ha_settings', S.settings);
  // v3: reading shows plain characters; pinyin/zhuyin and translations appear only when the reader turns them on
  if (!S.settings.plainV3) { S.settings.showRuby = false; S.settings.showTrans = false; S.settings.plainV3 = true; HA.saveSettings(); }
  // Link options, e.g. ?script=t&phon=zhuyin&lang=vi  (script: s|t, phon: pinyin|zhuyin)
  try {
    const q = new URLSearchParams(location.search);
    if (['s', 't'].includes(q.get('script'))) S.settings.script = q.get('script');
    if (['pinyin', 'zhuyin'].includes(q.get('phon'))) S.settings.phon = q.get('phon');
    if (['vi', 'en', 'zhs', 'zht', 'ja'].includes(q.get('lang'))) S.settings.lang = q.get('lang');
    if (q.toString()) HA.saveSettings();
  } catch (e) {}

  /* ---------- Per-user learning data (stored on device) ---------- */
  const uk = () => 'ha_data_' + (S.user ? S.user.email : 'guest');
  function blankData() { return { xp: 0, streak: 0, lastDay: null, days: {}, lessons: {}, notebook: [], games: {}, history: [] }; }
  S.data = LS.get(uk(), blankData());
  HA.loadUserData = () => { S.data = Object.assign(blankData(), LS.get(uk(), {})); };
  HA.saveData = () => LS.set(uk(), S.data);

  HA.addXP = function (n) {
    const d = S.data, t = today();
    d.xp += n;
    d.days[t] = (d.days[t] || 0) + n;
    if (d.lastDay !== t) {
      const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
      d.streak = d.lastDay === y ? d.streak + 1 : 1;
      d.lastDay = t;
    }
    HA.saveData();
    document.dispatchEvent(new CustomEvent('ha:stats'));
  };
  HA.streakNow = () => {
    const d = S.data; if (!d.lastDay) return 0;
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    return d.lastDay === today() || d.lastDay === y ? d.streak : 0;
  };
  HA.lessonProgress = (id) => S.data.lessons[id] || { parts: {} };
  HA.markPart = function (id, part, score) {
    const l = S.data.lessons[id] || (S.data.lessons[id] = { parts: {} });
    l.parts[part] = Math.max(l.parts[part] || 0, score == null ? 100 : score);
    const need = ['read', 'vocab', 'grammar', 'quiz', 'practice'];
    l.done = need.every((p) => l.parts[p] != null);
    HA.saveData();
  };

  /* ---------- Notebooks (several per account) with spaced repetition (Leitner boxes), synced to the cloud ---------- */
  const BOX_DAYS = [0, 1, 2, 4, 8, 16, 32];
  const MAIN = 'main';
  const nbKey = (x) => (x.bk || MAIN) + '\u0001' + x.w;
  const D = () => {
    const d = S.data;
    if (!d.nbBooks) d.nbBooks = [{ id: MAIN, name: '', ts: 0 }];
    if (!d.nbDel) d.nbDel = {};
    d.notebook.forEach((x) => { if (!x.bk) x.bk = MAIN; if (!x.ts) x.ts = x.added || 1; });
    return d;
  };
  const changed = () => { HA.saveData(); if (HA.nbSync) HA.nbSync.dirty(); document.dispatchEvent(new CustomEvent('ha:notebook')); };
  const touch = (x) => { x.ts = Date.now(); };
  HA.nb = {
    MAIN,
    books: () => D().nbBooks.filter((b) => !b.del),
    bookName: (id) => { const b = D().nbBooks.find((x) => x.id === id); return !b || (id === MAIN && !b.name) ? HA.t('nbMain') : b.name; },
    active() { const a = D().nbActive; return HA.nb.books().some((b) => b.id === a) ? a : MAIN; },
    setActive(id) { D().nbActive = id; HA.saveData(); },
    addBook(name) {
      const id = 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      D().nbBooks.push({ id, name: String(name).slice(0, 60), ts: Date.now() }); changed(); return id;
    },
    renameBook(id, name) { const b = D().nbBooks.find((x) => x.id === id); if (!b) return; b.name = String(name).slice(0, 60); touch(b); changed(); },
    deleteBook(id) {
      if (id === MAIN) return;
      const d = D(), b = d.nbBooks.find((x) => x.id === id); if (!b) return;
      b.del = true; touch(b);
      d.notebook.filter((x) => x.bk === id).forEach((x) => { d.nbDel[nbKey(x)] = Date.now(); });
      d.notebook = d.notebook.filter((x) => x.bk !== id);
      if (d.nbActive === id) d.nbActive = MAIN;
      changed();
    },
    list: (bk) => (bk ? D().notebook.filter((x) => x.bk === bk) : D().notebook),
    has: (w, bk) => D().notebook.some((x) => x.w === w && (!bk || x.bk === bk)),
    add(item, bk) {
      bk = bk || HA.nb.active();
      if (!item || !item.w || HA.nb.has(item.w, bk)) return false;
      const now = Date.now(), d = D();
      const it = { w: item.w, lang: item.lang || 'zh', p: item.p || '', m: item.m || '', vi: item.vi || '', en: item.en || '', added: now, box: 0, due: today(), bk, ts: now };
      if (item.ex) { it.ex = String(item.ex).slice(0, 200); it.exv = String(item.exv || '').slice(0, 200); }
      d.notebook.unshift(it);
      delete d.nbDel[bk + '\u0001' + item.w];
      changed(); return true;
    },
    remove(w, bk) {
      const d = D();
      d.notebook.filter((x) => x.w === w && (!bk || x.bk === bk)).forEach((x) => { d.nbDel[nbKey(x)] = Date.now(); });
      d.notebook = d.notebook.filter((x) => !(x.w === w && (!bk || x.bk === bk)));
      changed();
    },
    move(w, from, to) {
      if (from === to) return;
      const d = D(), it = d.notebook.find((x) => x.w === w && x.bk === from); if (!it) return;
      d.nbDel[nbKey(it)] = Date.now();
      if (HA.nb.has(w, to)) d.notebook = d.notebook.filter((x) => x !== it);
      else { it.bk = to; touch(it); delete d.nbDel[nbKey(it)]; }
      changed();
    },
    toggle(item) { if (HA.nb.has(item.w)) { HA.nb.remove(item.w); return false; } HA.nb.add(item); return true; },
    grade(w, ok) {
      const its = D().notebook.filter((x) => x.w === w); if (!its.length) return;
      its.forEach((it) => {
        it.box = ok ? Math.min((it.box || 0) + 1, BOX_DAYS.length - 1) : 0;
        it.due = new Date(Date.now() + BOX_DAYS[it.box] * 864e5).toISOString().slice(0, 10);
        touch(it);
      });
      changed();
    },
    due: (bk) => HA.nb.list(bk).filter((x) => !x.due || x.due <= today()),
    /* merge two notebook states: newest change of every word / book wins; deletions are remembered for 120 days */
    merge(a, b) {
      const del = Object.assign({}, a.del || {});
      Object.entries(b.del || {}).forEach(([k, v]) => { if (!(del[k] >= v)) del[k] = v; });
      const items = new Map();
      [].concat(a.items || [], b.items || []).forEach((x) => {
        if (!x || !x.w) return; x.bk = x.bk || MAIN; x.ts = x.ts || x.added || 1;
        const k = nbKey(x), o = items.get(k); if (!o || x.ts > o.ts) items.set(k, x);
      });
      const books = new Map();
      [].concat(a.books || [], b.books || []).forEach((x) => { if (!x || !x.id) return; const o = books.get(x.id); if (!o || (x.ts || 0) > (o.ts || 0)) books.set(x.id, x); });
      if (!books.has(MAIN)) books.set(MAIN, { id: MAIN, name: '', ts: 0 });
      const deadBooks = new Set([...books.values()].filter((x) => x.del).map((x) => x.id));
      const old = Date.now() - 120 * 864e5;
      Object.keys(del).forEach((k) => { if (del[k] < old) delete del[k]; });
      const out = [...items.values()].filter((x) => !(del[nbKey(x)] >= x.ts) && !deadBooks.has(x.bk)).sort((x, y) => (y.added || 0) - (x.added || 0));
      return { items: out, del, books: [...books.values()] };
    },
    snapshot: () => { const d = D(); return { items: d.notebook, del: d.nbDel, books: d.nbBooks }; },
    apply(m) { const d = D(); d.notebook = m.items; d.nbDel = m.del; d.nbBooks = m.books; HA.saveData(); }
  };

  /* Cloud sync of the notebooks: one document per account, merged on every change from any device */
  HA.nbSync = (function () {
    let unsub = null, timer = null, lastSig = '', ready = false, uidNow = null;
    const clean = (x) => { const o = {}; Object.keys(x).forEach((k) => { if (x[k] !== '' && x[k] != null) o[k] = x[k]; }); return o; };
    const sig = (m) => JSON.stringify([m.items.map((x) => [x.bk, x.w, x.ts]), Object.keys(m.del).length, m.books.map((b) => [b.id, b.ts])]);
    const on = () => !!(S.user && HA.api && HA.api.watchNotebook);
    async function push() {
      timer = null;
      if (!on() || !ready || S.user.uid !== uidNow) return;
      const m = HA.nb.snapshot(); const s = sig(m);
      if (s === lastSig) return;
      try {
        await HA.api.saveNotebook({ items: m.items.map(clean), del: m.del, books: m.books.map(clean), updated: Date.now() });
        lastSig = s; HA.nbSync.state = 'ok';
      } catch (e) { console.warn(e); HA.nbSync.state = 'err'; }
      document.dispatchEvent(new CustomEvent('ha:nbsync'));
    }
    return {
      state: 'off',
      start() {
        HA.nbSync.stop();
        if (!on()) return;
        uidNow = S.user.uid; HA.nbSync.state = 'sync';
        unsub = HA.api.watchNotebook((remote) => {
          if (!S.user || S.user.uid !== uidNow) return;
          const local = HA.nb.snapshot();
          const before = sig(local);
          const m = HA.nb.merge(local, remote || {});
          const after = sig(m);
          if (after !== before) { HA.nb.apply(m); document.dispatchEvent(new CustomEvent('ha:notebook', { detail: { remote: true } })); }
          lastSig = remote ? sig(HA.nb.merge({}, remote)) : '';
          ready = true; HA.nbSync.state = 'ok';
          if (after !== lastSig) HA.nbSync.dirty(true);
          document.dispatchEvent(new CustomEvent('ha:nbsync'));
        }, (e) => { console.warn(e); HA.nbSync.state = 'err'; document.dispatchEvent(new CustomEvent('ha:nbsync')); });
      },
      stop() { if (unsub) unsub(); unsub = null; ready = false; lastSig = ''; if (timer) clearTimeout(timer); timer = null; HA.nbSync.state = 'off'; },
      dirty(now) { if (!on() || !ready) return; if (timer) clearTimeout(timer); timer = setTimeout(push, now ? 50 : 1500); },
      flush() { if (timer) { clearTimeout(timer); push(); } }
    };
  })();
  window.addEventListener('pagehide', () => HA.nbSync.flush());
  document.addEventListener('visibilitychange', () => { if (document.hidden) HA.nbSync.flush(); });

  /* ---------- Roles ---------- */
  HA.isAdmin = (u) => !!(u && u.email && HA.config.adminEmails.map((e) => e.toLowerCase()).includes(u.email.toLowerCase()) && u.verified !== false);
  HA.roleOf = (u) => (!u ? 'guest' : HA.isAdmin(u) ? 'admin' : u.role || 'student');
  HA.canTeach = (u) => ['teacher', 'admin'].includes(HA.roleOf(u));

  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  const genCode = (n) => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; const r = crypto.getRandomValues(new Uint32Array(n)); for (let i = 0; i < n; i++) s += a[r[i] % a.length]; return s; };
  HA.genCode = genCode;
  // Accounts without Gmail: a username (e.g. student number S411234) is stored as <username>@<ID_DOMAIN>
  const ID_DOMAIN = 'id.hanry-academy.firebaseapp.com';
  HA.loginToEmail = (login) => { login = String(login || '').trim().toLowerCase(); return login.includes('@') ? login : login + '@' + ID_DOMAIN; };
  HA.isIdEmail = (email) => String(email || '').endsWith('@' + ID_DOMAIN);
  HA.loginName = (email) => (HA.isIdEmail(email) ? String(email).split('@')[0].toUpperCase() : email);

  /* =========================================================
   * LOCAL ADAPTER — everything in this browser (demo / offline)
   * ========================================================= */
  function LocalAdapter() {
    const db = () => Object.assign({ users: {}, lessons: [], classes: [], books: [], bookAccess: [], keys: [], reports: [], likes: {}, comments: [], follows: [] }, LS.get('ha_db', {}));
    const put = (d) => LS.set('ha_db', d);
    async function sha(s) {
      if (!crypto.subtle) return s;
      const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
      return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
    }
    let listeners = [];
    const me = () => S.user;
    const A = {
      mode: 'local',
      onAuth(cb) { listeners.push(cb); const e = LS.get('ha_session'); const d = db(); cb(e && d.users[e] ? pub(d.users[e]) : null); },
      async signIn({ email, name, password }) {
        email = email.trim().toLowerCase();
        const d = db(); const h = await sha(email + '::' + password);
        let u = d.users[email];
        if (u && u.pw !== h) throw new Error(HA.t('password') + ' ✗');
        if (!u) u = d.users[email] = { uid: uid(), email, name: name || email.split('@')[0], pw: h, role: 'student', created: Date.now() };
        put(d); LS.set('ha_session', email);
        listeners.forEach((cb) => cb(pub(u)));
      },
      async signOut() { LS.del('ha_session'); listeners.forEach((cb) => cb(null)); },
      async signInPassword(login, password) {
        const email = HA.loginToEmail(login); const d = db();
        if (!d.users[email]) throw new Error(HA.t('errWrongPw'));
        return A.signIn({ email, password });
      },
      async signUp(login, password, name) {
        const email = HA.loginToEmail(login);
        if (db().users[email]) throw new Error(HA.t('errInUse'));
        return A.signIn({ email, password, name });
      },
      async resetPassword() { throw new Error(HA.t('resetNoEmail')); },
      async deleteAccount() {
        const d = db(); const u = me(); if (!u) return;
        delete d.users[u.email]; d.lessons = d.lessons.filter((l) => l.ownerUid !== u.uid);
        put(d); LS.del('ha_data_' + u.email); await A.signOut();
      },
      async redeemKey(key) {
        const d = db(); const k = d.keys.find((x) => x.key === key.trim().toUpperCase() && !x.usedBy);
        if (!k || !me()) throw new Error(HA.t('keyInvalid'));
        k.usedBy = me().email; k.usedAt = Date.now();
        d.users[me().email].role = 'teacher'; put(d);
        S.user.role = 'teacher';
      },
      async listLessons(filter) {
        const d = db(); const u = me();
        const myClassIds = d.classes.filter((c) => u && (c.ownerUid === u.uid || c.members.includes(u.uid))).map((c) => c.id);
        return d.lessons.filter((l) => {
          if (filter.classId) return l.visibility === 'class' && l.classId === filter.classId && myClassIds.includes(l.classId);
          if (filter.mine) return u && l.ownerUid === u.uid;
          return l.visibility === 'public';
        }).sort((a, b) => b.created - a.created);
      },
      async getLesson(id) { return db().lessons.find((l) => l.id === id) || null; },
      async saveLesson(l) {
        const d = db(); const u = me(); if (!u) throw new Error(HA.t('needLogin'));
        if (l.id) { const i = d.lessons.findIndex((x) => x.id === l.id); if (i >= 0 && (d.lessons[i].ownerUid === u.uid || HA.isAdmin(u))) d.lessons[i] = Object.assign(d.lessons[i], l, { updated: Date.now() }); }
        else { l.id = 'u-' + uid(); l.ownerUid = u.uid; l.ownerEmail = u.email; l.authorRole = HA.roleOf(u); l.created = Date.now(); d.lessons.push(l); }
        put(d); return l.id;
      },
      async deleteLesson(id) { const d = db(); const u = me(); d.lessons = d.lessons.filter((l) => !(l.id === id && (l.ownerUid === u.uid || HA.isAdmin(u)))); put(d); },
      async createClass(name) {
        const d = db(); const u = me(); const c = { id: 'c-' + uid(), name, code: genCode(6), ownerUid: u.uid, ownerName: u.name, members: [], created: Date.now() };
        d.classes.push(c); put(d); return c;
      },
      async joinClass(code) {
        const d = db(); const c = d.classes.find((x) => x.code === code.trim().toUpperCase());
        if (!c) throw new Error(HA.t('classNotFound'));
        if (!c.members.includes(me().uid) && c.ownerUid !== me().uid) c.members.push(me().uid);
        put(d); return c;
      },
      async leaveClass(id) { const d = db(); const c = d.classes.find((x) => x.id === id); if (c) c.members = c.members.filter((m) => m !== me().uid); put(d); },
      async deleteClass(id) { const d = db(); d.classes = d.classes.filter((c) => !(c.id === id && c.ownerUid === me().uid)); put(d); },
      async myClasses() { const d = db(); const u = me(); if (!u) return []; return d.classes.filter((c) => c.ownerUid === u.uid || c.members.includes(u.uid)); },
      // ---- Class quizzes (bài kiểm tra) + answer keys + attempts
      async listQuizzes(cid) { return (db().quizzes || []).filter((q) => q.classId === cid).sort((a, b) => b.created - a.created); },
      async getQuiz(cid, qid) { return (db().quizzes || []).find((q) => q.classId === cid && q.id === qid) || null; },
      async saveQuiz(cid, qid, quiz, key) {
        const d = db(); d.quizzes = d.quizzes || []; d.quizKeys = d.quizKeys || {};
        const c = d.classes.find((x) => x.id === cid); if (!c || (c.ownerUid !== me().uid && !HA.isAdmin(me()))) throw new Error('403');
        let q = qid && d.quizzes.find((x) => x.id === qid && x.classId === cid);
        if (!q) { q = { id: qid || uid(), classId: cid, created: Date.now() }; d.quizzes.push(q); }
        Object.assign(q, quiz, { ownerUid: me().uid, updated: Date.now() }); d.quizKeys[q.id] = key; put(d); return q.id;
      },
      async deleteQuiz(cid, qid) { const d = db(); d.quizzes = (d.quizzes || []).filter((q) => q.id !== qid); d.attempts = (d.attempts || []).filter((a) => a.quizId !== qid); put(d); },
      async getQuizKey(cid, qid) {
        const d = db(); const q = (d.quizzes || []).find((x) => x.id === qid); const u = me();
        const owner = HA.isAdmin(u) || d.classes.some((c) => c.id === cid && c.ownerUid === u.uid);
        if (!owner && !(q && q.reveal && (d.attempts || []).some((a) => a.id === qid + '_' + u.uid))) throw new Error('403');
        return (d.quizKeys || {})[qid] || null;
      },
      async submitAttempt(cid, qid, { name, answers, first }) {
        const d = db(); d.attempts = d.attempts || []; const u = me();
        const q = (d.quizzes || []).find((x) => x.id === qid); if (!q || !q.open) throw new Error(HA.t('quizClosed'));
        const id = qid + '_' + u.uid + (first ? '' : '_' + Date.now());
        d.attempts.push({ id, classId: cid, quizId: qid, uid: u.uid, name, answers, created: Date.now() }); put(d); return id;
      },
      async allClasses() { return db().classes.slice(); },
      async getClass(id) { return db().classes.find((c) => c.id === id) || null; },
      async setClassQuizOn(id, on) { const d = db(); const c = d.classes.find((x) => x.id === id); if (c) c.quizOn = !!on; put(d); },
      async listBank() { return (db().bank || []).map((b) => ({ id: b.id, title: b.title, n: b.n, created: b.created })); },
      async getBank(id) { return (db().bank || []).find((b) => b.id === id) || null; },
      async saveBank(id, data) {
        const d = db(); d.bank = d.bank || []; let b = id && d.bank.find((x) => x.id === id);
        if (!b) { b = { id: uid(), created: Date.now() }; d.bank.push(b); }
        Object.assign(b, data, { updated: Date.now() }); put(d); return b.id;
      },
      async deleteBank(id) { const d = db(); d.bank = (d.bank || []).filter((b) => b.id !== id); put(d); },
      async listResults(cid, qid) { return (db().results || []).filter((r) => r.classId === cid && r.quizId === qid); },
      async saveResult(cid, aid, r) { const d = db(); d.results = (d.results || []).filter((x) => x.id !== aid); d.results.push(Object.assign({ id: aid, classId: cid }, r)); put(d); },
      watchMyResults(cid, qid, cb) { const read = () => cb((db().results || []).filter((r) => r.classId === cid && r.quizId === qid && r.uid === me().uid)); read(); const h = setInterval(read, 2000); return () => clearInterval(h); },
      watchAttempts(cid, qid, cb) { const read = () => cb((db().attempts || []).filter((a) => a.classId === cid && a.quizId === qid)); read(); const h = setInterval(read, 2000); return () => clearInterval(h); },
      async setQuizReveal(cid, qid, on) { const d = db(); const q = (d.quizzes || []).find((x) => x.id === qid); if (q) q.reveal = !!on; put(d); },
      async getProgress(cid, qid) { return ((db().progress || {})[cid + '/' + qid + '_' + me().uid]) || null; },
      async saveProgress(cid, qid, doc) { const d = db(); d.progress = d.progress || {}; d.progress[cid + '/' + qid + '_' + me().uid] = JSON.parse(JSON.stringify(doc)); put(d); },
      watchProgress(cid, qid, cb) {
        const read = () => cb(Object.entries(db().progress || {}).filter(([k]) => k.startsWith(cid + '/' + qid + '_')).map(([, v]) => v));
        read(); const h = setInterval(read, 2000); return () => clearInterval(h);
      },
      async myAttempts(cid, qid) { const u = me(); return (db().attempts || []).filter((a) => a.classId === cid && a.quizId === qid && a.uid === u.uid); },
      // ---- class practice (role-play / read aloud / dictation) assigned by the teacher
      async listPractice(cid) { return (db().practice || []).filter((x) => x.classId === cid).sort((a, b) => b.created - a.created); },
      async savePractice(cid, x) { const d = db(); d.practice = d.practice || []; if (!x.id) x.id = uid(); d.practice = d.practice.filter((y) => y.id !== x.id); d.practice.push(Object.assign({}, x, { classId: cid })); put(d); return x.id; },
      async deletePractice(cid, id) { const d = db(); d.practice = (d.practice || []).filter((y) => y.id !== id); d.practiceLogs = (d.practiceLogs || []).filter((l) => !(l.classId === cid && l.pid === id)); put(d); },
      async logPractice(cid, r) { const d = db(); d.practiceLogs = d.practiceLogs || []; const id = r.pid + '_' + r.uid + '_' + r.mode; d.practiceLogs = d.practiceLogs.filter((l) => l.id !== id); d.practiceLogs.push(Object.assign({ id, classId: cid }, r)); put(d); },
      async practiceLogs(cid, pid) { const u = me(); return (db().practiceLogs || []).filter((l) => l.classId === cid && (!pid || l.pid === pid)); },
      async myPracticeLogs(cid) { const u = me(); return (db().practiceLogs || []).filter((l) => l.classId === cid && u && l.uid === u.uid); },
      async quizAttempts(cid, qid) { return (db().attempts || []).filter((a) => a.classId === cid && a.quizId === qid); },
      async deleteAttempt(cid, aid) { const d = db(); d.attempts = (d.attempts || []).filter((a) => a.id !== aid); put(d); },
      async hasBookAccess() { const u = me(); if (!u) return false; return HA.isAdmin(u) || db().bookAccess.includes(u.email); },
      async listBooks() {
        const u = me(); const acc = await A.hasBookAccess();
        return db().books.filter((b) => (u && HA.isAdmin(u)) || ((b.visibility || 'access') === 'public' && u) || ((b.visibility || 'access') === 'access' && acc));
      },
      async getChapters(bookId) { const c = LS.get('ha_chapters', {}); return (c[bookId] || []).map((x) => ({ id: x.id, title: x.title, n: x.n })); },
      async getChapter(bookId, cid) { const c = LS.get('ha_chapters', {}); return (c[bookId] || []).find((x) => x.id === cid) || null; },
      async saveChapters(bookId, list) { const c = LS.get('ha_chapters', {}); const old = c[bookId] || []; list.forEach((x) => { const i = old.findIndex((o) => o.id === x.id); if (i >= 0) old[i] = x; else old.push(x); }); c[bookId] = old.sort((a, b) => (a.n || 0) - (b.n || 0)); LS.set('ha_chapters', c); },
      async isUnlocked(bookId) { const u = me(); if (!u) return false; const l = LS.get('ha_unlocks', []); return l.includes(u.uid + '_' + bookId) || l.includes(u.email + '_' + bookId); },
      async unlockBook(bookId, email) { const u = me(); const l = LS.get('ha_unlocks', []); const k = (email ? email.toLowerCase() : u.uid) + '_' + bookId; if (!l.includes(k)) l.push(k); LS.set('ha_unlocks', l); },
      async saveBook(b) { const d = db(); if (b.id) { const i = d.books.findIndex((x) => x.id === b.id); d.books[i] = b; } else { b.id = 'b-' + uid(); b.created = Date.now(); d.books.push(b); } put(d); },
      async deleteBook(id) { const d = db(); d.books = d.books.filter((b) => b.id !== id); put(d); },
      async listAccess() { return db().bookAccess; },
      async addAccess(email) { const d = db(); email = email.trim().toLowerCase(); if (!d.bookAccess.includes(email)) d.bookAccess.push(email); put(d); },
      async removeAccess(email) { const d = db(); d.bookAccess = d.bookAccess.filter((e) => e !== email); put(d); },
      async listKeys() { return db().keys; },
      async createKey(note) { const d = db(); const k = { key: 'HT-' + genCode(4) + '-' + genCode(4), note: note || '', created: Date.now(), usedBy: null }; d.keys.push(k); put(d); return k; },
      async deleteKey(key) { const d = db(); d.keys = d.keys.filter((k) => k.key !== key); put(d); },
      async submitReport(r) { const d = db(); r.id = uid(); r.created = Date.now(); r.email = me() ? me().email : r.email || ''; d.reports.push(r); put(d); },
      async listReports() { return db().reports.slice().reverse(); },
      async deleteReport(id) { const d = db(); d.reports = d.reports.filter((r) => r.id !== id); put(d); },
      async getReactions(ids) {
        const d = db(); const u = me(); const out = {};
        ids.forEach((id) => { const l = d.likes[id] || []; out[id] = { likes: l.length, liked: !!(u && l.includes(u.uid)), comments: d.comments.filter((c) => c.postId === id).length }; });
        return out;
      },
      async toggleLike(id) {
        const d = db(); const u = me(); if (!u) throw new Error(HA.t('needLogin'));
        const l = d.likes[id] || (d.likes[id] = []); const i = l.indexOf(u.uid);
        if (i >= 0) l.splice(i, 1); else l.push(u.uid); put(d); return i < 0;
      },
      async listComments(id) { return db().comments.filter((c) => c.postId === id).sort((a, b) => a.created - b.created); },
      async addComment(id, text) {
        const d = db(); const u = me(); if (!u) throw new Error(HA.t('needLogin'));
        d.comments.push({ id: uid(), postId: id, uid: u.uid, name: u.name || u.email, text: text.slice(0, 1000), created: Date.now() }); put(d);
      },
      async deleteComment(cid) { const d = db(); const u = me(); d.comments = d.comments.filter((c) => !(c.id === cid && (c.uid === u.uid || HA.isAdmin(u)))); put(d); },
      // ---- People: public profiles + follows (two people following each other = friends)
      async saveProfile() {},
      async getProfile(id) { const x = Object.values(db().users).find((u) => u.uid === id); return x ? { uid: x.uid, name: x.name, role: HA.isAdmin(x) ? 'admin' : x.role } : null; },
      async searchProfiles(q) { q = q.toLowerCase(); return Object.values(db().users).filter((u) => (u.name || '').toLowerCase().includes(q)).slice(0, 20).map((x) => ({ uid: x.uid, name: x.name, role: HA.isAdmin(x) ? 'admin' : x.role })); },
      async follow(to) { const d = db(); const u = me(); if (!u) throw new Error(HA.t('needLogin')); if (to !== u.uid && !d.follows.some((f) => f.from === u.uid && f.to === to)) d.follows.push({ from: u.uid, to, created: Date.now() }); put(d); },
      async unfollow(to) { const d = db(); const u = me(); d.follows = d.follows.filter((f) => !(f.from === u.uid && f.to === to)); put(d); },
      async listFollowing(id) { return db().follows.filter((f) => f.from === id).map((f) => f.to); },
      async listFollowers(id) { return db().follows.filter((f) => f.to === id).map((f) => f.from); },
      async listByOwner(id) { return db().lessons.filter((l) => l.ownerUid === id && l.visibility === 'public').sort((a, b) => b.created - a.created); },
      // exam packs locked by the admin (only Gmail accounts with access can open them)
      async getTts() { return db().tts || null; },
      async setTts(a) { const d = db(); d.tts = a; put(d); },
      async getAnnounce() { return db().announce || null; },
      async setAnnounce(a) { const d = db(); d.announce = a; put(d); },
      async getExamLocks() { return db().examLocks || []; },
      async setExamLock(pack, locked) { const d = db(); const l = new Set(d.examLocks || []); locked ? l.add(pack) : l.delete(pack); d.examLocks = [...l]; put(d); }
    };
    function pub(u) { return { uid: u.uid, email: u.email, name: u.name, role: u.role, verified: true }; }
    return A;
  }

  /* =========================================================
   * FIREBASE ADAPTER — real Google sign-in + Firestore
   * Security is enforced server-side by firestore.rules
   * ========================================================= */
  function FirebaseAdapter(cfg) {
    firebase.initializeApp(cfg);
    const auth = firebase.auth();
    const fs = firebase.firestore();
    const FV = firebase.firestore.FieldValue;
    const me = () => S.user;
    const all = (snap) => snap.docs.map((d) => Object.assign({ id: d.id }, d.data()));
    let pendingName = null;
    const authErr = (e) => {
      const c = (e && e.code) || '';
      const k = /email-already-in-use/.test(c) ? 'errInUse' : /wrong-password|user-not-found|invalid-credential|invalid-login/.test(c) ? 'errWrongPw'
        : /weak-password/.test(c) ? 'errWeakPw' : /operation-not-allowed|admin-restricted/.test(c) ? 'errNotEnabled' : /too-many-requests/.test(c) ? 'errTooMany' : /invalid-email/.test(c) ? 'badLoginId' : '';
      return new Error(k ? HA.t(k) : (e && e.message) || String(e));
    };
    const A = {
      mode: 'firebase',
      onAuth(cb) {
        auth.onAuthStateChanged(async (fu) => {
          if (!fu) return cb(null);
          const ref = fs.collection('users').doc(fu.uid);
          let snap = await ref.get().catch(() => null);
          if (!snap || !snap.exists) {
            await ref.set({ email: fu.email.toLowerCase(), name: String(pendingName || fu.displayName || HA.loginName(fu.email).split('@')[0]).slice(0, 80), role: 'student', created: Date.now() }).catch(console.warn);
            pendingName = null;
            snap = await ref.get().catch(() => null);
          }
          const d = (snap && snap.data()) || {};
          const user = { uid: fu.uid, email: (fu.email || '').toLowerCase(), name: d.name || fu.displayName, role: d.role || 'student', verified: fu.emailVerified, photo: fu.photoURL };
          A.saveProfile(user).catch(console.warn);
          cb(user);
        });
      },
      async signIn() { const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); await auth.signInWithPopup(p); },
      async signInPassword(login, password) {
        try { await auth.signInWithEmailAndPassword(HA.loginToEmail(login), password); } catch (e) { throw authErr(e); }
      },
      async signUp(login, password, name) {
        const email = HA.loginToEmail(login);
        pendingName = name;
        try {
          const cred = await auth.createUserWithEmailAndPassword(email, password);
          await cred.user.updateProfile({ displayName: name }).catch(() => {});
          if (!HA.isIdEmail(email)) cred.user.sendEmailVerification().catch(() => {});
        } catch (e) { pendingName = null; throw authErr(e); }
      },
      async resetPassword(login) {
        const email = HA.loginToEmail(login);
        if (HA.isIdEmail(email)) throw new Error(HA.t('resetNoEmail'));
        try { await auth.sendPasswordResetEmail(email); } catch (e) { throw authErr(e); }
      },
      async signOut() { await auth.signOut(); },
      async deleteAccount() {
        const u = me(); if (!u) return;
        const mine = await fs.collection('lessons').where('ownerUid', '==', u.uid).get();
        const fol = await fs.collection('follows').where('from', '==', u.uid).get().catch(() => ({ docs: [] }));
        const b = fs.batch(); mine.docs.forEach((d) => b.delete(d.ref)); fol.docs.forEach((d) => b.delete(d.ref));
        HA.nbSync.stop(); b.delete(fs.collection('notebooks').doc(u.uid)); b.delete(fs.collection('profiles').doc(u.uid)); b.delete(fs.collection('users').doc(u.uid)); await b.commit();
        LS.del('ha_data_' + u.email);
        await auth.currentUser.delete().catch(async () => { await A.signOut(); throw new Error('Please sign in again, then retry.'); });
      },
      async redeemKey(key) {
        key = key.trim().toUpperCase();
        const b = fs.batch();
        b.update(fs.collection('teacherKeys').doc(key), { usedBy: me().uid, usedEmail: me().email, usedAt: Date.now() });
        b.update(fs.collection('users').doc(me().uid), { role: 'teacher', teacherKey: key });
        try { await b.commit(); } catch (e) { throw new Error(HA.t('keyInvalid')); }
        S.user.role = 'teacher';
      },
      async listLessons(filter) {
        let q = fs.collection('lessons');
        if (filter.classId) q = q.where('visibility', '==', 'class').where('classId', '==', filter.classId);
        else if (filter.mine) q = q.where('ownerUid', '==', me().uid);
        else q = q.where('visibility', '==', 'public');
        const list = all(await q.limit(300).get());
        return list.sort((a, b) => (b.created || 0) - (a.created || 0));
      },
      async getLesson(id) { const s = await fs.collection('lessons').doc(id).get(); return s.exists ? Object.assign({ id: s.id }, s.data()) : null; },
      async saveLesson(l) {
        const u = me(); const data = JSON.parse(JSON.stringify(l));
        if (l.id) { const id = l.id; delete data.id; data.updated = Date.now(); await fs.collection('lessons').doc(id).update(data); return id; }
        Object.assign(data, { ownerUid: u.uid, ownerEmail: u.email, authorRole: HA.roleOf(u), created: Date.now() });
        const ref = await fs.collection('lessons').add(data); return ref.id;
      },
      async deleteLesson(id) { await fs.collection('lessons').doc(id).delete(); },
      async createClass(name) {
        const u = me(); let code;
        for (let i = 0; i < 5; i++) { code = genCode(6); const s = await fs.collection('classCodes').doc(code).get(); if (!s.exists) break; }
        const ref = fs.collection('classes').doc();
        const c = { name, code, ownerUid: u.uid, ownerName: u.name, members: [], created: Date.now() };
        const b = fs.batch(); b.set(ref, c); b.set(fs.collection('classCodes').doc(code), { classId: ref.id, ownerUid: u.uid }); await b.commit();
        return Object.assign({ id: ref.id }, c);
      },
      async joinClass(code) {
        code = code.trim().toUpperCase();
        const s = await fs.collection('classCodes').doc(code).get().catch(() => null);
        if (!s || !s.exists) throw new Error(HA.t('classNotFound'));
        const id = s.data().classId;
        await fs.collection('classes').doc(id).update({ members: FV.arrayUnion(me().uid) });
        return { id };
      },
      async leaveClass(id) { await fs.collection('classes').doc(id).update({ members: FV.arrayRemove(me().uid) }); },
      async deleteClass(id) {
        const c = await fs.collection('classes').doc(id).get(); const b = fs.batch();
        b.delete(c.ref); if (c.exists) b.delete(fs.collection('classCodes').doc(c.data().code)); await b.commit();
      },
      async myClasses() {
        const u = me(); if (!u) return [];
        const [a, b] = await Promise.all([fs.collection('classes').where('ownerUid', '==', u.uid).get(), fs.collection('classes').where('members', 'array-contains', u.uid).get()]);
        return all(a).concat(all(b));
      },
      // ---- Class quizzes: classes/{cid}/quizzes (questions), quizKeys (answers, owner only until the student submits), attempts
      async listQuizzes(cid) { return all(await fs.collection('classes').doc(cid).collection('quizzes').get()).sort((a, b) => b.created - a.created); },
      async getQuiz(cid, qid) { const s = await fs.collection('classes').doc(cid).collection('quizzes').doc(qid).get(); return s.exists ? Object.assign({ id: s.id }, s.data()) : null; },
      async saveQuiz(cid, qid, quiz, key) {
        const c = fs.collection('classes').doc(cid); const ref = qid ? c.collection('quizzes').doc(qid) : c.collection('quizzes').doc();
        const data = JSON.parse(JSON.stringify(Object.assign({}, quiz, { ownerUid: me().uid, updated: Date.now() })));
        if (!qid) data.created = Date.now();
        const b = fs.batch(); b.set(ref, data, { merge: true }); b.set(c.collection('quizKeys').doc(ref.id), JSON.parse(JSON.stringify(key))); await b.commit();
        return ref.id;
      },
      async deleteQuiz(cid, qid) {
        const c = fs.collection('classes').doc(cid);
        const at = await c.collection('attempts').where('quizId', '==', qid).get().catch(() => ({ docs: [] }));
        const pr = await c.collection('progress').where('quizId', '==', qid).get().catch(() => ({ docs: [] }));
        const rs = await c.collection('results').where('quizId', '==', qid).get().catch(() => ({ docs: [] }));
        const b = fs.batch(); at.docs.forEach((d) => b.delete(d.ref)); pr.docs.forEach((d) => b.delete(d.ref)); rs.docs.forEach((d) => b.delete(d.ref)); b.delete(c.collection('quizKeys').doc(qid)); b.delete(c.collection('quizzes').doc(qid)); await b.commit();
      },
      async getQuizKey(cid, qid) { const s = await fs.collection('classes').doc(cid).collection('quizKeys').doc(qid).get(); return s.exists ? s.data() : null; },
      async submitAttempt(cid, qid, { name, answers, first }) {
        const u = me(); const id = qid + '_' + u.uid + (first ? '' : '_' + Date.now());
        await fs.collection('classes').doc(cid).collection('attempts').doc(id).set({ quizId: qid, uid: u.uid, name, answers, created: Date.now() });
        return id;
      },
      async myAttempts(cid, qid) {
        const s = await fs.collection('classes').doc(cid).collection('attempts').where('uid', '==', me().uid).get();
        return all(s).filter((a) => a.quizId === qid);
      },
      async allClasses() { return all(await fs.collection('classes').get()); },
      async getClass(id) { const s = await fs.collection('classes').doc(id).get(); return s.exists ? Object.assign({ id: s.id }, s.data()) : null; },
      async setClassQuizOn(id, on) { await fs.collection('classes').doc(id).update({ quizOn: !!on }); },
      async listBank() { return all(await fs.collection('quizBank').get()).map((b) => ({ id: b.id, title: b.title, n: b.n, created: b.created })); },
      async getBank(id) { const s = await fs.collection('quizBank').doc(id).get(); return s.exists ? Object.assign({ id: s.id }, s.data()) : null; },
      async saveBank(id, data) {
        const ref = id ? fs.collection('quizBank').doc(id) : fs.collection('quizBank').doc();
        const d = JSON.parse(JSON.stringify(Object.assign({}, data, { updated: Date.now() }))); delete d.id; if (!id) d.created = Date.now();
        await ref.set(d, { merge: true }); return ref.id;
      },
      async deleteBank(id) { await fs.collection('quizBank').doc(id).delete(); },
      async listResults(cid, qid) { return all(await fs.collection('classes').doc(cid).collection('results').where('quizId', '==', qid).get()); },
      async saveResult(cid, aid, r) { await fs.collection('classes').doc(cid).collection('results').doc(aid).set(r); },
      watchMyResults(cid, qid, cb) {
        return fs.collection('classes').doc(cid).collection('results').where('uid', '==', me().uid).onSnapshot((s) => cb(all(s).filter((r) => r.quizId === qid)), (e) => console.warn(e));
      },
      watchAttempts(cid, qid, cb) {
        return fs.collection('classes').doc(cid).collection('attempts').where('quizId', '==', qid).onSnapshot((s) => cb(all(s)), (e) => console.warn(e));
      },
      async setQuizReveal(cid, qid, on) { await fs.collection('classes').doc(cid).collection('quizzes').doc(qid).update({ reveal: !!on, updated: Date.now() }); },
      async getProgress(cid, qid) { const s = await fs.collection('classes').doc(cid).collection('progress').doc(qid + '_' + me().uid).get(); return s.exists ? s.data() : null; },
      async saveProgress(cid, qid, doc) {
        const keep = ['quizId', 'uid', 'name', 'answered', 'total', 'status', 'started', 'updated', 'leaves', 'awayMs', 'shots', 'copies', 'away', 'events'];
        const d = {}; keep.forEach((k) => { if (doc[k] !== undefined) d[k] = doc[k]; });
        await fs.collection('classes').doc(cid).collection('progress').doc(qid + '_' + me().uid).set(JSON.parse(JSON.stringify(d)));
      },
      watchProgress(cid, qid, cb) {
        return fs.collection('classes').doc(cid).collection('progress').where('quizId', '==', qid).onSnapshot((s) => cb(all(s)), (e) => console.warn(e));
      },
      // ---- class practice (role-play / read aloud / dictation) assigned by the teacher
      async listPractice(cid) { return all(await fs.collection('classes').doc(cid).collection('practice').get()).sort((a, b) => b.created - a.created); },
      async savePractice(cid, x) { const col = fs.collection('classes').doc(cid).collection('practice'); const ref = x.id ? col.doc(x.id) : col.doc(); const o = Object.assign({}, x); delete o.id; await ref.set(o); return ref.id; },
      async deletePractice(cid, id) { await fs.collection('classes').doc(cid).collection('practice').doc(id).delete(); },
      async logPractice(cid, r) { await fs.collection('classes').doc(cid).collection('practiceLogs').doc(r.pid + '_' + r.uid + '_' + r.mode).set(r); },
      async practiceLogs(cid, pid) { const c = fs.collection('classes').doc(cid).collection('practiceLogs'); return all(await (pid ? c.where('pid', '==', pid) : c).get()); },
      async myPracticeLogs(cid) { const u = me(); if (!u) return []; return all(await fs.collection('classes').doc(cid).collection('practiceLogs').where('uid', '==', u.uid).get()); },
      async quizAttempts(cid, qid) { return all(await fs.collection('classes').doc(cid).collection('attempts').where('quizId', '==', qid).get()); },
      async deleteAttempt(cid, aid) { const c = fs.collection('classes').doc(cid); await c.collection('attempts').doc(aid).delete(); await c.collection('results').doc(aid).delete().catch(() => {}); },
      async hasBookAccess() {
        const u = me(); if (!u) return false; if (HA.isAdmin(u)) return true;
        const s = await fs.collection('bookAccess').doc(u.email).get().catch(() => null); return !!(s && s.exists);
      },
      async listBooks() {
        const u = me(); if (!u) return [];
        if (HA.isAdmin(u)) return all(await fs.collection('books').get());
        const out = all(await fs.collection('books').where('visibility', '==', 'public').get().catch(() => ({ docs: [] })));
        if (await A.hasBookAccess()) out.push(...all(await fs.collection('books').where('visibility', '==', 'access').get().catch(() => ({ docs: [] }))));
        return out;
      },
      async getChapters(bookId) { const s = await fs.collection('books').doc(bookId).collection('chapters').get(); return all(s).map((x) => ({ id: x.id, title: x.title, n: x.n })).sort((a, b) => (a.n || 0) - (b.n || 0)); },
      async getChapter(bookId, cid) { const s = await fs.collection('books').doc(bookId).collection('chapters').doc(cid).get(); return s.exists ? Object.assign({ id: s.id }, s.data()) : null; },
      async saveChapters(bookId, list) { for (const x of list) { const d = JSON.parse(JSON.stringify(x)); const id = d.id; delete d.id; await fs.collection('books').doc(bookId).collection('chapters').doc(id).set(d); } },
      async isUnlocked(bookId) {
        const u = me(); if (!u) return false;
        const a = await fs.collection('unlocks').doc(u.uid + '_' + bookId).get().catch(() => null);
        if (a && a.exists) return true;
        const b = await fs.collection('unlocks').doc(u.email.toLowerCase() + '_' + bookId).get().catch(() => null);
        return !!(b && b.exists);
      },
      async unlockBook(bookId, email) {   // free book: the user unlocks it; paid book: the admin unlocks it for an email
        const u = me(); const id = (email ? email.toLowerCase() : u.uid) + '_' + bookId;
        await fs.collection('unlocks').doc(id).set({ book: bookId, uid: email ? null : u.uid, email: email ? email.toLowerCase() : u.email.toLowerCase(), at: Date.now(), by: u.email });
      },
      async saveBook(b) { const d = JSON.parse(JSON.stringify(b)); if (b.id) { const id = d.id; delete d.id; await fs.collection('books').doc(id).set(d); } else { d.created = Date.now(); await fs.collection('books').add(d); } },
      async deleteBook(id) { await fs.collection('books').doc(id).delete(); },
      async listAccess() { return (await fs.collection('bookAccess').get()).docs.map((d) => d.id); },
      async addAccess(email) { await fs.collection('bookAccess').doc(email.trim().toLowerCase()).set({ added: Date.now(), by: me().email }); },
      async removeAccess(email) { await fs.collection('bookAccess').doc(email).delete(); },
      async listKeys() { return (await fs.collection('teacherKeys').get()).docs.map((d) => Object.assign({ key: d.id }, d.data())); },
      async createKey(note) { const key = 'HT-' + genCode(4) + '-' + genCode(4); await fs.collection('teacherKeys').doc(key).set({ note: note || '', created: Date.now(), usedBy: null }); return { key }; },
      async deleteKey(key) { await fs.collection('teacherKeys').doc(key).delete(); },
      async submitReport(r) { r.created = Date.now(); r.email = me() ? me().email : String(r.email || '').slice(0, 120); r.uid = me() ? me().uid : null; await fs.collection('reports').add(r); },
      async listReports() { return all(await fs.collection('reports').orderBy('created', 'desc').limit(200).get()); },
      async deleteReport(id) { await fs.collection('reports').doc(id).delete(); },
      async getReactions(ids) {
        const out = {}; ids.forEach((id) => (out[id] = { likes: 0, liked: false, comments: 0 }));
        const u = me();
        for (let i = 0; i < ids.length; i += 30) {
          const chunk = ids.slice(i, i + 30);
          const [ls, cs] = await Promise.all([
            fs.collection('likes').where('postId', 'in', chunk).get().catch(() => ({ docs: [] })),
            fs.collection('comments').where('postId', 'in', chunk).get().catch(() => ({ docs: [] }))
          ]);
          ls.docs.forEach((d) => { const x = d.data(); const r = out[x.postId]; if (r) { r.likes++; if (u && x.uid === u.uid) r.liked = true; } });
          cs.docs.forEach((d) => { const r = out[d.data().postId]; if (r) r.comments++; });
        }
        return out;
      },
      async toggleLike(id) {
        const u = me(); if (!u) throw new Error(HA.t('needLogin'));
        const ref = fs.collection('likes').doc(id + '__' + u.uid);
        const s = await ref.get();
        if (s.exists) { await ref.delete(); return false; }
        await ref.set({ postId: id, uid: u.uid, created: Date.now() }); return true;
      },
      async listComments(id) { return all(await fs.collection('comments').where('postId', '==', id).get()).sort((a, b) => a.created - b.created); },
      async addComment(id, text) {
        const u = me(); if (!u) throw new Error(HA.t('needLogin'));
        await fs.collection('comments').add({ postId: id, uid: u.uid, name: String(u.name || u.email).slice(0, 80), text: text.slice(0, 1000), created: Date.now() });
      },
      async deleteComment(cid) { await fs.collection('comments').doc(cid).delete(); },
      // ---- People: public profiles (no email) + follows. Two people following each other = friends.
      async saveProfile(u) {
        const name = String(u.name || u.email.split('@')[0]).slice(0, 80);
        await fs.collection('profiles').doc(u.uid).set({ name, nameLower: name.toLowerCase(), photo: String(u.photo || '').slice(0, 500), role: HA.isAdmin(u) ? 'admin' : u.role || 'student', updated: Date.now() });
      },
      async getProfile(id) { const s = await fs.collection('profiles').doc(id).get().catch(() => null); return s && s.exists ? Object.assign({ uid: id }, s.data()) : null; },
      async searchProfiles(q) {
        q = q.trim().toLowerCase(); if (!q) return [];
        const snap = await fs.collection('profiles').where('nameLower', '>=', q).where('nameLower', '<=', q + '\uf8ff').limit(20).get().catch(() => ({ docs: [] }));
        return snap.docs.map((d) => Object.assign({ uid: d.id }, d.data()));
      },
      async follow(to) {
        const u = me(); if (!u) throw new Error(HA.t('needLogin'));
        if (to === u.uid) return;
        await fs.collection('follows').doc(u.uid + '__' + to).set({ from: u.uid, to, created: Date.now() });
      },
      async unfollow(to) { await fs.collection('follows').doc(me().uid + '__' + to).delete(); },
      async listFollowing(id) { return (await fs.collection('follows').where('from', '==', id).limit(500).get()).docs.map((d) => d.data().to); },
      async listFollowers(id) { return (await fs.collection('follows').where('to', '==', id).limit(500).get()).docs.map((d) => d.data().from); },
      async listByOwner(id) { return all(await fs.collection('lessons').where('ownerUid', '==', id).where('visibility', '==', 'public').limit(100).get()).sort((a, b) => (b.created || 0) - (a.created || 0)); },
      watchNotebook(cb, onErr) { return fs.collection('notebooks').doc(me().uid).onSnapshot((d) => cb(d.exists ? d.data() : null), onErr); },
      async saveNotebook(data) { await fs.collection('notebooks').doc(me().uid).set(data); },
      async getTts() { const s = await fs.collection('settings').doc('tts').get(); return s.exists ? s.data() : null; },
      async setTts(a) { await fs.collection('settings').doc('tts').set(a); },
      async getAnnounce() { const s = await fs.collection('settings').doc('announce').get(); return s.exists ? s.data() : null; },
      async setAnnounce(a) { await fs.collection('settings').doc('announce').set(a); },
      async getExamLocks() { const s = await fs.collection('settings').doc('examLocks').get().catch(() => null); return (s && s.exists && s.data().locked) || []; },
      async setExamLock(pack, locked) { await fs.collection('settings').doc('examLocks').set({ locked: locked ? FV.arrayUnion(pack) : FV.arrayRemove(pack), updated: Date.now() }, { merge: true }); }
    };
    return A;
  }

  HA.initBackend = function () {
    const c = HA.config.firebase;
    if (c && c.apiKey && window.firebase) {
      try { HA.api = FirebaseAdapter(c); return; } catch (e) { console.error(e); }
    }
    HA.api = LocalAdapter();
  };
})();
