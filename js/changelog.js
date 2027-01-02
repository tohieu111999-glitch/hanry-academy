/* Hanry Academy — update log. The admin (and teachers, for teacher items) get a
   "what was updated" popup the first time they open the site after a release;
   #/changelog lists every release. Add new releases at the top of LOG. */
(function () {
  'use strict';
  const HA = window.HA, S = HA.state, esc = HA.ui.esc;
  // who: s = học viên, t = giáo viên, a = admin, g = khách
  const LOG = [
    { v: '2027-01-07', items: [
      { who: 's', go: '#/daily', vi: 'Học từ mỗi ngày: mỗi ngày 5–20 từ mới theo trình độ (đúng thứ tự sách TOCFL), thẻ học tự đọc từ và câu ví dụ, kiểm tra nhanh 3 kiểu (nghe chọn nghĩa, nghĩa chọn chữ, chữ chọn nghĩa), từ tự vào Sổ tay và được nhắc ôn đúng lúc. Ôn từ cũ cũng bằng câu hỏi; trang chủ có ô "từ mới hôm nay".', zh: '每日學詞：每天按程度學 5–20 個新詞（依 TOCFL 詞彙書順序），自動朗讀詞語與例句，三種小測驗，學完自動加入生詞本並按時複習。' },
      { who: 's', go: '#/notebook', vi: 'Thẻ lật trong Sổ tay hiện thêm câu ví dụ có nút đọc.', zh: '生詞本的字卡顯示例句，可點擊朗讀。' },
    ] },
    { v: '2027-01-06', items: [
      { who: 'a', go: '#/admin', vi: 'Giọng đọc cố định: dán địa chỉ máy chủ đọc trong Quản trị → Giọng đọc cố định, mọi chỗ đọc trên web dùng giọng Đài Loan (HsiaoChen, YunJhe) thay cho giọng của máy người xem. Hướng dẫn: tools/tts-worker/HUONG-DAN.md.', zh: '固定朗讀語音：管理員在後台設定朗讀伺服器後，全站使用固定的台灣語音（曉臻、雲哲），不再使用裝置語音。' },
      { who: 's', vi: 'Nhập vai với bài giáo viên tải lên: mỗi nhân vật giữ một giọng nam/nữ riêng.', zh: '角色扮演：老師上傳的對話，每個角色固定使用各自的男聲或女聲。' },
    ] },
    { v: '2027-01-05', items: [
      { who: 't', go: '#/classes', vi: 'Giáo viên giao bài luyện cho lớp: dán hoặc tải bài văn / hội thoại (PDF, Word), chọn Nhập vai · Đọc to · Nghe chép, đặt hạn nộp; xem ai đã làm, điểm từng câu, câu khó nhất, tải bảng điểm CSV.', zh: '老師可布置課堂練習：貼上或上傳課文／對話（PDF、Word），選擇角色扮演・朗讀・聽寫並設截止日；查看誰完成、逐句分數、最難的句子，並下載 CSV 成績。' },
      { who: 's', go: '#/post/hoi-thoai-quan-ca-phe', vi: 'Giọng đọc tự nhiên: 2 bài hội thoại dùng giọng Edge, mỗi nhân vật một giọng; nghe chép ở bài có ghi âm phát đúng đoạn câu từ file ghi âm.', zh: '更自然的朗讀：兩篇對話使用 Edge 語音、每個角色不同聲音；有錄音的課文聽寫時直接播放該句錄音。' },
    ] },
    { v: '2027-01-04', items: [
      { who: 's', go: '#/post/hoi-thoai-hen-xem-phim', vi: 'Bài hội thoại có nút "Nhập vai": chọn một vai, máy đọc vai kia, tới lượt mình thì đọc và được chấm từng câu.', zh: '對話課新增「角色扮演」：選一個角色，系統念另一角，輪到你時朗讀並逐句評分。' },
      { who: 's', go: '#/post/hoi-thoai-quan-ca-phe', vi: 'Mọi bài đọc tiếng Trung có nút "Nghe chép": nghe từng câu, gõ lại bằng chữ Hán hoặc pinyin, chấm từng chữ xanh – cam – đỏ.', zh: '每篇中文課新增「聽寫」：逐句聽寫，可打漢字或拼音，逐字標示對錯。' },
      { who: 's', go: '#/post/hoi-thoai-quan-ca-phe', vi: 'Thêm 2 bài hội thoại: Ở quán cà phê (A1), Rủ bạn đi xem phim (A2).', zh: '新增兩篇對話：在咖啡店（A1）、約朋友看電影（A2）。' },
    ] },
    { v: '2027-01-03', items: [
      { who: 's', go: '#/placement', vi: 'Trang chủ có khối "Bắt đầu từ đây" (4 bước) và bài kiểm tra trình độ 20 câu A1 → C1, làm xong gợi ý nên học tiếp từ đâu.', zh: '首頁新增「從這裡開始」與 20 題程度測驗（A1–C1），測完推薦學習路線。' },
      { who: 's', go: '#/placement', vi: 'Kiểm tra trình độ chống đoán mò: kho 50 câu lấy ngẫu nhiên, có vòng xác nhận 5 câu ở đúng cấp vừa đạt (sai nhiều thì hạ cấp). Kiểm tra lại chỉ gồm 6 câu ở cấp hiện tại: sai nhiều hạ cấp, đúng gần hết được thử lên cấp trên.', zh: '程度測驗防猜：50 題隨機抽題、同級確認輪（錯多降級）；複測只考目前等級 6 題，錯多降級、幾乎全對可挑戰上一級。' },
      { who: 'a', go: '#/admin', vi: 'Quản trị: đăng thông báo lên đầu trang chủ (có hẹn ngày tự tắt).', zh: '管理：可在首頁頂部發布公告（可設截止日期）。' },
      { who: 'a', go: '#/admin', vi: 'Quản trị: lỗi xảy ra trên máy người dùng được tự ghi lại và gộp theo loại.', zh: '管理：自動收集使用者端的錯誤。' },
    ] },
    { v: '2027-01-02', items: [
      { who: 's', go: '#/exams', vi: 'Trung tâm đề thi: tìm và lọc đề, bảng câu hỏi + đánh dấu "Chưa chắc", tự lưu bài làm dở, kết quả theo từng phần kèm đề xuất ôn, làm lại câu sai, Sổ câu sai, Lịch sử làm bài, báo lỗi từng câu.', zh: '試題中心：搜尋篩選、題目導航與「不確定」標記、自動儲存、分項成績與複習建議、錯題本、作答紀錄、逐題回報。' },
      { who: 's', go: '#/', vi: 'Người mới vào web: mặc định chữ phồn thể.', zh: '新訪客預設顯示繁體字。' },
      { who: 's', go: '#/learn/sounds', vi: 'Bảng phát âm xếp theo chuẩn giáo trình: thanh mẫu, vận mẫu đơn, vận mẫu kép, vận mẫu mũi, vận mẫu cuốn lưỡi; dùng bộ ghi âm mới, rõ và sạch.', zh: '發音表依教材排列（聲母、單韻母、複韻母、鼻韻母、捲舌韻母），改用新錄音。' },
      { who: 's', go: '#/learn/sounds', vi: 'Bảng phát âm: ong, iu, iong, ui, un giờ đọc đúng vần (ōng, iū, iōng, uī, ūn), không kèm phụ âm đầu.', zh: '發音表：ong、iu、iong、ui、un 改為只念韻母。' },
    ] },
    { v: '2027-01-01', items: [
      { who: 's', go: '#/learn/sounds', vi: 'Tự chấm phát âm: bấm 🎤 rồi đọc, máy chấm từng chữ (xanh đúng, cam gần đúng, đỏ sai) và cho điểm %. Có ở bảng phát âm, thẻ từ, từng câu và "Luyện đọc cả bài".', zh: '朗讀自動評分：按 🎤 朗讀，逐字標示（綠＝正確、橘＝接近、紅＝錯誤）並給分數。' },
      { who: 's', go: '#/learn/sounds', vi: 'Cách đọc mới cho từng ô trong bảng phát âm (b = bō, p = pō… a = ā, ü = yū…).', zh: '發音表每一格改用新的示範讀音（ㄅ＝bō…）。' },
      { who: 'a', go: '#/learn/sounds', vi: 'Nút "Chỉnh phát âm" (chỉ admin): ghi âm hoặc tải file cho từng ô, có thể trả về âm mặc định.', zh: '「編輯發音」（僅管理員）：每一格可錄音或上傳音檔。' },
    ] },
    { v: '2026-12-31', items: [
      { who: 's', go: '#/learn/sounds', vi: 'Bảng phát âm mới: thanh điệu, âm đầu, âm cuối — Pinyin hoặc 注音; chạm để nghe, thanh luyện tập, bài "Học đọc phiên âm".', zh: '全新發音表：聲調、聲母、韻母（拼音／注音），點一下就聽，附聽音練習。' },
      { who: 'g', go: '#/', vi: 'Trang chào mới cho khách: tra từ minh hoạ, thẻ từ 3D, con số tự đếm.', zh: '訪客首頁改版。' },
      { who: 's', go: '#/', vi: 'Hướng dẫn lần đầu, chỉnh cỡ chữ (Cài đặt), chia sẻ ảnh thẻ từ, thanh tiến độ khi đọc bài, nút lên đầu trang.', zh: '新手導覽、字體大小、分享單字圖片、閱讀進度條。' },
      { who: 's', go: '#/', vi: 'Tra từ: gõ là thẻ từ hiện ngay trên cùng, thêm vào sổ tay được luôn.', zh: '查詞：輸入即顯示單字卡，可直接加入筆記本。' },
    ] },
    { v: '2026-12-30', items: [
      { who: 't', go: '#/teach', vi: 'Công cụ giáo viên: tổng quan lớp, bảng điểm, mời vào lớp bằng mã/QR, trình chiếu, sao chép bài kiểm tra sang lớp khác, tạo bài ôn từ câu sai, in.', zh: '教師工具：班級總覽、成績表、代碼／QR 邀請、投影模式、複製測驗、錯題複習、列印。' },
      { who: 't', go: '#/finals', vi: 'Ôn thi cuối kỳ: giáo viên tải PDF/Word lên, bấm "Phân tích" là thành bài ôn; admin mở khoá cho từng người.', zh: '期末複習：上傳 PDF／Word 一鍵分析成練習；管理員可逐一開放。' },
    ] },
  ];
  const WHO = { s: ['Học viên', '學生'], t: ['Giáo viên', '老師'], a: ['Admin', '管理員'], g: ['Khách', '訪客'] };
  const zhUI = () => ['zht', 'zhs', 'ja'].includes(S.settings.lang);
  const role = () => (HA.isAdmin(S.user) ? 'a' : S.user && (S.user.role === 'teacher' || (HA.roleOf && HA.roleOf(S.user) === 'teacher')) ? 't' : '');
  const visible = (it, r) => r === 'a' || (r === 't' && (it.who === 't' || it.who === 's'));
  const fmt = (v) => { const [y, m, d] = v.split('-'); return d + '/' + m + '/' + y; };
  function listHTML(rels, r) {
    return rels.map((rel) => {
      const items = rel.items.filter((it) => visible(it, r || 'a'));
      if (!items.length) return '';
      return '<div class="cl-rel"><div class="cl-date">' + fmt(rel.v) + '</div>' + items.map((it) => '<a class="cl-it" href="' + esc(it.go || '#/') + '"><span class="cl-who ' + it.who + '">' + WHO[it.who][zhUI() ? 1 : 0] + '</span><span class="cl-txt">' + esc(zhUI() ? it.zh : it.vi) + '</span><span class="cl-go">›</span></a>').join('') + '</div>';
    }).join('');
  }
  const T = (vi, zh) => (zhUI() ? zh : vi);
  function popup() {
    const r = role(); if (!r) return;
    const key = 'ha_cl_' + (S.user.uid || S.user.email);
    const seen = localStorage.getItem(key);
    const fresh = LOG.filter((rel) => !seen || rel.v > seen).filter((rel) => rel.items.some((it) => visible(it, r)));
    localStorage.setItem(key, LOG[0].v);
    if (!seen && r === 't') return; // first visit as teacher: no backlog
    if (!fresh.length) return;
    const n = fresh.reduce((a, rel) => a + rel.items.filter((it) => visible(it, r)).length, 0);
    HA.ui.modal('<div class="cl"><div class="nw-badge">' + HA.icon('sparkle') + '</div><h3>' + T('Bản cập nhật mới', '網站更新') + '</h3><p class="muted small">' + T(n + ' thay đổi kể từ lần trước anh vào — chạm từng mục để xem thử.', '自上次登入以來有 ' + n + ' 項更新，點選即可查看。') + '</p>' +
      '<div class="cl-list">' + listHTML(fresh, r) + '</div><div class="row mt"><a class="btn ghost sm" href="#/changelog">' + T('Xem toàn bộ nhật ký', '查看全部紀錄') + '</a><button class="btn blue sm" data-clok>' + T('Đã xem', '知道了') + '</button></div></div>', { cls: 'small' });
    const m = document.querySelector('.modal');
    m.addEventListener('click', (e) => { if (e.target.closest('[data-clok], a')) HA.ui.closeModal(); });
  }
  HA.changelogPopup = popup;
  // once signed in (auth arrives asynchronously), show it when nothing else is open
  let tries = 0;
  const tick = setInterval(() => {
    tries++;
    if (tries > 40) return clearInterval(tick);
    if (!S.user) return;
    if (document.querySelector('.modal, .tour-pop')) return;
    clearInterval(tick); popup();
  }, 1500);

  HA.route(/^\/changelog$/, function () {
    const r = role() || 's';
    const rels = r === 's' ? LOG.map((rel) => ({ v: rel.v, items: rel.items.filter((it) => it.who === 's' || it.who === 'g') })) : LOG;
    document.getElementById('view').innerHTML = '<a class="back" href="#/">← ' + HA.t('navHome') + '</a><h1>' + HA.icon('sparkle') + ' ' + T('Nhật ký cập nhật', '更新紀錄') + '</h1><div class="card cl-page">' + listHTML(rels, r === 's' ? 'a' : r) + '</div>';
  });
  // settings: link to the log
  const open = HA.openSettings;
  HA.openSettings = function () {
    open();
    const m = document.querySelector('.modal'); if (!m) return;
    const rp = m.querySelector('[data-tour-replay]');
    const a = document.createElement('a'); a.className = 'btn sm ghost mt'; a.href = '#/changelog'; a.style.marginLeft = '6px';
    a.innerHTML = HA.icon('sparkle') + ' ' + T('Nhật ký cập nhật', '更新紀錄'); a.onclick = () => HA.ui.closeModal();
    if (rp) rp.after(a);
  };
})();
