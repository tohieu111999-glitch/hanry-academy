/* "Start here" path on the home page, placement test (#/placement), admin homepage notice, automatic error reports */
(function () {
  const HA = window.HA, S = HA.state, t = HA.t, esc = (s) => HA.ui.esc(s), $ = (s, r) => (r || document).querySelector(s);
  const view = () => $('#view');

  Object.assign(HA.t.raw, {
    stH: ['Bắt đầu từ đây', 'Start here', '从这里开始', '從這裡開始', 'ここから始める'],
    stSub: ['Lộ trình gợi ý cho người mới — làm bài kiểm tra 5 phút để biết nên học từ đâu.', 'A suggested path for beginners — take a 5-minute test to see where to begin.', '给初学者的建议路线——先做 5 分钟测试，看看从哪里开始。', '給初學者的建議路線——先做 5 分鐘測驗，看看從哪裡開始。', '初心者向けのおすすめ順路'],
    st1: ['Phát âm', 'Pronunciation', '发音', '發音', '発音'], st1D: ['Thanh mẫu, vận mẫu, 4 thanh điệu', 'Initials, finals, the 4 tones', '声母、韵母、四声', '聲母、韻母、四聲', '声母・韻母・声調'],
    st2: ['Từ vựng', 'Vocabulary', '词汇', '詞彙', '語彙'], st2D: ['Theo cấp độ TOCFL A → C', 'By TOCFL level A → C', '按 TOCFL 等级', '按 TOCFL 等級', 'TOCFLレベル別'],
    st3: ['Bài đọc & ngữ pháp', 'Reading & grammar', '阅读与语法', '閱讀與語法', '読解と文法'], st3D: ['Bài học theo lộ trình', 'Lessons along the path', '按路线学习', '按路線學習', 'コースに沿って'],
    st4: ['Luyện đề TOCFL', 'TOCFL practice', 'TOCFL 模拟题', 'TOCFL 模擬題', 'TOCFL 模試'], st4D: ['Thi thử, xem điểm từng phần', 'Mock tests with section scores', '模拟考，看各部分分数', '模擬考，看各部分分數', '模試と分野別得点'],
    stTest: ['Kiểm tra trình độ (5 phút)', 'Placement test (5 min)', '程度测试（5 分钟）', '程度測驗（5 分鐘）', 'レベル診断（5分）'],
    plCtaD: ['Chưa biết bắt đầu từ đâu? Làm 20 câu để được gợi ý lộ trình.', 'Not sure where to begin? 20 questions, then a suggested path.', '不知道从哪里开始？做 20 题获得建议。', '不知道從哪裡開始？做 20 題獲得建議。', '20問でおすすめを表示'],
    stRetest: ['Làm lại bài kiểm tra', 'Retake the test', '重新测试', '重新測驗', 'もう一度'],
    stYour: ['Trình độ của bạn', 'Your level', '你的程度', '你的程度', 'あなたのレベル'],
    stNext: ['Nên học tiếp', 'Recommended next', '建议下一步', '建議下一步', '次のおすすめ'],
    stHide: ['Ẩn', 'Hide', '隐藏', '隱藏', '隠す'],
    plTitle: ['Kiểm tra trình độ tiếng Trung', 'Chinese placement test', '中文程度测试', '中文程度測驗', '中国語レベル診断'],
    plIntro: ['20 câu từ dễ đến khó (A1 → C1). Không biết thì chọn "Chưa biết" — đừng đoán, kết quả sẽ chính xác hơn.', '20 questions from easy to hard (A1 → C1). If you don\'t know, choose "Not sure" rather than guessing.', '20 题，由易到难（A1 → C1）。不会就选"不知道"，别猜。', '20 題，由易到難（A1 → C1）。不會就選「不知道」，別猜。', '20問（A1→C1）。分からなければ「分からない」を選んでください。'],
    plGo: ['Bắt đầu', 'Start', '开始', '開始', '開始'],
    plIdk: ['Chưa biết', 'Not sure', '不知道', '不知道', '分からない'],
    plQ: ['Câu', 'Question', '第', '第', '問'],
    plDone: ['Kết quả kiểm tra', 'Your result', '测试结果', '測驗結果', '結果'],
    plScore: ['Số câu đúng', 'Correct answers', '答对', '答對', '正解数'],
    plReview: ['Xem lại đáp án', 'Review answers', '查看答案', '查看答案', '答えを見る'],
    plSaved: ['Kết quả đã lưu — khối "Bắt đầu từ đây" ở trang chủ sẽ gợi ý theo trình độ này.', 'Saved — the "Start here" block on the home page now follows this level.', '已保存——首页"从这里开始"会按这个程度推荐。', '已儲存——首頁「從這裡開始」會按這個程度推薦。', '保存しました'],
    plL0: ['Mới bắt đầu', 'Beginner', '零基础', '零基礎', '入門'],
    plA0: ['Bạn nên bắt đầu từ phát âm: học thanh mẫu, vận mẫu và 4 thanh điệu, sau đó học từ vựng cấp A.', 'Start with pronunciation (initials, finals, tones), then level A vocabulary.', '建议从发音开始，再学 A 级词汇。', '建議從發音開始，再學 A 級詞彙。', '発音から始めましょう'],
    plA1: ['Bạn đã biết những câu cơ bản. Ôn lại phát âm, học tiếp từ vựng cấp A rồi thử đề Band A.', 'You know the basics. Review pronunciation, continue level A vocabulary, then try Band A.', '你已掌握基础。复习发音，继续 A 级词汇，再试 Band A。', '你已掌握基礎。複習發音，繼續 A 級詞彙，再試 Band A。', '基礎はOK'],
    plA2: ['Bạn ở khoảng A2. Luyện đề Band A cho chắc, rồi chuyển sang từ vựng cấp B.', 'Around A2. Practise Band A tests, then move to level B vocabulary.', '大约 A2。多练 Band A，再学 B 级词汇。', '大約 A2。多練 Band A，再學 B 級詞彙。', 'A2程度'],
    plB1: ['Bạn ở khoảng B1. Học từ vựng cấp B và luyện đề Band B.', 'Around B1. Study level B vocabulary and Band B tests.', '大约 B1。学 B 级词汇，练 Band B。', '大約 B1。學 B 級詞彙，練 Band B。', 'B1程度'],
    plB2: ['Bạn ở khoảng B2. Luyện đề Band B đến khi đều trên 80%, rồi thử Band C.', 'Around B2. Practise Band B until you score 80%+, then try Band C.', '大约 B2。Band B 稳定 80% 以上后试 Band C。', '大約 B2。Band B 穩定 80% 以上後試 Band C。', 'B2程度'],
    plC1: ['Bạn ở trình độ C. Luyện đề Band C và đọc các bài dài.', 'Level C. Practise Band C tests and longer readings.', 'C 级程度。练 Band C，多读长文。', 'C 級程度。練 Band C，多讀長文。', 'Cレベル'],
    anGo: ['Xem', 'View', '查看', '查看', '見る'],
    anH: ['Thông báo trên trang chủ', 'Home page notice', '首页公告', '首頁公告', 'トップのお知らせ'],
    anD: ['Hiện một dòng thông báo ở đầu trang chủ cho mọi người (lịch nghỉ, khoá mới…). Để trống ngày thì hiện đến khi anh gỡ.', 'Shows a one-line notice at the top of the home page. Leave the date empty to keep it until removed.', '在首页顶部显示一条公告。', '在首頁頂部顯示一條公告。', 'トップに一行表示'],
    anText: ['Nội dung thông báo', 'Notice text', '公告内容', '公告內容', '内容'],
    anLink: ['Liên kết (không bắt buộc)', 'Link (optional)', '链接（可选）', '連結（可選）', 'リンク（任意）'],
    anUntil: ['Tự tắt sau ngày', 'Hide after', '截止日期', '截止日期', '終了日'],
    anSave: ['Đăng thông báo', 'Publish', '发布', '發布', '公開'],
    anClear: ['Gỡ thông báo', 'Remove', '撤下', '撤下', '削除'],
    anOn: ['Đang hiện', 'Showing', '显示中', '顯示中', '表示中'],
    anOff: ['Chưa có thông báo', 'No notice', '没有公告', '沒有公告', 'なし'],
    anStyle: ['Kiểu', 'Style', '样式', '樣式', '種類'],
    anInfo: ['Tin tức', 'News', '消息', '消息', 'お知らせ'], anWarn: ['Quan trọng', 'Important', '重要', '重要', '重要'],
    erH: ['Lỗi tự động ghi nhận', 'Automatic error reports', '自动错误记录', '自動錯誤紀錄', '自動エラー記録'],
    erD: ['Lỗi xảy ra trên máy người dùng được gửi về đây (gộp lỗi giống nhau). Gửi em nội dung lỗi để sửa.', 'Errors on users\' devices are collected here (duplicates grouped).', '用户设备上的错误会汇总在这里。', '使用者裝置上的錯誤會彙整在這裡。', 'ユーザー端末のエラー'],
    erTimes: ['lần', 'times', '次', '次', '回'],
    erClear: ['Xoá tất cả', 'Clear all', '全部清除', '全部清除', '全削除'],
    erNone: ['Chưa có lỗi nào 🎉', 'No errors 🎉', '没有错误 🎉', '沒有錯誤 🎉', 'エラーなし 🎉'],
  });

  /* ---------- placement questions (written for Hanry Academy; a = index of the correct option) ---------- */
  const PQ = [
    ['A1', '你叫什麼______？', ['名字', '朋友', '老師', '學生'], 0, '你叫什麼名字？ = Bạn tên là gì?'],
    ['A1', '他是台灣人，我______是台灣人。', ['也', '很', '太', '都'], 0, '也 = cũng. 都 dùng cho số nhiều (我們都是).'],
    ['A1', '這本書多少______？', ['錢', '人', '點', '年'], 0, '多少錢 = bao nhiêu tiền.'],
    ['A1', '現在幾______？——三點半。', ['點', '個', '天', '本'], 0, '幾點 = mấy giờ.'],
    ['A2', '哥哥______我高。', ['比', '跟', '對', '給'], 0, 'A 比 B + tính từ: so sánh hơn.'],
    ['A2', '你去______日本嗎？', ['過', '著', '得', '地'], 0, '過 chỉ trải nghiệm đã từng.'],
    ['A2', '她說中文說______很流利。', ['得', '的', '地', '了'], 0, 'Động từ + 得 + bổ ngữ mức độ.'],
    ['A2', '因為下雨，______我們不去公園了。', ['所以', '但是', '而且', '或者'], 0, '因為……所以…… = vì… nên…'],
    ['B1', '請你______門關上。', ['把', '被', '讓', '從'], 0, 'Câu chữ 把: 把 + tân ngữ + động từ + kết quả.'],
    ['B1', '我的錢包______小偷偷走了。', ['被', '把', '對', '向'], 0, 'Câu bị động với 被.'],
    ['B1', '這個問題太難了，我想______出來。', ['不', '沒', '得', '了'], 0, 'Bổ ngữ khả năng phủ định: 想不出來 = nghĩ không ra.'],
    ['B1', '______明天下雨，我們就不去爬山了。', ['要是', '雖然', '不但', '除了'], 0, '要是……就…… = nếu… thì…'],
    ['B2', '他______會說中文，______會說日文。', ['不但……而且', '雖然……但是', '因為……所以', '即使……也'], 0, '不但……而且…… = không những… mà còn…'],
    ['B2', '這件事我______不知道，你別問我了。', ['根本', '幾乎', '差不多', '終於'], 0, '根本 + phủ định = hoàn toàn không.'],
    ['B2', '他工作很努力，______得到了老闆的肯定。', ['終於', '難道', '反而', '何必'], 0, '終於 = cuối cùng (sau nỗ lực).'],
    ['B2', '「他對這個城市了如指掌。」意思是：', ['他非常熟悉這個城市', '他不喜歡這個城市', '他第一次來這個城市', '他想離開這個城市'], 0, '了如指掌 = rõ như lòng bàn tay.'],
    ['C1', '這項政策一推出，就______了社會各界的廣泛討論。', ['引起', '發生', '出現', '發現'], 0, '引起討論 = gây ra (dấy lên) thảo luận.'],
    ['C1', '面對困難，我們應該迎難而上，______輕言放棄。', ['切勿', '未必', '以免', '不免'], 0, '切勿 = tuyệt đối đừng.'],
    ['C1', '他的報告內容空洞，______，讓人聽了昏昏欲睡。', ['言之無物', '一針見血', '引人入勝', '畫龍點睛'], 0, '言之無物 = nói mà chẳng có nội dung.'],
    ['C1', '「這筆交易對雙方而言是雙贏的局面。」「雙贏」的意思是：', ['兩方都得到好處', '兩方都輸了', '一方贏一方輸', '還不知道結果'], 0, '雙贏 = đôi bên cùng có lợi.'],
  ];
  const LV = ['A1', 'A2', 'B1', 'B2', 'C1'];
  // level reached = highest level with >= 3/4 correct, provided every lower level has >= 2/4
  function levelOf(ok) {
    let lv = -1;
    for (let i = 0; i < LV.length; i++) {
      const n = PQ.reduce((s, q, j) => s + (q[0] === LV[i] && ok[j] ? 1 : 0), 0);
      if (n >= 3) lv = i; else if (n < 2) break;
    }
    return lv;   // -1 = beginner
  }
  const lvName = (lv) => (lv < 0 ? t('plL0') : LV[lv]);
  const ADV = ['plA0', 'plA1', 'plA2', 'plB1', 'plB2', 'plC1'];
  const NEXT = [
    [['#/learn/sounds', 'st1'], ['#/vocab/a', 'st2']],
    [['#/learn/sounds', 'st1'], ['#/vocab/a', 'st2'], ['#/exams', 'st4']],
    [['#/exams', 'st4'], ['#/vocab/b', 'st2']],
    [['#/vocab/b', 'st2'], ['#/exams', 'st4']],
    [['#/exams', 'st4'], ['#/vocab/c', 'st2']],
    [['#/exams', 'st4'], ['#/vocab/c', 'st2'], ['#/learn', 'st3']],
  ];

  /* ---------- "Start here" block ---------- */
  const STEPS = [['#/learn/sounds', 'st1', 'st1D', 'sound'], ['#/vocab', 'st2', 'st2D', 'vocab'], ['#/learn', 'st3', 'st3D', 'book'], ['#/exams', 'st4', 'st4D', 'exam']];
  function startHTML() {
    if (HA.LS.get('ha_start_off', 0)) return '';
    const P = S.data && S.data.placement;
    const rec = P ? NEXT[P.lv + 1].map((x) => x[0]) : ['#/learn/sounds'];
    return '<section class="st-box card" id="stBox"><div class="st-head"><div><h2>' + HA.icon('target') + ' ' + t('stH') + '</h2><p class="muted small">' + t('stSub') + '</p></div>' +
      '<button class="icon-btn" id="stHide" title="' + t('stHide') + '">✕</button></div>' +
      '<div class="st-steps">' + STEPS.map((s, i) => '<a class="st-step' + (rec.includes(s[0]) || (s[0] === '#/vocab' && rec.some((r) => r.startsWith('#/vocab'))) ? ' rec' : '') + '" href="' + (s[0] === '#/vocab' && P ? (rec.find((r) => r.startsWith('#/vocab')) || s[0]) : s[0]) + '"><span class="st-n">' + (i + 1) + '</span><span class="st-ic">' + HA.icon(s[3]) + '</span><b>' + t(s[1]) + '</b><small>' + t(s[2]) + '</small></a>').join('') + '</div>' +
      '<div class="st-foot">' + (P ? '<span class="st-lv">' + t('stYour') + ': <b>' + esc(lvName(P.lv)) + '</b> <small class="muted">(' + P.score + '/20)</small></span>' : '') +
      '<a class="btn ' + (P ? 'ghost sm' : 'blue') + '" href="#/placement">' + HA.icon('check') + ' ' + t(P ? 'stRetest' : 'stTest') + '</a></div></section>';
  }

  /* ---------- homepage notice ---------- */
  let annP = null;
  const getAnn = (force) => (annP && !force ? annP : (annP = HA.api.getAnnounce().catch(() => null)));
  const annKey = (a) => 'ha_ann_' + String(a.updated || 0);
  function annBarHTML(a) {
    if (!a || !a.text || (a.until && Date.now() > a.until) || HA.LS.get(annKey(a), 0)) return '';
    return '<div class="ann-bar ' + (a.style === 'warn' ? 'warn' : '') + '" id="annBar"><span class="ann-ic">' + HA.icon(a.style === 'warn' ? 'alert' : 'bell') + '</span><span class="ann-t">' + esc(a.text) + '</span>' +
      (a.link ? '<a class="btn sm ' + (a.style === 'warn' ? 'red' : 'blue') + '" href="' + esc(a.link) + '"' + (/^https?:/.test(a.link) ? ' target="_blank" rel="noopener"' : '') + '>' + t('anGo') + '</a>' : '') +
      '<button class="icon-btn" id="annX" aria-label="' + t('close') + '">✕</button></div>';
  }

  const thH = HA.todayHTML;
  HA.todayHTML = function () { return '<div id="annSlot"></div>' + thH() + startHTML(); };
  const tbH = HA.todayBind;
  HA.todayBind = function (root) {
    tbH(root);
    const r = root || document;
    const slot = $('#annSlot', r); const home = slot && slot.closest('.home');
    if (slot && home) home.parentNode.insertBefore(slot, home.parentNode.querySelector('#wel') || home);
    getAnn().then((a) => { const s = $('#annSlot'); if (s) s.innerHTML = annBarHTML(a); });
  };
  document.addEventListener('click', (e) => {
    if (e.target.closest('#stHide')) { HA.LS.set('ha_start_off', 1); const b = $('#stBox'); if (b) b.remove(); HA.ui.toast(t('stHideT'), 'good'); }
    if (e.target.closest('#annX')) { getAnn().then((a) => a && HA.LS.set(annKey(a), 1)); const b = $('#annBar'); if (b) b.remove(); }
  });
  HA.t.raw.stHideT = ['Đã ẩn. Có thể làm bài kiểm tra trình độ ở mục Lộ trình học.', 'Hidden. The placement test is still in Learn.', '已隐藏。', '已隱藏。', '非表示にしました'];

  /* ---------- placement test ---------- */
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  let RUN = null;   // the test in progress survives a re-render of the route
  HA.route(/^\/placement$/, function () {
    const D = HA.zh.disp;
    if (RUN) return RUN();
    view().innerHTML = '<a class="back" href="#/">← ' + t('navHome') + '</a><div class="pl card" id="plIntro"><h1>' + HA.icon('target') + ' ' + t('plTitle') + '</h1><p class="muted">' + t('plIntro') + '</p>' +
      '<div class="pl-lv">' + LV.map((l) => '<span>' + l + '</span>').join('') + '</div><button class="btn blue big" id="plGo">' + t('plGo') + ' →</button></div>';
    $('#plGo').onclick = () => {
      const Q = PQ.map((q, i) => ({ i, lv: q[0], q: q[1], why: q[4], o: shuffle(q[2].map((x, k) => ({ x, ok: k === q[3] }))) }));
      const ans = [];
      let n = 0;
      const show = () => {
        RUN = show;
        const q = Q[n];
        view().innerHTML = '<div class="pl card"><div class="pl-top"><span>' + t('plQ') + ' ' + (n + 1) + '/20</span><span class="chip">' + q.lv + '</span></div>' +
          '<div class="pl-bar"><i style="width:' + (n / 20 * 100) + '%"></i></div>' +
          '<div class="pl-q zh">' + esc(D(q.q)) + '</div>' +
          '<div class="pl-opts">' + q.o.map((o, k) => '<button class="pl-o" data-k="' + k + '"><b>' + 'ABCD'[k] + '</b> <span class="zh">' + esc(D(o.x)) + '</span></button>').join('') +
          '<button class="pl-o idk" data-k="-1">🤷 ' + t('plIdk') + '</button></div></div>';
        view().querySelectorAll('.pl-o').forEach((b) => (b.onclick = () => {
          const k = +b.dataset.k; ans[n] = k;
          n++;
          if (n < Q.length) show(); else done();
        }));
      };
      const done = () => {
        RUN = null;
        const ok = Q.map((q, j) => ans[j] >= 0 && q.o[ans[j]].ok);
        const okByOrig = []; Q.forEach((q, j) => (okByOrig[q.i] = ok[j]));
        const lv = levelOf(okByOrig), score = ok.filter(Boolean).length;
        S.data.placement = { lv, score, date: Date.now() }; HA.saveData();
        const per = LV.map((l) => [l, Q.filter((q, j) => q.lv === l && ok[j]).length]);
        view().innerHTML = '<a class="back" href="#/">← ' + t('navHome') + '</a><div class="pl card pl-res"><h1>' + t('plDone') + '</h1>' +
          '<div class="pl-big"><small>' + t('stYour') + '</small><b>' + esc(lvName(lv)) + '</b><span class="muted">' + t('plScore') + ': ' + score + '/20</span></div>' +
          '<div class="pl-per">' + per.map(([l, c]) => '<div><span>' + l + '</span><div class="pl-pb"><i style="width:' + c * 25 + '%" class="' + (c >= 3 ? 'g' : c >= 2 ? 'o' : 'r') + '"></i></div><small>' + c + '/4</small></div>').join('') + '</div>' +
          '<p class="pl-adv">' + t(ADV[lv + 1]) + '</p>' +
          '<div class="row wrap">' + NEXT[lv + 1].map((x, i) => '<a class="btn ' + (i ? 'ghost' : 'blue') + '" href="' + x[0] + '">' + t(x[1]) + (x[0].startsWith('#/vocab/') ? ' ' + x[0].slice(-1).toUpperCase() : '') + ' →</a>').join('') + '</div>' +
          '<p class="small muted">✅ ' + t('plSaved') + '</p>' +
          '<details class="pl-rev"><summary>' + t('plReview') + '</summary>' + Q.map((q, j) => '<div class="pl-ri ' + (ok[j] ? 'ok' : 'no') + '"><span class="chip">' + q.lv + '</span> <span class="zh">' + esc(D(q.q)) + '</span><br>' +
            (ok[j] ? '✅ ' : '❌ ' + (ans[j] >= 0 ? '<s class="zh">' + esc(D(q.o[ans[j]].x)) + '</s> → ' : '')) + '<b class="zh">' + esc(D(q.o.find((o) => o.ok).x)) + '</b><br><small class="muted">' + esc(q.why) + '</small></div>').join('') + '</details></div>';
      };
      show();
    };
  });

  window.addEventListener('hashchange', () => { if (!/^#\/placement/.test(location.hash)) RUN = null; });

  /* ---------- automatic error reports ---------- */
  let sent = 0; const seen = new Set();
  function report(msg, stack) {
    msg = String(msg || '').slice(0, 300);
    if (!msg || sent >= 3 || seen.has(msg) || /^Script error\.?$|ResizeObserver|extension:\/\/|Non-Error promise|Load failed|Failed to fetch|NetworkError|play\(\) request|AbortError|NotAllowedError/i.test(msg + ' ' + (stack || ''))) return;
    seen.add(msg); sent++;
    const info = [msg, String(stack || '').split('\n').slice(0, 4).join('\n'), navigator.userAgent.slice(0, 160), 'v=' + ((document.querySelector('script[src*="app.js"]') || {}).src || '').split('v=')[1]].join('\n');
    setTimeout(() => HA.api && HA.api.submitReport({ type: 'error', message: info.slice(0, 2000), page: String(location.hash || '#/').slice(0, 300) }).catch(() => {}), 50);
  }
  window.addEventListener('error', (e) => { if (e.filename && !e.filename.startsWith(location.origin)) return; report(e.message, e.error && e.error.stack); });
  window.addEventListener('unhandledrejection', (e) => { const r = e.reason || {}; report(r.message || r, r.stack); });

  /* ---------- admin cards ---------- */
  HA.startAdmin = async function (root) {
    const box = document.createElement('div'); box.className = 'card wide'; box.id = 'annAdm';
    const eb = document.createElement('div'); eb.className = 'card wide'; eb.id = 'errAdm';
    const grid = root.querySelector('.admin-grid'); if (!grid) return;
    grid.insertBefore(eb, grid.firstChild); grid.insertBefore(box, grid.firstChild);
    const fmt = (ms) => new Date(ms).toLocaleDateString('vi-VN');
    const drawAnn = async () => {
      const a = await getAnn(true);
      const live = a && a.text && !(a.until && Date.now() > a.until);
      box.innerHTML = '<h3>📣 ' + t('anH') + '</h3><p class="small muted">' + t('anD') + '</p>' +
        '<p class="small">' + (live ? '<span class="chip good">' + t('anOn') + '</span> ' + esc(a.text) + (a.until ? ' <small class="muted">→ ' + fmt(a.until) + '</small>' : '') : '<span class="muted">' + t('anOff') + '</span>') + '</p>' +
        '<form id="annForm" class="ann-form"><textarea class="input" name="text" maxlength="300" rows="2" required placeholder="' + t('anText') + '">' + esc((a && a.text) || '') + '</textarea>' +
        '<div class="row wrap"><input class="input" name="link" maxlength="300" placeholder="' + t('anLink') + '" value="' + esc((a && a.link) || '') + '">' +
        '<label class="small">' + t('anUntil') + ' <input class="input" type="date" name="until" value="' + (a && a.until ? new Date(a.until - 864e5 + 1).toISOString().slice(0, 10) : '') + '"></label>' +
        '<label class="small">' + t('anStyle') + ' <select class="input" name="style"><option value="info">' + t('anInfo') + '</option><option value="warn"' + (a && a.style === 'warn' ? ' selected' : '') + '>' + t('anWarn') + '</option></select></label></div>' +
        '<div class="row"><button class="btn green">' + t('anSave') + '</button>' + (live ? '<button type="button" class="btn ghost" id="annDel">' + t('anClear') + '</button>' : '') + '</div></form>';
      box.querySelector('#annForm').onsubmit = async (e) => {
        e.preventDefault(); const f = e.target;
        const u = f.until.value ? new Date(f.until.value + 'T23:59:59').getTime() : 0;
        try { await HA.api.setAnnounce({ text: f.text.value.trim().slice(0, 300), link: f.link.value.trim().slice(0, 300), style: f.style.value, until: u, updated: Date.now() }); HA.ui.toast('✓', 'good'); drawAnn(); } catch (err) { HA.ui.toast(err.message, 'bad'); }
      };
      const del = box.querySelector('#annDel'); if (del) del.onclick = async () => { await HA.api.setAnnounce({ text: '', link: '', style: 'info', until: 0, updated: Date.now() }); drawAnn(); };
    };
    const drawErr = async () => {
      const l = (await HA.api.listReports()).filter((r) => r.type === 'error');
      const g = {}; l.forEach((r) => { const k = String(r.message || '').split('\n')[0]; (g[k] = g[k] || { n: 0, last: 0, r, ids: [] }); g[k].n++; g[k].ids.push(r.id); if ((r.created || 0) > g[k].last) { g[k].last = r.created || 0; g[k].r = r; } });
      const rows = Object.values(g).sort((a, b) => b.last - a.last);
      eb.innerHTML = '<h3>🐞 ' + t('erH') + ' <small class="muted">(' + l.length + ')</small></h3><p class="small muted">' + t('erD') + '</p>' +
        (rows.length ? '<div class="err-list">' + rows.map((x) => '<details class="err-i"><summary><b>' + x.n + ' ' + t('erTimes') + '</b> · ' + esc(String(x.r.message).split('\n')[0]) + ' <small class="muted">' + fmt(x.last) + ' · ' + esc(x.r.page || '') + '</small></summary><pre>' + esc(x.r.message) + '\n' + esc(x.r.email || '') + '</pre></details>').join('') + '</div>' +
          '<button class="btn ghost sm" id="errClr">' + t('erClear') + '</button>' : '<p class="muted">' + t('erNone') + '</p>');
      const c = eb.querySelector('#errClr'); if (c) c.onclick = async () => { if (!(await HA.ui.confirm(t('erClear') + '?'))) return; for (const r of l) await HA.api.deleteReport(r.id).catch(() => {}); drawErr(); };
    };
    drawAnn().catch((e) => (box.innerHTML = '<p class="bad">' + esc(e.message) + '</p>'));
    drawErr().catch((e) => (eb.innerHTML = '<p class="bad">' + esc(e.message) + '</p>'));
  };
})();
