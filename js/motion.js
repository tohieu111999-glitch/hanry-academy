/* Motion layer: page transitions, staggered entrances, scroll reveal, sliding nav indicator,
   ripples, bottom-sheet modals, count-up numbers. Everything is off when the OS asks for reduced motion. */
(function () {
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { document.documentElement.classList.add('no-motion'); return; }
  document.documentElement.classList.add('motion');
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const STAG = '.card, .game-card, .nb-item, .unit-item, .lcard, .level-card, .next-card, .feature, .side-card, .class-card, .dr, .vw, .sym-card, .wbw-item, .qz-q, .post, .grid3 > *, .nb-books > *, .tabs, .page-head, .chip-row, .path > *';

  /* ---------- Page enter ---------- */
  function enter(view) {
    view.classList.remove('page-in'); void view.offsetWidth; view.classList.add('page-in');
    const vh = innerHeight;
    let i = 0;
    $$(STAG, view).forEach((el) => {
      if (el.parentElement && el.parentElement.closest('.st, .rv')) return; // only outermost
      const top = el.getBoundingClientRect().top;
      if (top < vh) { el.classList.add('st'); el.style.setProperty('--i', Math.min(i++, 12)); }
      else { el.classList.add('rv'); io.observe(el); }
    });
    countUp(view);
  }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -40px 0px' });

  function countUp(root) {
    $$('.stat-mini b', root).forEach((b) => {
      const n = parseInt(b.textContent, 10); if (!(n > 0) || n > 100000) return;
      const t0 = performance.now(), d = 700;
      const step = (t) => { const p = Math.min(1, (t - t0) / d); b.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
      b.textContent = '0'; requestAnimationFrame(step);
    });
  }

  let lastHash = location.hash;
  function hookDispatch() {
    const orig = HA.dispatch;
    HA.dispatch = function (keep) {
      const changed = location.hash !== lastHash || !keep;
      lastHash = location.hash;
      const r = orig.apply(this, arguments);
      if (changed && !keep) enter($('#view'));
      return r;
    };
    const rs = HA.renderShell;
    HA.renderShell = function () { const r = rs.apply(this, arguments); slidePills(); return r; };
  }

  /* ---------- Sliding active indicator (side nav + bottom bar) ---------- */
  const pos = {};
  function slide(container, key, vertical) {
    if (!container) return;
    const on = $('a.on', container); let pill = $('.nav-pill', container);
    if (!pill) { pill = document.createElement('span'); pill.className = 'nav-pill'; container.prepend(pill); }
    if (!on) { pill.style.opacity = 0; return; }
    const r = { x: on.offsetLeft, y: on.offsetTop, w: on.offsetWidth, h: on.offsetHeight };
    const prev = pos[key];
    const set = (p) => { pill.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px)'; pill.style.width = p.w + 'px'; pill.style.height = p.h + 'px'; };
    pill.style.transition = 'none'; set(prev || r); pill.style.opacity = 1; void pill.offsetWidth;
    pill.style.transition = ''; set(r);
    pos[key] = r;
  }
  function slidePills() { slide($('#side nav'), 'side', true); slide($('#bottom'), 'bottom'); }

  /* ---------- Ripple ---------- */
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.btn, .chip-btn, .tabs a, #side nav a, #bottom a, .game-card, .unit-item, .qz-opt, .opt, .p-opt');
    if (!b) return;
    const r = b.getBoundingClientRect(); const s = Math.max(r.width, r.height) * 2;
    const rp = document.createElement('span'); rp.className = 'ripple';
    rp.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (e.clientX - r.left - s / 2) + 'px;top:' + (e.clientY - r.top - s / 2) + 'px';
    if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
    b.classList.add('rp-host'); b.appendChild(rp); setTimeout(() => rp.remove(), 650);
  }, { passive: true });

  /* ---------- Modal close animation ---------- */
  function hookModal() {
    const ui = HA.ui;
    ui.closeModal = function () {
      $$('.modal-wrap:not(.closing)').forEach((w) => {
        w.classList.add('closing');
        $$('[id]', w).forEach((x) => x.removeAttribute('id'));
        setTimeout(() => w.remove(), 220);
      });
      document.body.classList.remove('noscroll');
    };
  }

  /* ---------- Top bar on scroll ---------- */
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { document.body.classList.toggle('scrolled', scrollY > 8); ticking = false; });
  }, { passive: true });

  function boot() { hookDispatch(); hookModal(); slidePills(); enter($('#view')); addEventListener('resize', slidePills); }
  if (window.HA && HA.dispatch) boot(); else addEventListener('DOMContentLoaded', boot);
})();
