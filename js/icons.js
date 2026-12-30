/* Minimal line icons (24×24, stroke = currentColor) + automatic swap of interface emoji for these icons */
(function () {
  const P = {
    home: 'M3 11l9-8 9 8M5 9.5V21h14V9.5M10 21v-6h4v6',
    learn: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.5l-2 5-5 2 2-5z',
    exam: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
    vocab: 'M4 6h12v14H4zM8 3h12v14',
    grammar: 'M8 4C6 4 5 5 5 7v2c0 1-1 2-2 3 1 1 2 2 2 3v2c0 2 1 3 3 3M16 4c2 0 3 1 3 3v2c0 1 1 2 2 3-1 1-2 2-2 3v2c0 2-1 3-3 3',
    star: 'M12 3l2.8 5.8 6.2.8-4.5 4.4 1.1 6.3L12 17.3l-5.6 3 1.1-6.3L3 9.6l6.2-.8z',
    school: 'M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5',
    users: 'M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2c2.2.6 3.5 2.6 3.5 5.8',
    book: 'M2 5h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2zM22 5h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z',
    notebook: 'M6 3h12v18H6zM9 3v18M12 8h3',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
    pen: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
    menu: 'M4 7h16M4 12h16M4 17h16',
    settings: 'M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4',
    sound: 'M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11',
    trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
    search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
    folder: 'M3 6h6l2 2h10v11H3z',
    user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-4 3.6-7 8-7s8 3 8 7',
    chat: 'M4 5h16v11H9l-5 4z',
    mail: 'M3 5h18v14H3zM3 7l9 6 9-6',
    doc: 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4',
    lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
    help: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01',
    phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z',
    flag: 'M5 21V4M5 4h12l-2 4 2 4H5',
    play: 'M7 4l13 8-13 8z',
    check: 'M5 12l5 5 9-10',
    x: 'M6 6l12 12M18 6L6 18',
    down: 'M12 4v11M7 10l5 5 5-5M5 20h14',
    up: 'M12 20V9M7 14l5-5 5 5M5 4h14',
    globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18',
    bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z',
    cards: 'M3 7h13v13H3zM7 3h14v14',
    game: 'M6 8h12a4 4 0 0 1 0 8H6a4 4 0 0 1 0-8zM8 10.5v3M6.5 12h3M15.5 11.5h.01M17.5 13h.01',
    refresh: 'M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5',
    inbox: 'M3 13h5l1.5 3h5l1.5-3h5M5 5h14l2 8v6H3v-6z',
    cloud: 'M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z',
    device: 'M7 3h10v18H7zM11 18h2',
    clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
    alert: 'M12 4l9 16H3zM12 10v4M12 17h.01',
    bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
    calendar: 'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4',
    eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
    key: 'M8 15a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM11 11h10M18 11v3M15 11v2',
    clip: 'M8 4h8v3H8zM6 5H5v16h14V5h-1M9 12h6M9 16h4',
    trophy: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6',
    link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
    heart: 'M12 20s-8-4.5-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.5-8 10-8 10z',
    copy: 'M8 8h12v12H8zM4 16V4h12',
    logout: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10',
    sparkle: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6',
    target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2z',
    headphones: 'M4 15v-3a8 8 0 0 1 16 0v3M4 15h3v5H4zM17 15h3v5h-3z',
    chart: 'M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3',
    image: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15.5 9a1.5 1.5 0 1 0 0-.01',
    mic: 'M9 4a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3',
    pin: 'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
    fire: 'M12 21a7 7 0 0 0 7-7c0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-2 2-5 5-5 8a7 7 0 0 0 7 7z',
    plus: 'M12 5v14M5 12h14',
    sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
    moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',
    grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    music: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
    zap: 'M13 2L4 14h7l-1 8 9-12h-7z',
    rain: 'M7 15a4 4 0 0 1-.5-8A6 6 0 0 1 18 6a4.5 4.5 0 0 1-.5 9zM8 18l-1 3M12 18l-1 3M16 18l-1 3',
    back: 'M15 5l-7 7 7 7'
  };
  HA.icon = (name, cls) => P[name] ? '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" width="1.15em" height="1.15em" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + P[name] + '"/></svg>' : '';

  /* Interface emoji → icon. Emoji that have no icon are dropped when they only decorate a label. */
  const MAP = {
    '🏠': 'home', '🧭': 'learn', '📝': 'exam', '📚': 'vocab', '🧩': 'grammar', '⭐': 'star', '🌟': 'star', '🏫': 'school', '👥': 'users', '📕': 'book', '📖': 'book', '📘': 'book', '📗': 'book',
    '🛡️': 'shield', '🛡': 'shield', '✍️': 'pen', '✍': 'pen', '✏️': 'pen', '✏': 'pen', '🖊️': 'pen', '☰': 'menu', '⚙️': 'settings', '⚙': 'settings', '🔊': 'sound', '🔈': 'sound', '🗑': 'trash', '🗑️': 'trash',
    '🔎': 'search', '🔍': 'search', '📁': 'folder', '📂': 'folder', '🗂': 'folder', '🗂️': 'folder', '👤': 'user', '💬': 'chat', '✉️': 'mail', '✉': 'mail', '📧': 'mail', '📜': 'doc', '📄': 'doc', '📃': 'doc',
    '🔒': 'lock', '🔐': 'lock', '🛟': 'help', '❓': 'help', '📞': 'phone', '☎️': 'phone', '🚩': 'flag', '🏁': 'flag', '▶': 'play', '▶️': 'play', '✔': 'check', '✅': 'check', '✔️': 'check', '☑️': 'check',
    '✘': 'x', '❌': 'x', '✖': 'x', '⬇': 'down', '⬇️': 'down', '📥': 'inbox', '⬆': 'up', '⬆️': 'up', '📤': 'up', '🌐': 'globe', '💡': 'bulb', '🃏': 'cards', '🎮': 'game', '🔁': 'refresh', '🔄': 'refresh',
    '📒': 'notebook', '📓': 'notebook', '☁️': 'cloud', '📱': 'device', '⏳': 'clock', '⏱️': 'clock', '⏱': 'clock', '⏰': 'clock', '🕒': 'clock', '⚠️': 'alert', '⚠': 'alert', '📢': 'bell', '🔔': 'bell',
    '📅': 'calendar', '🗓️': 'calendar', '👁': 'eye', '👁️': 'eye', '👀': 'eye', '🔑': 'key', '🗝️': 'key', '📋': 'clip', '🏆': 'trophy', '🥇': 'trophy', '🔗': 'link', '❤️': 'heart', '♥': 'heart', '🤍': 'heart',
    '🚪': 'logout', '✨': 'sparkle', '🎯': 'target', '🎧': 'headphones', '📊': 'chart', '📈': 'chart', '🖼️': 'image', '🖼': 'image', '📷': 'image', '🎤': 'mic', '🎙️': 'mic', '📍': 'pin', '🔥': 'fire', '➕': 'plus', '🗣️': 'sound', '🗣': 'sound'
  };
  const keys = Object.keys(MAP).sort((a, b) => b.length - a.length).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const EMO = new RegExp('(' + keys.join('|') + '|(?:\\p{Regional_Indicator}{2})|(?:\\p{Extended_Pictographic}\\uFE0F?(?:\\u200D\\p{Extended_Pictographic}\\uFE0F?)*))\\s?', 'gu');
  const SKIP = '.emo,.ic-w,script,style,textarea,input,select,option,.post-body,.vr-body,.cmt,.comment,.c-body,[contenteditable],.reading,.book-body,.zh-text,.dialog,.ic,.keep-emoji,.mem-face,.node,.g-icon,.contact-card span';

  function swap(tn) {
    const s = tn.nodeValue;
    if (!s || s.length > 400) return;
    EMO.lastIndex = 0;
    if (!EMO.test(s)) return;
    const el = tn.parentElement; if (!el || el.closest(SKIP)) return;
    const rest = s.replace(EMO, '').trim();
    const frag = document.createDocumentFragment(); let last = 0; EMO.lastIndex = 0; let m;
    while ((m = EMO.exec(s))) {
      if (m.index > last) frag.appendChild(document.createTextNode(s.slice(last, m.index)));
      const name = MAP[m[1]] || MAP[m[1].replace(/\uFE0F/g, '')];
      if (name) { const sp = document.createElement('span'); sp.className = 'ic-w'; sp.innerHTML = HA.icon(name); frag.appendChild(sp); if (m[0] !== m[1] && rest) frag.appendChild(document.createTextNode(' ')); }
      else if (!rest) { const sp = document.createElement('span'); sp.className = 'emo'; sp.textContent = m[1]; frag.appendChild(sp); }
      last = m.index + m[0].length;
    }
    if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
    tn.parentNode.replaceChild(frag, tn);
  }
  function walk(root) {
    if (root.nodeType === 3) return swap(root);
    if (root.nodeType !== 1 || root.closest && root.closest(SKIP)) return;
    const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const list = []; let n;
    while ((n = it.nextNode())) list.push(n);
    list.forEach(swap);
  }
  HA.deEmoji = walk;
  const obs = new MutationObserver((ms) => { ms.forEach((m) => { if (m.type === 'characterData') swap(m.target); else m.addedNodes.forEach(walk); }); });
  const startObs = () => { walk(document.body); obs.observe(document.body, { childList: true, subtree: true, characterData: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startObs); else startObs();
})();
