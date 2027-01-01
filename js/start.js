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
    plR1: ['Vòng 1', 'Round 1', '第一轮', '第一輪', '第1ラウンド'],
    plR2: ['Xác nhận {lv}', 'Check {lv}', '确认 {lv}', '確認 {lv}', '{lv} 確認'],
    plR3: ['Kiểm tra cấp {lv}', 'Level {lv} check', '{lv} 等级测试', '{lv} 等級測驗', '{lv} チェック'],
    plChk: ['Xác nhận', 'Check', '确认', '確認', '確認'],
    plChkH: ['Vòng 1 cho thấy bạn ở khoảng {lv}', 'Round 1 puts you around {lv}', '第一轮显示你约在 {lv}', '第一輪顯示你約在 {lv}', '{lv} 程度'],
    plChkD: ['Làm thêm 5 câu mới chỉ ở cấp {lv} để chắc kết quả không do đoán mò. Đúng từ 3 câu trở lên thì giữ {lv}, ít hơn thì hạ xuống một cấp.', 'Answer 5 new {lv} questions so the result is not down to lucky guesses. 3 or more right keeps {lv}; fewer drops one level.', '再做 5 题 {lv} 新题，确认不是猜对的。答对 3 题以上保持 {lv}，否则降一级。', '再做 5 題 {lv} 新題，確認不是猜對的。答對 3 題以上保持 {lv}，否則降一級。', '{lv} の新問題5問'],
    plKeep: ['Vòng xác nhận: đúng {c}/5 câu cấp {lv} → giữ nguyên {lv}.', 'Check round: {c}/5 at {lv} → {lv} confirmed.', '确认轮：{lv} 答对 {c}/5 → 保持 {lv}。', '確認輪：{lv} 答對 {c}/5 → 保持 {lv}。', '確認 {c}/5'],
    plDown: ['Chỉ đúng {c} câu cấp {lv} → hạ xuống {to} cho chắc. Học vững rồi kiểm tra lại để lên cấp.', 'Only {c} right at {lv} → moved down to {to}. Retest later to move up.', '{lv} 只答对 {c} 题 → 降为 {to}。', '{lv} 只答對 {c} 題 → 降為 {to}。', '{to} に下げました'],
    plKeep2: ['Đúng {c}/6 câu cấp {lv} → giữ nguyên {lv}.', '{c}/6 at {lv} → staying at {lv}.', '{lv} 答对 {c}/6 → 保持 {lv}。', '{lv} 答對 {c}/6 → 保持 {lv}。', '{lv} 維持'],
    plUpH: ['Bạn vững cấp {lv}! Thử lên {up}?', 'Solid at {lv}! Try {up}?', '{lv} 很稳！试试 {up}？', '{lv} 很穩！試試 {up}？', '{up} に挑戦？'],
    plUpD: ['Bạn đúng {c}/6 câu. Làm 6 câu cấp {up}: đúng từ 5 câu thì được lên {up}, không đạt vẫn giữ cấp cũ.', 'You got {c}/6. Answer 6 {up} questions: 5 or more right moves you up; otherwise you keep your level.', '答对 {c}/6。再做 6 题 {up}：答对 5 题以上升级，否则保持原级。', '答對 {c}/6。再做 6 題 {up}：答對 5 題以上升級，否則保持原級。', '{up} 6問'],
    plUpGo: ['Thử cấp {up}', 'Try {up}', '挑战 {up}', '挑戰 {up}', '{up} に挑戦'],
    plUp: ['Đúng {c}/6 câu cấp {up} → lên {up}! 🎉', '{c}/6 at {up} → moved up to {up}! 🎉', '{up} 答对 {c}/6 → 升到 {up}！🎉', '{up} 答對 {c}/6 → 升到 {up}！🎉', '{up} に昇級'],
    plStay: ['Đúng {c}/6 câu cấp {up} → chưa đủ để lên, giữ {lv}.', '{c}/6 at {up} → not enough yet, staying at {lv}.', '{up} 答对 {c}/6 → 还不够，保持 {lv}。', '{up} 答對 {c}/6 → 還不夠，保持 {lv}。', '{lv} 維持'],
    plHas: ['Trình độ hiện tại của bạn: <b>{lv}</b>. Kiểm tra lại chỉ gồm 6 câu cấp {lv}: sai nhiều sẽ hạ cấp, đúng gần hết được thử lên cấp trên.', 'Your current level: <b>{lv}</b>. The retest has 6 questions at {lv} only: many mistakes move you down, nearly all right lets you try the next level.', '你目前的程度：<b>{lv}</b>。复测只考 6 题 {lv}：错多会降级，几乎全对可挑战上一级。', '你目前的程度：<b>{lv}</b>。複測只考 6 題 {lv}：錯多會降級，幾乎全對可挑戰上一級。', '現在のレベル：<b>{lv}</b>'],
    plLvGo: ['Kiểm tra lại cấp {lv} (6 câu)', 'Retest {lv} (6 questions)', '复测 {lv}（6 题）', '複測 {lv}（6 題）', '{lv} 再テスト'],
    plFull: ['Làm lại từ đầu (20 câu)', 'Start over (20 questions)', '从头测试（20 题）', '從頭測驗（20 題）', '最初から'],
    plGuess: ['Chống đoán mò: câu hỏi lấy ngẫu nhiên từ kho 50 câu, đáp án xáo trộn, và luôn có vòng xác nhận bằng câu mới ở đúng cấp đó.', 'Guessing guard: questions are drawn at random from a bank of 50, options are shuffled, and a check round with new questions at that level always follows.', '防猜：题目从 50 题题库随机抽取、选项打乱，并以同级新题确认。', '防猜：題目從 50 題題庫隨機抽取、選項打亂，並以同級新題確認。', '推測対策'],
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
    ttsH: ['Giọng đọc cố định', 'Fixed reading voice', '固定朗读语音', '固定朗讀語音', '固定音声'],
    ttsD: ['Dán địa chỉ máy chủ đọc (Cloudflare Worker) theo hướng dẫn trong tools/tts-worker/HUONG-DAN.md. Khi đã bật, mọi chỗ đọc trên web dùng giọng Đài Loan cố định (HsiaoChen, YunJhe) thay cho giọng của máy người dùng.', 'Paste the TTS server address (Cloudflare Worker, see tools/tts-worker/HUONG-DAN.md). When on, every reading uses the fixed Taiwan voices instead of the device voice.', '贴上朗读服务器地址。启用后全站使用固定台湾语音。', '貼上朗讀伺服器網址。啟用後全站使用固定台灣語音。', 'TTSサーバーのURL'],
    ttsTest: ['Nghe thử', 'Test', '试听', '試聽', '試聴'],
    ttsSave: ['Lưu và bật', 'Save & enable', '保存并启用', '儲存並啟用', '保存'],
    ttsOff: ['Tắt (dùng giọng máy)', 'Turn off (device voice)', '关闭', '關閉', 'オフ'],
    ttsOn: ['Đang bật giọng cố định', 'Fixed voice is on', '固定语音已启用', '固定語音已啟用', 'オン'],
    ttsNone: ['Chưa bật — web đang dùng giọng có sẵn trên máy người xem', 'Off — the device voice is used', '未启用', '未啟用', 'オフ'],
    ttsBad: ['Máy chủ không trả lời đúng', 'The server did not answer correctly', '服务器回应错误', '伺服器回應錯誤', 'エラー'],
    ttsFail: ['Không tải được giọng đọc, kiểm tra mạng', 'Could not load the voice, check the connection', '无法载入语音', '無法載入語音', '音声を読み込めません'],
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
    ['A1', '我有兩______哥哥。', ['個', '本', '張', '隻'], 0, '個 là lượng từ chung cho người: 兩個哥哥.'],
    ['A1', '你______哪裡？——我去學校。', ['去', '在', '是', '有'], 0, 'Câu trả lời dùng 去 nên câu hỏi cũng là 去哪裡.'],
    ['A1', '今天星期五，明天星期______。', ['六', '四', '日', '一'], 0, 'Sau thứ sáu (星期五) là thứ bảy (星期六).'],
    ['A1', '我很喜歡喝______。', ['茶', '書', '車', '筆'], 0, '喝茶 = uống trà.'],
    ['A1', '他是我的老師，______姓王。', ['他', '我', '你', '它'], 0, '他 thay cho 老師 (người, giống đực).'],
    ['A1', '______是我的手機，不是你的。', ['這', '哪', '誰', '什麼'], 0, '這 = cái này (câu khẳng định, không phải câu hỏi).'],
    ['A2', '我______了三年中文了。', ['學', '看', '聽', '坐'], 0, '學了三年中文了 = đã học tiếng Trung ba năm rồi.'],
    ['A2', '外面下雨了，你______帶傘吧。', ['最好', '已經', '一起', '剛才'], 0, '最好 = tốt nhất là (lời khuyên).'],
    ['A2', '他一邊吃飯，一邊______電視。', ['看', '聽', '說', '寫'], 0, '看電視 = xem tivi.'],
    ['A2', '這件衣服太貴了，有沒有______一點的？', ['便宜', '貴', '大方', '高興'], 0, 'Chê đắt nên hỏi cái rẻ hơn: 便宜一點.'],
    ['A2', '你吃______飯了嗎？', ['過', '著', '得', '地'], 0, '吃過飯了嗎 = ăn cơm chưa?'],
    ['A2', '從我家______學校要走十分鐘。', ['到', '在', '往', '給'], 0, '從 A 到 B = từ A đến B.'],
    ['B1', '他跑得太快了，我追______上。', ['不', '沒', '得', '了'], 0, 'Bổ ngữ khả năng phủ định: 追不上 = đuổi không kịp.'],
    ['B1', '雖然很累，______他還是把工作做完了。', ['但是', '所以', '而且', '因此'], 0, '雖然……但是…… = tuy… nhưng…'],
    ['B1', '天氣越來越______了，要多穿衣服。', ['冷', '熱', '晴', '乾'], 0, 'Phải mặc thêm áo vì trời lạnh dần: 越來越冷.'],
    ['B1', '這部電影我已經看______三遍了。', ['過', '著', '起', '到'], 0, '看過三遍 = đã xem ba lần.'],
    ['B1', '老師讓我們______明天以前交報告。', ['在', '從', '對', '跟'], 0, '在……以前 = trước (thời điểm).'],
    ['B1', '除了中文以外，他______會說英文和日文。', ['還', '才', '就', '再'], 0, '除了……以外，還…… = ngoài… ra còn…'],
    ['B2', '這家餐廳的菜______好吃，______便宜。', ['既……又', '越……越', '一……就', '連……都'], 0, '既……又…… = vừa… vừa…'],
    ['B2', '他______說要來，結果到最後也沒來。', ['明明', '果然', '難怪', '幸虧'], 0, '明明 = rõ ràng (nhưng kết quả trái ngược).'],
    ['B2', '______你提醒我，不然我就忘了。', ['幸虧', '難怪', '既然', '儘管'], 0, '幸虧……不然…… = may mà… nếu không thì…'],
    ['B2', '「他做事總是半途而廢。」意思是：', ['做事常常沒做完就放棄', '做事非常認真仔細', '做事速度很快', '喜歡跟別人一起做事'], 0, '半途而廢 = bỏ dở giữa chừng.'],
    ['B2', '這個問題______複雜，我們得好好討論。', ['相當', '總算', '到底', '居然'], 0, '相當 = khá, tương đối (mức độ).'],
    ['B2', '______天氣怎麼樣，比賽都會照常舉行。', ['不管', '雖然', '只要', '因為'], 0, '不管……都…… = bất kể… đều…'],
    ['C1', '這件事的影響______深遠，不容忽視。', ['極為', '略微', '稍微', '偶爾'], 0, '極為深遠 = vô cùng sâu rộng.'],
    ['C1', '他在會議上______，讓大家都很佩服。', ['侃侃而談', '默默無聞', '半信半疑', '無精打采'], 0, '侃侃而談 = nói năng hùng hồn, tự tin.'],
    ['C1', '隨著科技的發展，人們的生活方式______了巨大的改變。', ['發生', '具備', '擁有', '具有'], 0, '發生改變 = xảy ra thay đổi.'],
    ['C1', '與其在這裡抱怨，______想辦法解決問題。', ['不如', '何況', '況且', '甚至'], 0, '與其……不如…… = thà… còn hơn…'],
    ['C1', '「這個計畫目前還處於起步階段。」意思是：', ['計畫才剛開始', '計畫快完成了', '計畫已經失敗', '計畫被取消了'], 0, '起步階段 = giai đoạn khởi đầu.'],
    ['C1', '他的意見______有道理，但是實行起來恐怕有困難。', ['固然', '竟然', '果然', '居然'], 0, '固然……但是…… = tuy đúng là… nhưng…'],
  ];
  const LV = ['A1', 'A2', 'B1', 'B2', 'C1'];
  HA._placeBank = PQ;
  // level reached = highest level with >= 3/4 correct, provided every lower level has >= 2/4
  function levelOf(Q, ok) {
    let lv = -1;
    for (let i = 0; i < LV.length; i++) {
      const n = Q.reduce((s, q, j) => s + (q.lv === LV[i] && ok[j] ? 1 : 0), 0);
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
      '<div class="st-foot">' + (P ? '<span class="st-lv">' + t('stYour') + ': <b>' + esc(lvName(P.lv)) + '</b> <small class="muted">(' + P.score + '/' + (P.of || 20) + ')</small></span>' : '') +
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
  const mkQ = (q) => ({ lv: q[0], q: q[1], why: q[4], key: q[1], o: shuffle(q[2].map((x, k) => ({ x, ok: k === q[3] }))) });
  const pool = (lv, not) => shuffle(PQ.filter((q) => q[0] === LV[lv] && !(not && not.has(q[1]))));
  // ask a list of questions, then call back with [answer index per question]
  function ask(Q, label, cb) {
    const D = HA.zh.disp, ans = []; let n = 0;
    const show = () => {
      RUN = show;
      const q = Q[n];
      view().innerHTML = '<div class="pl card"><div class="pl-top"><span>' + esc(label) + ' · ' + t('plQ') + ' ' + (n + 1) + '/' + Q.length + '</span><span class="chip">' + q.lv + '</span></div>' +
        '<div class="pl-bar"><i style="width:' + (n / Q.length * 100) + '%"></i></div>' +
        '<div class="pl-q zh">' + esc(D(q.q)) + '</div>' +
        '<div class="pl-opts">' + q.o.map((o, k) => '<button class="pl-o" data-k="' + k + '"><b>' + 'ABCD'[k] + '</b> <span class="zh">' + esc(D(o.x)) + '</span></button>').join('') +
        '<button class="pl-o idk" data-k="-1">🤷 ' + t('plIdk') + '</button></div></div>';
      view().querySelectorAll('.pl-o').forEach((b) => (b.onclick = () => { ans[n] = +b.dataset.k; n++; if (n < Q.length) show(); else { RUN = null; cb(Q.map((q, j) => ans[j] >= 0 && q.o[ans[j]].ok), ans); } }));
    };
    show();
  }
  const reviewHTML = (Q, ok, ans) => {
    const D = HA.zh.disp;
    return '<details class="pl-rev"><summary>' + t('plReview') + '</summary>' + Q.map((q, j) => '<div class="pl-ri ' + (ok[j] ? 'ok' : 'no') + '"><span class="chip">' + q.lv + '</span> <span class="zh">' + esc(D(q.q)) + '</span><br>' +
      (ok[j] ? '✅ ' : '❌ ' + (ans[j] >= 0 ? '<s class="zh">' + esc(D(q.o[ans[j]].x)) + '</s> → ' : '')) + '<b class="zh">' + esc(D(q.o.find((o) => o.ok).x)) + '</b><br><small class="muted">' + esc(q.why) + '</small></div>').join('') + '</details>';
  };
  // interstitial card between rounds
  function card(title, body, btn, go) {
    RUN = () => card(title, body, btn, go);
    view().innerHTML = '<div class="pl card pl-mid"><h2>' + HA.icon('target') + ' ' + title + '</h2><p>' + body + '</p><button class="btn blue big" id="plNext">' + btn + ' →</button></div>';
    $('#plNext').onclick = go;
  }
  function result(lv, parts, Q, ok, ans) {
    RUN = null;
    const prev = S.data.placement;
    S.data.placement = { lv, score: ok.filter(Boolean).length, of: Q.length, date: Date.now() }; HA.saveData();
    const per = parts.per ? '<div class="pl-per">' + parts.per.map(([l, c, of]) => '<div><span>' + l + '</span><div class="pl-pb"><i style="width:' + (c / of * 100) + '%" class="' + (c / of >= 0.75 ? 'g' : c / of >= 0.5 ? 'o' : 'r') + '"></i></div><small>' + c + '/' + of + '</small></div>').join('') + '</div>' : '';
    view().innerHTML = '<a class="back" href="#/">← ' + t('navHome') + '</a><div class="pl card pl-res"><h1>' + t('plDone') + '</h1>' +
      '<div class="pl-big"><small>' + t('stYour') + '</small><b>' + esc(lvName(lv)) + '</b>' + (prev && prev.lv !== lv && parts.showPrev ? '<span class="pl-chg ' + (lv > prev.lv ? 'up' : 'down') + '">' + esc(lvName(prev.lv)) + ' → ' + esc(lvName(lv)) + '</span>' : '') + '</div>' +
      per + (parts.note ? '<p class="pl-note">' + parts.note + '</p>' : '') +
      '<p class="pl-adv">' + t(ADV[lv + 1]) + '</p>' +
      '<div class="row wrap">' + NEXT[lv + 1].map((x, i) => '<a class="btn ' + (i ? 'ghost' : 'blue') + '" href="' + x[0] + '">' + t(x[1]) + (x[0].startsWith('#/vocab/') ? ' ' + x[0].slice(-1).toUpperCase() : '') + ' →</a>').join('') + '</div>' +
      '<p class="small muted">✅ ' + t('plSaved') + '</p>' + reviewHTML(Q, ok, ans) + '</div>';
  }
  const fmtT = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => o[k]);
  // full test: 4 random questions per level, then a 5-question check at the level reached
  function fullTest() {
    const Q = [].concat(...LV.map((l, i) => pool(i).slice(0, 4))).map(mkQ);
    ask(Q, t('plR1'), (ok, ans) => {
      const lv = levelOf(Q, ok);
      const per = LV.map((l) => [l, Q.filter((q, j) => q.lv === l && ok[j]).length, 4]);
      if (lv < 0) return result(lv, { per }, Q, ok, ans);
      card(fmtT(t('plChkH'), { lv: LV[lv] }), fmtT(t('plChkD'), { lv: LV[lv] }), t('plGo'), () => {
        const V = pool(lv, new Set(Q.map((q) => q.key))).slice(0, 5).map(mkQ);
        ask(V, fmtT(t('plR2'), { lv: LV[lv] }), (ok2, ans2) => {
          const c = ok2.filter(Boolean).length, fin = c >= 3 ? lv : lv - 1;
          result(fin, { per: per.concat([[t('plChk') + ' ' + LV[lv], c, 5]]), note: fmtT(t(c >= 3 ? 'plKeep' : 'plDown'), { c, lv: LV[lv], to: lvName(fin) }) }, Q.concat(V), ok.concat(ok2), ans.concat(ans2));
        });
      });
    });
  }
  // retest: 6 questions only at the saved level; 5+ right -> may try the level above; 3 or fewer -> one level down
  function levelTest(lv) {
    const Q = pool(lv).slice(0, 6).map(mkQ);
    ask(Q, fmtT(t('plR3'), { lv: LV[lv] }), (ok, ans) => {
      const c = ok.filter(Boolean).length;
      if (c <= 3) return result(lv - 1, { per: [[LV[lv], c, 6]], note: fmtT(t('plDown'), { c, lv: LV[lv], to: lvName(lv - 1) }), showPrev: true }, Q, ok, ans);
      if (c >= 5 && lv < LV.length - 1) {
        return card(fmtT(t('plUpH'), { lv: LV[lv], up: LV[lv + 1] }), fmtT(t('plUpD'), { c, up: LV[lv + 1] }), fmtT(t('plUpGo'), { up: LV[lv + 1] }), () => {
          const U = pool(lv + 1).slice(0, 6).map(mkQ);
          ask(U, fmtT(t('plR3'), { lv: LV[lv + 1] }), (ok2, ans2) => {
            const c2 = ok2.filter(Boolean).length, fin = c2 >= 5 ? lv + 1 : lv;
            result(fin, { per: [[LV[lv], c, 6], [LV[lv + 1], c2, 6]], note: fmtT(t(c2 >= 5 ? 'plUp' : 'plStay'), { c: c2, up: LV[lv + 1], lv: LV[lv] }), showPrev: true }, Q.concat(U), ok.concat(ok2), ans.concat(ans2));
          });
        });
      }
      result(lv, { per: [[LV[lv], c, 6]], note: fmtT(t('plKeep2'), { c, lv: LV[lv] }), showPrev: true }, Q, ok, ans);
    });
  }
  HA.route(/^\/placement$/, function () {
    if (RUN) return RUN();
    const P = S.data.placement, has = P && P.lv >= 0;
    view().innerHTML = '<a class="back" href="#/">← ' + t('navHome') + '</a><div class="pl card" id="plIntro"><h1>' + HA.icon('target') + ' ' + t('plTitle') + '</h1>' +
      (has ? '<p>' + fmtT(t('plHas'), { lv: LV[P.lv] }) + '</p><div class="pl-lv">' + LV.map((l, i) => '<span class="' + (i === P.lv ? 'on' : 'off') + '">' + l + '</span>').join('') + '</div>' +
        '<div class="row wrap"><button class="btn blue big" id="plLevel">' + fmtT(t('plLvGo'), { lv: LV[P.lv] }) + ' →</button><button class="btn ghost" id="plGo">' + t('plFull') + '</button></div>'
        : '<p class="muted">' + t('plIntro') + '</p><div class="pl-lv">' + LV.map((l) => '<span>' + l + '</span>').join('') + '</div><button class="btn blue big" id="plGo">' + t('plGo') + ' →</button>') +
      '<p class="small muted pl-why">🛡️ ' + t('plGuess') + '</p></div>';
    $('#plGo').onclick = fullTest;
    const lb = $('#plLevel'); if (lb) lb.onclick = () => levelTest(P.lv);
  });

  window.addEventListener('hashchange', () => { if (!/^#\/placement/.test(location.hash)) RUN = null; });

  // the fixed voice server chosen by the admin (settings/tts), remembered locally for the next visit
  (function loadTts(n) {
    if (!HA.api || !HA.api.getTts) { if (n < 40) setTimeout(() => loadTts(n + 1), 250); return; }
    // no admin choice saved yet → the site's own server; an empty address saved by the admin turns it off
    HA.api.getTts().then((x) => HA.zh.setTtsUrl(x && typeof x.url === 'string' ? x.url : HA.zh.DEFAULT_TTS)).catch(() => {});
  })(0);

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
    const tb = document.createElement('div'); tb.className = 'card wide'; tb.id = 'ttsAdm'; grid.insertBefore(tb, eb.nextSibling);
    const drawTts = async () => {
      const x = await HA.api.getTts().catch(() => null);
      const cur = x && typeof x.url === 'string' ? x.url : HA.zh.DEFAULT_TTS;
      tb.innerHTML = '<h3>🔊 ' + t('ttsH') + '</h3><p class="small muted">' + t('ttsD') + '</p>' +
        '<p class="small">' + (cur ? '<span class="chip good">' + t('ttsOn') + '</span> <code>' + esc(cur) + '</code>' : '<span class="muted">' + t('ttsNone') + '</span>') + '</p>' +
        '<div class="row wrap"><input class="input" id="ttsUrl" style="flex:1;min-width:260px" placeholder="https://hanry-tts.tohieu111999.workers.dev" value="' + esc(cur) + '">' +
        '<button class="btn ghost" id="ttsTest">▶ ' + t('ttsTest') + '</button><button class="btn green" id="ttsSave">' + t('ttsSave') + '</button>' + (cur ? '<button class="btn ghost" id="ttsOff">' + t('ttsOff') + '</button>' : '') + '</div>';
      const val = () => tb.querySelector('#ttsUrl').value.trim().replace(/\/+$/, '');
      const check = async (u) => { const r = await fetch(u + '/?ping=1&t=a').catch(() => null); return r && r.ok; };
      tb.querySelector('#ttsTest').onclick = async () => {
        const u = val(); if (!u) return;
        if (!(await check(u))) return HA.ui.toast(t('ttsBad'), 'bad');
        const old = HA.zh.cloud.url; HA.zh.setTtsUrl(u); HA.zh.speak('你好，歡迎來到 Hanry Academy！今天我們一起學中文吧。', { onend: () => HA.zh.setTtsUrl(old) });
      };
      tb.querySelector('#ttsSave').onclick = async () => {
        const u = val(); if (u && !(await check(u))) return HA.ui.toast(t('ttsBad'), 'bad');
        try { await HA.api.setTts({ url: u, updated: Date.now() }); HA.zh.setTtsUrl(u); HA.ui.toast('✓', 'good'); drawTts(); } catch (err) { HA.ui.toast(err.message, 'bad'); }
      };
      const off = tb.querySelector('#ttsOff'); if (off) off.onclick = async () => { await HA.api.setTts({ url: '', updated: Date.now() }); HA.zh.setTtsUrl(''); drawTts(); };
    };
    drawTts().catch((e) => (tb.innerHTML = '<p class="bad">' + esc(e.message) + '</p>'));
    drawAnn().catch((e) => (box.innerHTML = '<p class="bad">' + esc(e.message) + '</p>'));
    drawErr().catch((e) => (eb.innerHTML = '<p class="bad">' + esc(e.message) + '</p>'));
  };
})();
