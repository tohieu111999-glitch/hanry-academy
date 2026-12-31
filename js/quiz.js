/* Class quizzes: the teacher pastes questions → students practise & submit → teacher gradebook.
 * Data: classes/{cid}/quizzes (questions, no answers), quizKeys (answers + explanations), attempts.
 * Scores are always recomputed from the answer key, so a student cannot fake a score. */
(function () {
  const { esc, $, $$ } = HA.ui;
  const t = HA.t;
  const S = HA.state;
  const view = () => $('#view');
  const L = 'ABCDEFGH';

  Object.assign(HA.t.raw, {
    quizzes: ['Bài kiểm tra', 'Quizzes', '测验', '測驗', 'テスト'],
    newQuiz: ['Tạo bài kiểm tra', 'New quiz', '新建测验', '新增測驗', 'テスト作成'],
    noQuiz: ['Chưa có bài kiểm tra.', 'No quizzes yet.', '还没有测验。', '還沒有測驗。', 'テストはまだありません。'],
    quizTitle: ['Tên bài', 'Quiz title', '测验名称', '測驗名稱', 'タイトル'],
    quizOpen: ['Mở cho học viên làm bài', 'Open for students', '开放作答', '開放作答', '受験を開放'],
    quizReveal: ['Công bố đáp án & giải thích (để tắt cho tới khi cả lớp làm xong)', 'Show answers & explanations after submitting', '交卷后显示答案与解析', '交卷後顯示答案與解析', '提出後に解答と解説を表示'],
    quizPaste: ['Dán đề vào đây', 'Paste the questions here', '在此贴上题目', '在此貼上題目', 'ここに問題を貼り付け'],
    quizPasteHelp: ['Mỗi phần bắt đầu bằng dòng "第一部分 …", "第一大題 …", "一、…", "壹、…" hoặc "# Tên phần", sau đó là đoạn văn. Mỗi câu bắt đầu bằng "第一題 …", "1. …", "(1) …" hoặc "Q1 …", các lựa chọn "A …" / "A. …". Có thể thêm dòng "答案：B" và "解析：…" dưới mỗi câu, hoặc một dòng đáp án chung "答案：1A 2D 3C …". Ảnh: dòng "img: https://…". Sau khi phân tích, bấm vào lựa chọn đúng ở phần xem trước.', 'Each part starts with "一、…" or "# Part name", then its passage. Each question starts with "Q1 …" or "1. …", options "A …" / "A. …". Optionally add "Answer: B" and "Explanation: …" under a question, or one key line "Answer: 1A 2D 3C …". Images: a line "img: https://…". After parsing, tap the correct option in the preview.', '每个部分以“一、…”或“# 名称”开头，接着是短文。题目以“Q1 …”或“1. …”开头，选项为“A …”/“A. …”。可在题目下加“答案：B”“解析：…”，或一行总答案“答案：1A 2D 3C …”。图片：“img: https://…”。解析后在预览中点选正确答案。', '每個部分以「一、…」或「# 名稱」開頭，接著是短文。題目以「Q1 …」或「1. …」開頭，選項為「A …」／「A. …」。可在題目下加「答案：B」「解析：…」，或一行總答案「答案：1A 2D 3C …」。圖片：「img: https://…」。解析後在預覽中點選正確答案。', '各パートは「一、…」または「# 名前」で始め、本文を続けます。問題は「Q1 …」か「1. …」、選択肢は「A …」/「A. …」。問題の下に「答案：B」「解析：…」、または「答案：1A 2D 3C …」の一行も可。画像は「img: https://…」。解析後、プレビューで正解をタップ。'],
    quizImport: ['Tải đề PDF / Word', 'Import PDF / Word', '上传 PDF / Word', '上傳 PDF / Word', 'PDF / Word を読み込む'],
    quizFound: ['Đã nhận {n} câu hỏi — xem trước ở dưới, bấm vào đáp án đúng nếu đề chưa có đáp án.', 'Found {n} questions — preview below; tap the correct option where the key is missing.', '已识别 {n} 题——请在下方预览，缺答案的题点选正确选项。', '已識別 {n} 題——請在下方預覽，缺答案的題點選正確選項。', '{n} 問を認識しました。下のプレビューで正解をタップしてください。'],
    quizNone: ['Không nhận ra câu hỏi nào. Mỗi câu cần bắt đầu bằng số (1. / 1、/ (1) / Câu 1) và có ít nhất 2 lựa chọn A, B… Nếu copy từ Word mà số câu và chữ A B C D bị mất (do Word tự đánh số), hãy bấm "Tải đề PDF / Word" để tải thẳng file lên.', 'No questions recognised. Each question must start with a number (1. / 1、/ (1)) and have at least options A and B. If Word auto-numbering was lost when copying, use "Import PDF / Word" instead.', '未识别到题目。题目需以数字开头（1. / 1、/ (1)），且至少有 A、B 两个选项。若从 Word 复制时自动编号丢失，请直接上传文件。', '未識別到題目。題目需以數字開頭（1. / 1、/ (1)），且至少有 A、B 兩個選項。若從 Word 複製時自動編號遺失，請直接上傳檔案。', '問題を認識できません。番号（1.）と選択肢 A・B が必要です。Word の自動番号が消えた場合はファイルを直接読み込んでください。'],
    quizEmpty: ['Hãy dán đề vào ô trên hoặc bấm "Tải đề PDF / Word".', 'Paste the questions above or use "Import PDF / Word".', '请在上方粘贴题目，或上传 PDF / Word。', '請在上方貼上題目，或上傳 PDF / Word。', '上に問題を貼り付けるか、ファイルを読み込んでください。'],
    quizNoText: ['File không có chữ đọc được (có thể là ảnh scan). Hãy dùng file Word hoặc PDF có chữ.', 'No readable text (maybe a scanned image).', '文件中没有可读文字（可能是扫描图片）。', '檔案中沒有可讀文字（可能是掃描圖片）。', '読み取れる文字がありません（スキャン画像の可能性）。'],
    quizParse: ['Phân tích đề', 'Parse', '解析题目', '解析題目', '解析'],
    quizPreview: ['Xem trước — bấm vào đáp án đúng', 'Preview — tap the correct answer', '预览——点选正确答案', '預覽——點選正確答案', 'プレビュー — 正解をタップ'],
    quizNoAns: ['câu chưa chọn đáp án', 'questions without an answer', '题未设定答案', '題未設定答案', '問に正解が未設定'],
    quizExp: ['Giải thích (tuỳ chọn)', 'Explanation (optional)', '解析（选填）', '解析（選填）', '解説（任意）'],
    questionsN: ['câu', 'questions', '题', '題', '問'],
    takeQuiz: ['Làm bài', 'Take quiz', '作答', '作答', '受験'],
    gradebook: ['Bảng điểm', 'Gradebook', '成绩统计', '成績統計', '成績'],
    edit: ['Sửa', 'Edit', '编辑', '編輯', '編集'],
    studentName: ['Họ tên / số thứ tự', 'Name / seat number', '学生姓名／座号', '學生姓名／座號', '氏名／出席番号'],
    progress: ['Tiến độ', 'Progress', '作答进度', '作答進度', '進捗'],
    jumpTo: ['Đi nhanh', 'Jump to', '快速跳转', '快速跳轉', 'ジャンプ'],
    submitQuiz: ['Nộp bài & xem điểm', 'Submit & see score', '送出答案并查看成绩', '送出答案並查看成績', '提出して採点'],
    unanswered: ['Còn {n} câu chưa làm. Vẫn nộp?', '{n} questions unanswered. Submit anyway?', '还有 {n} 题未作答，确定交卷？', '還有 {n} 題未作答，確定交卷？', '未回答が {n} 問あります。提出しますか？'],
    yourScore: ['Điểm của bạn', 'Your score', '你的成绩', '你的成績', 'あなたの点数'],
    retry: ['Làm lại (luyện tập)', 'Try again (practice)', '再做一次（练习）', '再做一次（練習）', 'もう一度（練習）'],
    submitted: ['Đã nộp bài. Giáo viên sẽ xem điểm.', 'Submitted. Your teacher will see the score.', '已交卷，老师会看到成绩。', '已交卷，老師會看到成績。', '提出しました。先生が点数を確認します。'],
    previewMode: ['Chế độ xem thử của giáo viên — bài làm không được lưu.', 'Teacher preview — answers are not saved.', '教师预览模式——不会保存作答。', '教師預覽模式——不會儲存作答。', '教師プレビュー — 保存されません。'],
    quizClosed: ['Bài kiểm tra đang đóng.', 'This quiz is closed.', '此测验已关闭。', '此測驗已關閉。', 'このテストは締め切られています。'],
    closed: ['Đã đóng', 'Closed', '已关闭', '已關閉', '締切'],
    firstScore: ['Lần đầu', 'First try', '首次', '首次', '初回'],
    bestScore: ['Cao nhất', 'Best', '最高', '最高', '最高'],
    tries: ['Số lần', 'Tries', '次数', '次數', '回数'],
    submittedN: ['Đã nộp', 'Submitted', '已交卷', '已交卷', '提出済み'],
    notSubmitted: ['Chưa nộp', 'Not submitted', '未交卷', '未交卷', '未提出'],
    average: ['Trung bình', 'Average', '平均', '平均', '平均'],
    mostMissed: ['Câu sai nhiều nhất', 'Most-missed questions', '错误率最高的题目', '錯誤率最高的題目', '誤答の多い問題'],
    perQuestion: ['Thống kê từng câu', 'Per-question stats', '各题统计', '各題統計', '問題別統計'],
    correctRate: ['Tỉ lệ đúng', 'Correct', '正确率', '正確率', '正答率'],
    exportCsv: ['Tải CSV', 'Download CSV', '下载 CSV', '下載 CSV', 'CSV ダウンロード'],
    allowRedo: ['Xoá bài làm (cho làm lại từ đầu)', 'Delete (let them start over)', '删除（重新作答）', '刪除（重新作答）', '削除（やり直し）'],
    yourAnswer: ['Bạn chọn', 'Your answer', '你的答案', '你的答案', 'あなたの解答'],
    answerIs: ['Đáp án', 'Answer', '答案', '答案', '正解'],
    showPinyinQ: ['Hiện phiên âm', 'Show pronunciation', '显示拼音', '顯示拼音', '読みを表示'],
    quizShared: ['Học viên đã thấy', 'Visible to students', '学生可见', '學生可見', '生徒に公開中'],
    quizNotShared: ['Chỉ giáo viên & admin thấy — chờ admin bật cho lớp', 'Only teacher & admin can see — waiting for admin to enable', '仅老师与管理员可见——待管理员开启', '僅老師與管理員可見——待管理員開啟', '教師と管理者のみ — 管理者の有効化待ち'],
    adminClassQuiz: ['Lớp học & bài kiểm tra', 'Classes & quizzes', '班级与测验', '班級與測驗', 'クラスとテスト'],
    adminClassQuizD: ['Bài kiểm tra chỉ hiện cho học viên của lớp sau khi bật ở đây. Giáo viên chủ lớp và admin luôn thấy.', 'Quizzes appear to a class\'s students only after you enable them here. The class teacher and admins always see them.', '在此开启后，该班学生才看得到测验；班级老师与管理员一直可见。', '在此開啟後，該班學生才看得到測驗；班級老師與管理員一直可見。', 'ここで有効にすると生徒にテストが表示されます。担任と管理者は常に表示。'],
    quizEnable: ['Bật cho học viên', 'Enable for students', '对学生开启', '對學生開啟', '生徒に公開'],
    quizDisable: ['Đang bật — tắt', 'On — turn off', '已开启——关闭', '已開啟——關閉', '公開中 — 停止'],
    nameRule: ['Nhập tên tiếng Trung (VD: 王小明) hoặc mã số sinh viên bắt đầu bằng {p} (VD: {p}123).', 'Enter your Chinese name (e.g. 王小明) or your student number starting with {p} (e.g. {p}123).', '请输入中文姓名（例：王小明）或以 {p} 开头的学号（例：{p}123）。', '請輸入中文姓名（例：王小明）或以 {p} 開頭的學號（例：{p}123）。', '中国語の氏名（例：王小明）または {p} で始まる学籍番号（例：{p}123）を入力。'],
    monitorNote: ['Giáo viên thấy tiến độ làm bài của bạn, số lần bạn rời khỏi trang, và các lần sao chép/chụp màn hình bị phát hiện.', 'Your teacher can see your progress, each time you leave this page, and detected copy/screenshot attempts.', '老师可以看到你的作答进度、离开页面的次数，以及被侦测到的复制／截图。', '老師可以看到你的作答進度、離開頁面的次數，以及被偵測到的複製／截圖。', '先生は進捗、ページを離れた回数、検出されたコピー／スクショを確認できます。'],
    startQuiz: ['Bắt đầu làm bài', 'Start', '开始作答', '開始作答', '開始'],
    idPrefix: ['Mã số sinh viên phải bắt đầu bằng (để trống = không bắt buộc)', 'Student number must start with (empty = any name)', '学号开头（留空＝不限）', '學號開頭（留空＝不限）', '学籍番号の先頭（空欄＝制限なし）'],
    liveTitle: ['Theo dõi trực tiếp', 'Live monitor', '实时监控', '即時監控', 'リアルタイム監視'],
    stDoing: ['Đang làm', 'Working', '作答中', '作答中', '回答中'],
    stAway: ['Đang rời trang', 'Left the page', '已离开页面', '已離開頁面', 'ページ離脱中'],
    stIdle: ['Không hoạt động', 'Inactive', '无活动', '無活動', '非アクティブ'],
    stDone: ['Đã nộp', 'Submitted', '已交卷', '已交卷', '提出済み'],
    leavesN: ['Rời trang', 'Left page', '离开次数', '離開次數', '離脱'],
    awayTime: ['Thời gian rời', 'Time away', '离开时长', '離開時長', '離脱時間'],
    shotsN: ['Chụp MH', 'Screenshot', '截图', '截圖', 'スクショ'],
    copiesN: ['Sao chép', 'Copy', '复制', '複製', 'コピー'],
    evStart: ['Bắt đầu', 'Started', '开始', '開始', '開始'], evResume: ['Mở lại bài', 'Reopened', '重新进入', '重新進入', '再開'],
    evLeave: ['Rời trang', 'Left page', '离开页面', '離開頁面', '離脱'], evBack: ['Quay lại', 'Came back', '回到页面', '回到頁面', '復帰'],
    evShot: ['Phím chụp màn hình', 'Screenshot key', '截图键', '截圖鍵', 'スクショキー'], evCopy: ['Sao chép / chuột phải', 'Copy / right-click', '复制／右键', '複製／右鍵', 'コピー／右クリック'],
    evExit: ['Thoát / đóng trang', 'Exited / closed', '退出／关闭', '退出／關閉', '終了／閉じた'], evSubmit: ['Nộp bài', 'Submitted', '交卷', '交卷', '提出'],
    noLive: ['Chưa có học viên nào bắt đầu.', 'No one has started yet.', '还没有学生开始。', '還沒有學生開始。', 'まだ誰も開始していません。'],
    mobileShotNote: ['Lưu ý: trên điện thoại, trình duyệt không cho web biết khi chụp màn hình — chỉ phát hiện được trên máy tính (phím PrintScreen / tổ hợp chụp).', 'Note: phones do not tell web pages about screenshots — only computer screenshot keys can be detected.', '注意：手机浏览器无法侦测截图，只能侦测电脑的截图键。', '注意：手機瀏覽器無法偵測截圖，只能偵測電腦的截圖鍵。', '注意：スマホのスクショは検出できません（PCのキーのみ）。'],
    openAt: ['Mở lúc', 'Opens at', '开放时间', '開放時間', '公開開始'],
    closeAt: ['Đóng lúc', 'Closes at', '截止时间', '截止時間', '締切'],
    timeLimit: ['Thời gian làm bài (phút, 0 = không giới hạn)', 'Time limit (minutes, 0 = none)', '作答时间（分钟，0＝不限）', '作答時間（分鐘，0＝不限）', '制限時間（分、0＝なし）'],
    timeHelp: ['Bỏ trống "Mở lúc/Đóng lúc" = mở ngay khi bật và không hạn chót. Hết thời gian làm bài, hệ thống tự nộp.', 'Leave the times empty to open immediately with no deadline. When the time limit runs out the quiz is submitted automatically.', '时间留空＝立即开放、无截止。作答时间到会自动交卷。', '時間留空＝立即開放、無截止。作答時間到會自動交卷。', '空欄＝すぐ公開・締切なし。制限時間になると自動提出。'],
    notYet: ['Chưa đến giờ làm bài. Mở lúc {t}', 'Not open yet. Opens {t}', '尚未开放，开放时间 {t}', '尚未開放，開放時間 {t}', '未公開。開始 {t}'],
    ended: ['Đã hết hạn làm bài ({t})', 'The deadline has passed ({t})', '已截止（{t}）', '已截止（{t}）', '締切済み（{t}）'],
    until: ['Hạn chót', 'Due', '截止', '截止', '締切'],
    timeLeft: ['Còn lại', 'Time left', '剩余时间', '剩餘時間', '残り'],
    timeUp: ['Hết giờ — bài đã được nộp tự động.', 'Time is up — submitted automatically.', '时间到，已自动交卷。', '時間到，已自動交卷。', '時間切れ — 自動提出しました。'],
    bankTitle: ['Ngân hàng đề', 'Question bank', '题库', '題庫', '問題バンク'],
    bankHelp: ['Đề soạn sẵn ở đây chỉ admin thấy. Bấm "Mở khoá cho lớp" để giao đề vào lớp của giáo viên (đề vào lớp ở trạng thái đóng; giáo viên tự đặt thời gian mở/đóng).', 'Quizzes here are admin-only. "Unlock for classes" copies one into a teacher\'s class (closed; the teacher sets when it opens and closes).', '此处题目仅管理员可见。按「开放给班级」把测验放入老师的班级（预设关闭，由老师设定开放与截止时间）。', '此處題目僅管理員可見。按「開放給班級」把測驗放入老師的班級（預設關閉，由老師設定開放與截止時間）。', 'ここは管理者のみ。「クラスに公開」で教師のクラスにコピー（非公開状態、時間は教師が設定）。'],
    bankImport: ['Nhập file đề (.json)', 'Import quiz file (.json)', '导入题目文件（.json）', '匯入題目檔（.json）', 'ファイル取込（.json）'],
    bankAssign: ['Mở khoá cho lớp', 'Unlock for classes', '开放给班级', '開放給班級', 'クラスに公開'],
    bankAssignHelp: ['Chọn lớp. Đề sẽ xuất hiện trong lớp (ở trạng thái đóng), giáo viên đặt thời gian rồi mở cho học viên.', 'Pick classes. The quiz appears in each class (closed); the teacher sets the times and opens it.', '选择班级。测验会出现在班级中（关闭状态），老师设定时间后开放。', '選擇班級。測驗會出現在班級中（關閉狀態），老師設定時間後開放。', 'クラスを選択。テストは非公開で追加され、教師が時間を設定して公開します。'],
    grading: ['Đang chấm điểm… (điểm hiện khi giáo viên mở bảng điểm)', 'Grading… (appears when your teacher opens the gradebook)', '批改中……（老师打开成绩页面后显示）', '批改中……（老師打開成績頁面後顯示）', '採点中…（先生が成績画面を開くと表示）'],
    nRight: ['câu đúng', 'correct', '题答对', '題答對', '問正解'],
    nWrong: ['câu sai', 'wrong', '题答错', '題答錯', '問不正解'],
    nBlank: ['bỏ trống', 'blank', '题未答', '題未答', '問未回答'],
    answersLater: ['Đáp án và câu nào đúng/sai sẽ được công bố khi cả lớp làm xong.', 'Answers and which questions were right/wrong will be published when the whole class has finished.', '全班完成后，老师会公布答案与对错。', '全班完成後，老師會公布答案與對錯。', '全員の提出後に解答と正誤が公開されます。'],
    revealOn: ['Đã công bố đáp án', 'Answers published', '已公布答案', '已公布答案', '解答公開中'],
    revealOff: ['Đáp án đang ẩn', 'Answers hidden', '答案未公布', '答案未公布', '解答非公開'],
    revealHelp: ['Học sinh nộp bài chỉ thấy số câu đúng/sai (bảng điểm này tự chấm, hãy để trang này mở trong giờ làm bài). Khi cả lớp làm xong, bấm công bố để học sinh xem đáp án, câu sai và giải thích.', 'Students only see how many they got right/wrong (this page grades them — keep it open during the test). When everyone is done, publish to show answers and explanations.', '学生交卷后只看到答对／答错题数（本页面会自动批改，考试时请保持开启）。全班完成后按「公布答案」，学生才看得到答案与解析。', '學生交卷後只看到答對／答錯題數（本頁面會自動批改，考試時請保持開啟）。全班完成後按「公布答案」，學生才看得到答案與解析。', '生徒は正解数のみ表示（この画面が採点します。試験中は開いたままに）。全員終了後に公開すると解答と解説が見られます。'],
    publishAnswers: ['Công bố đáp án', 'Publish answers', '公布答案', '公布答案', '解答を公開'],
    hideAnswers: ['Ẩn đáp án', 'Hide answers', '隐藏答案', '隱藏答案', '解答を隠す'],
    publishConfirm: ['Công bố đáp án cho học sinh đã nộp bài? Học sinh sẽ xem được câu nào đúng/sai và đáp án.', 'Publish answers to students who submitted?', '确定公布答案？已交卷的学生将看到对错与答案。', '確定公布答案？已交卷的學生將看到對錯與答案。', '提出済みの生徒に解答を公開しますか？'],
    assigned: ['Đã giao', 'Assigned', '已开放', '已開放', '配布済み'],
    noAttempts: ['Chưa có ai nộp bài.', 'No submissions yet.', '还没有人交卷。', '還沒有人交卷。', 'まだ提出はありません。']
  });

  /* ---------- Parsing pasted text ---------- */
  const SEC_RE = /^(?:#+\s*(.+)|([一二三四五六七八九十]+[、．.]\s*\S.*)|((?:Phần|Part)\s*\d+.*))$/i;
  const Q_RE = /^(?:(?:Q|Câu|Question)\s*(\d{1,3})\s*[.、:：)）]?\s*|(\d{1,3})\s*[.、:：)）]\s*|第\s*(\d{1,3})\s*題\s*[.、:：]?\s*)(.*)$/i;
  const OPT_ONLY = /^\(?([A-H])\)?$/;
  const OPT_LINE = /^(?:\(([A-H])\)|([A-H])\s*[.．、:：)）]|([A-H])\s)\s*(.+)$/;
  const ANS_RE = /^(?:答案|正確答案|正确答案|Đáp án|Answers?|Ans|Key)\s*[:：]?\s*(.+)$/i;
  const EXP_RE = /^(?:解析|解釋|解释|說明|Giải thích|Explanation|Exp)\s*[:：]\s*(.+)$/i;
  const IMG_RE = /^(?:img|image|ảnh|hình|圖片|图片|圖)\s*[:：]\s*(https?:\/\/\S+|[\w./-]+\.(?:png|jpe?g|gif|webp|svg))$/i;
  const SKIP_RE = /^原題號/;

  /* Clean up text that comes from Word/PDF or a phone paste: full-width brackets, "(1)" numbering,
     a number alone on its line, and several options on one line ("A. 會 B. 要 C. 想 D. 能"). */
  function normalize(text) {
    const raw = String(text || '').replace(/\r/g, '').replace(/[\u00a0\u3000\t]/g, ' ').replace(/（/g, '(').replace(/）/g, ')').replace(/[Ａ-Ｈ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).split('\n').map((l) => l.trim()).filter(Boolean);
    const out = [];
    const CN = '零一二三四五六七八九';
    const cnNum = (x) => { if (/^\d+$/.test(x)) return +x; x = x.replace(/兩/g, '二').replace(/〇/g, '零'); if (x === '十') return 10; const m = x.match(/^([一二三四五六七八九])?十([一二三四五六七八九])?$/); if (m) return (m[1] ? CN.indexOf(m[1]) : 1) * 10 + (m[2] ? CN.indexOf(m[2]) : 0); const h = x.match(/^([一二三四五六七八九])百(?:零)?(.*)$/); if (h) return CN.indexOf(h[1]) * 100 + (h[2] ? cnNum(h[2]) || 0 : 0); return x.length === 1 ? CN.indexOf(x) : NaN; };
    const N = '([0-9]{1,3}|[一二三四五六七八九十百零〇兩]{1,5})';
    const SEC_CN = new RegExp('^(第\\s*' + N + '\\s*(?:大題|部分|部份|節|單元|单元|回|章|課|课|篇|题组|題組)\\s*[：:、.．]?.*|[壹貳參叁肆伍陸柒捌玖拾]+\\s*[、.．:：].*|[甲乙丙丁戊己庚辛]\\s*[、.．:：].*|【.+】.*|〔.+〕.*|(?:PART|Part|Phần|PHẦN|Section)\\s*[0-9IVX]+.*)$');
    const Q_CN = new RegExp('^(?:第\\s*' + N + '\\s*[題题](?:目)?|[題题]\\s*' + N + '|[題题]目\\s*' + N + ')\\s*[：:、.．)）]?\\s*(.*)$');
    for (let i = 0; i < raw.length; i++) {
      let l = raw[i];
      if (SEC_CN.test(l)) { out.push('# ' + l); continue; }
      let qm = l.match(Q_CN);
      if (qm) {
        const n = cnNum(qm[1] || qm[2] || qm[3]); let rest = qm[4] || '';
        if (!rest && raw[i + 1]) rest = raw[++i];
        l = (isNaN(n) ? '' : n + '. ') + rest;
      }
      l = l.replace(/^\((\d{1,3})\)\s*/, '$1. ').replace(/^(\d{1,3})\s*[)）]\s*/, '$1. ');
      if (/^(?:Q|Câu|Question)?\s*\d{1,3}\s*[.、:：]?$/i.test(l) && raw[i + 1]) { l = l.replace(/[.、:：]?$/, '. ') + raw[++i]; }
      // split inline options: need A then B (then C, D…) markers in order
      const re = /(^|\s|[^A-Za-z])(\(([A-H])\)|([A-H])[.．、:：)])\s*/g; let m; const marks = [];
      while ((m = re.exec(l))) { const letter = m[3] || m[4]; const want = 'ABCDEFGH'[marks.length]; if (letter === want) marks.push(m.index + m[1].length); }
      if (marks.length >= 2) {
        const head = l.slice(0, marks[0]).trim(); if (head) out.push(head);
        marks.forEach((p, k) => out.push(l.slice(p, marks[k + 1] != null ? marks[k + 1] : l.length).trim()));
      } else out.push(l);
    }
    return out.join('\n');
  }

  function parse(text) {
    text = normalize(text);
    const secs = []; let sec = null, q = null, pendLetter = null; const globalKey = {};
    const newSec = (title) => { sec = { title: title || '', passage: [], img: '', qs: [] }; secs.push(sec); q = null; pendLetter = null; };
    const lines = String(text || '').replace(/\r/g, '').split('\n').map((l) => l.trim()).filter(Boolean);
    for (const line of lines) {
      if (SKIP_RE.test(line)) continue;
      let m;
      if (pendLetter && q) { q.opts.push(line); pendLetter = null; continue; }
      if ((m = line.match(SEC_RE))) { newSec((m[1] || m[2] || m[3]).trim()); continue; }
      if ((m = line.match(IMG_RE))) { if (!sec) newSec(''); sec.img = m[1]; continue; }
      if ((m = line.match(ANS_RE))) {
        const pairs = [...m[1].matchAll(/(\d{1,3})\s*[:：.\-)]?\s*([A-Ha-h])/g)];
        if (pairs.length > 1 || (pairs.length === 1 && !q)) pairs.forEach((p) => { globalKey[+p[1]] = L.indexOf(p[2].toUpperCase()); });
        else if (q) { const l = m[1].trim().match(/^\(?([A-Ha-h])\b/); if (l) q.ans = L.indexOf(l[1].toUpperCase()); }
        continue;
      }
      if ((m = line.match(EXP_RE))) { if (q) q.exp = (q.exp ? q.exp + '\n' : '') + m[1]; continue; }
      if ((m = line.match(Q_RE)) && (m[4] || '').trim()) {
        if (!sec) newSec('');
        q = { no: +(m[1] || m[2] || m[3]), q: m[4].trim(), opts: [], ans: -1, exp: '' }; sec.qs.push(q); continue;
      }
      if (q && q.opts.length < 8) {
        if ((m = line.match(OPT_ONLY)) && L.indexOf(m[1]) === q.opts.length) { pendLetter = m[1]; continue; }
        if ((m = line.match(OPT_LINE)) && L.indexOf(m[1] || m[2] || m[3]) === q.opts.length) { q.opts.push(m[4].trim()); continue; }
        if (!q.opts.length) { q.q += '\n' + line; continue; }
      }
      // Text after a question's options (or before any question) is passage text for a new block
      if (!sec || (q && q.opts.length)) newSec(sec && q ? '' : '');
      sec.passage.push(line);
    }
    const out = secs.filter((s) => s.qs.length).map((s) => ({ title: s.title, passage: s.passage.join('\n'), img: s.img, qs: s.qs.filter((x) => x.opts.length >= 2) }));
    out.forEach((s) => s.qs.forEach((x) => { if (x.ans < 0 && globalKey[x.no] != null) x.ans = globalKey[x.no]; }));
    return out.filter((s) => s.qs.length);
  }

  function toText(quiz, key) {
    let i = 0; const out = [];
    (quiz.sections || []).forEach((s) => {
      out.push('# ' + (s.title || '-'));
      if (s.img) out.push('img: ' + s.img);
      if (s.passage) out.push(s.passage);
      s.qs.forEach((x) => {
        out.push('Q' + x.no + ' ' + x.q);
        x.opts.forEach((o, k) => out.push(L[k] + '. ' + o));
        const a = key && key.ans ? key.ans[i] : -1; const e = key && key.exp ? key.exp[i] : '';
        if (a >= 0) out.push('答案：' + L[a]);
        if (e) out.push('解析：' + e.replace(/\n/g, ' '));
        i++;
      });
      out.push('');
    });
    return out.join('\n');
  }

  const flat = (sections) => { const a = []; sections.forEach((s, si) => s.qs.forEach((q) => a.push(Object.assign({ si }, q)))); return a; };
  const scoreOf = (answers, ans) => ans.reduce((n, a, i) => n + (a >= 0 && answers[i] === a ? 1 : 0), 0);
  const isTrad = (txt) => { try { return HA.zh.toSimp(txt) !== txt; } catch (e) { return false; } };
  // quiz.help = pronunciation + word lookup allowed (teacher, or a student reviewing a submitted attempt)
  const R = (txt, quiz, tip) => HA.zh.render(txt, { script: quiz.script || 's', ruby: quiz.help !== false && !!S.quizPy, phon: (S.settings && S.settings.phon) || 'pinyin', tip: quiz.help !== false && tip !== false }).replace(/\n/g, '<br>');
  const fmt = (ms) => (ms ? new Date(ms).toLocaleString() : '');
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const dur = (ms) => { const sec = Math.round(ms / 1000); return sec < 60 ? sec + 's' : Math.floor(sec / 60) + 'm' + String(sec % 60).padStart(2, '0') + 's'; };
  const EV = { start: 'evStart', resume: 'evResume', leave: 'evLeave', back: 'evBack', shot: 'evShot', copy: 'evCopy', exit: 'evExit', submit: 'evSubmit' };
  const errBox = (e) => '<div class="empty card">⚠️ ' + esc(e.message || e) + '</div>';
  async function loadClass(cid) {
    let c = (await HA.api.myClasses()).find((x) => x.id === cid);
    if (!c && HA.isAdmin(S.user)) c = await HA.api.getClass(cid);
    if (!c) throw new Error(t('classNotFound'));
    c.manage = c.ownerUid === S.user.uid || HA.isAdmin(S.user);
    return c;
  }

  /* ---------- Quiz list inside a class page ---------- */
  HA.quiz = {
    parse, toText, scoreOf,
    async box(el, c, owner) {
      if (!owner && !c.quizOn) { el.innerHTML = ''; return; }
      el.innerHTML = '<h2 class="sec-title">📝 ' + t('quizzes') + '</h2><div class="loading">' + t('loading') + '</div>';
      try {
        const list = (await HA.api.listQuizzes(c.id)).filter((q) => owner || q.open);
        el.innerHTML = '<div class="row between wrap"><h2 class="sec-title">📝 ' + t('quizzes') + '</h2>' + (owner ? '<span class="badge' + (c.quizOn ? ' good">👥 ' + t('quizShared') : '">🔒 ' + t('quizNotShared')) + '</span>' : '') + (owner ? '<a class="btn purple sm" href="#/class/' + esc(c.id) + '/quiz-edit/new">+ ' + t('newQuiz') + '</a>' : '') + '</div>' +
          (list.length ? '<div class="quiz-list">' + list.map((q) => '<div class="quiz-card card"><div><b>' + esc(q.title) + '</b> ' + (q.open ? '' : '<span class="badge">🔒 ' + t('closed') + '</span>') +
            '<small class="muted"> · ' + q.n + ' ' + t('questionsN') + (q.timeLimit ? ' · ⏱️ ' + q.timeLimit + ' min' : '') + '</small>' +
            (q.openAt || q.closeAt ? '<br><small class="muted">🕐 ' + (q.openAt ? fmt(q.openAt) : '…') + ' → ' + (q.closeAt ? fmt(q.closeAt) : '…') + '</small>' : '') + '</div><div class="row wrap">' +
            '<a class="btn green sm" href="#/class/' + esc(c.id) + '/quiz/' + esc(q.id) + '">✏️ ' + t('takeQuiz') + '</a>' +
            (owner ? '<a class="btn blue sm" href="#/class/' + esc(c.id) + '/quiz/' + esc(q.id) + '/results">📊 ' + t('gradebook') + '</a><a class="btn white sm" href="#/class/' + esc(c.id) + '/quiz-edit/' + esc(q.id) + '">' + t('edit') + '</a>' +
              (HA.teach ? '<button class="btn white sm" data-tq="present|' + esc(c.id) + '|' + esc(q.id) + '">📺 ' + t('tcPresent') + '</button><button class="btn white sm" data-tq="print|' + esc(c.id) + '|' + esc(q.id) + '">🖨️ ' + t('tcPrint') + '</button><button class="btn white sm" data-tq="copy|' + esc(c.id) + '|' + esc(q.id) + '">📋 ' + t('tcCopyTo') + '</button>' : '') : '') +
            '</div></div>').join('') + '</div>' : '<div class="empty card">' + t('noQuiz') + '</div>');
      } catch (e) { el.innerHTML = errBox(e); }
    }
  };

  /* ---------- Editor (shared by the class teacher and the admin question bank) ---------- */
  const toLocal = (ms) => { if (!ms) return ''; const d = new Date(ms); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };
  const fromLocal = (v) => (v ? new Date(v).getTime() || 0 : 0);
  function editor(o) {
    const quiz = o.quiz, key = o.key;
    let sections = quiz ? parse(toText(quiz, key)) : [];
    const cls = !o.bank;
    view().innerHTML = '<a class="back" href="' + o.back + '">← ' + esc(o.backLabel) + '</a><div class="page-head"><h1>' + (o.bank ? '📚 ' : '📝 ') + (quiz ? t('edit') : t('newQuiz')) + '</h1></div>' +
      '<div class="card"><label class="lbl">' + t('quizTitle') + '</label><input class="input" id="qzTitle" maxlength="200" value="' + esc(quiz ? quiz.title : '') + '">' +
      (cls ? '<label class="chk"><input type="checkbox" id="qzOpen"' + (quiz && quiz.open ? ' checked' : '') + '> ' + t('quizOpen') + '</label>' +
        '<div class="grid2 qz-times"><div><label class="lbl">🕐 ' + t('openAt') + '</label><input class="input" type="datetime-local" id="qzOpenAt" value="' + toLocal(quiz && quiz.openAt) + '"></div>' +
        '<div><label class="lbl">🕔 ' + t('closeAt') + '</label><input class="input" type="datetime-local" id="qzCloseAt" value="' + toLocal(quiz && quiz.closeAt) + '"></div>' +
        '<div><label class="lbl">⏱️ ' + t('timeLimit') + '</label><input class="input" type="number" min="0" max="600" id="qzLimit" value="' + ((quiz && quiz.timeLimit) || 0) + '"></div></div>' +
        '<p class="small muted">' + t('timeHelp') + '</p>' : '') +
      '<label class="chk"><input type="checkbox" id="qzReveal"' + (quiz && quiz.reveal ? ' checked' : '') + '> ' + t('quizReveal') + '</label>' +
      '<label class="lbl">' + t('idPrefix') + '</label><input class="input" id="qzPrefix" maxlength="20" value="' + esc(quiz && quiz.idPrefix != null ? quiz.idPrefix : 'S411') + '">' +
      '<details' + (quiz ? '' : ' open') + '><summary class="lbl">✍️ ' + t('quizPaste') + '</summary><p class="small muted">' + t('quizPasteHelp') + '</p>' +
      '<textarea class="input qz-src" id="qzSrc" rows="14">' + esc(quiz ? toText(quiz, key) : '') + '</textarea>' +
      '<div class="row wrap qz-gap"><button class="btn blue" id="qzParse">🔍 ' + t('quizParse') + '</button><label class="btn ghost qz-file">📄 ' + t('quizImport') + '<input type="file" id="qzFile" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" hidden></label></div></details><p class="small" id="qzInfo"></p></div>' +
      '<h2 class="sec-title">' + t('quizPreview') + '</h2><div id="qzPrev"></div>' +
      '<div class="row wrap qz-gap"><button class="btn green" id="qzSave">💾 ' + t('save') + '</button>' + (quiz ? '<button class="btn red" id="qzDel">' + t('delete') + '</button>' : '') + '</div>';
    const info = () => {
      const all = flat(sections); const miss = all.filter((x) => x.ans < 0).length; const el = $('#qzInfo');
      if (!all.length) { el.className = 'small muted'; el.textContent = ''; return; }
      el.className = 'small ' + (miss ? 'qz-warn' : 'qz-ok');
      el.textContent = '✓ ' + t('quizFound').replace('{n}', all.length) + (miss ? ' · ⚠️ ' + miss + ' ' + t('quizNoAns') : '');
    };
    const runParse = () => {
      const old = {}; flat(sections).forEach((x) => { old[x.no + '|' + x.q] = x; });
      sections = parse($('#qzSrc').value);
      sections.forEach((s) => s.qs.forEach((x) => { const ol = old[x.no + '|' + x.q]; if (ol) { if (x.ans < 0 && ol.opts.length === x.opts.length) x.ans = ol.ans; if (!x.exp) x.exp = ol.exp; } }));
      prev();
      if (!flat(sections).length) {
        const el = $('#qzInfo'); el.className = 'small qz-bad';
        el.innerHTML = '⚠️ ' + ($('#qzSrc').value.trim() ? t('quizNone') : t('quizEmpty'));
        HA.ui.toast(t('quizNone').split('.')[0], 'bad');
      } else { HA.ui.toast(t('quizFound').replace('{n}', flat(sections).length), 'good'); const pv = $('#qzPrev'); if (pv) pv.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    };
    const prev = () => {
      const qz = { script: isTrad(JSON.stringify(sections)) ? 't' : 's' };
      $('#qzPrev').innerHTML = sections.map((s, si) => '<div class="card qz-sec"><h3>' + esc(s.title) + '</h3>' + (s.img ? '<img class="qz-img" src="' + esc(s.img) + '" alt="">' : '') +
        (s.passage ? '<div class="qz-passage">' + R(s.passage, qz, false) + '</div>' : '') +
        s.qs.map((q, qi) => '<div class="qz-q"><div class="qz-qt"><span class="qz-no">Q' + q.no + '</span> ' + esc(q.q) + '</div><div class="qz-opts">' +
          q.opts.map((op, k) => '<button class="qz-opt' + (q.ans === k ? ' right' : '') + '" data-set="' + si + ',' + qi + ',' + k + '"><b>' + L[k] + '</b> ' + esc(op) + '</button>').join('') +
          '</div><input class="input sm qz-exp" data-exp="' + si + ',' + qi + '" placeholder="' + t('quizExp') + '" value="' + esc(q.exp || '') + '"></div>').join('') + '</div>').join('');
      info();
    };
    prev();
    view().onclick = async (e) => {
      const set = e.target.closest('[data-set]');
      if (set) { const [si, qi, k] = set.dataset.set.split(',').map(Number); sections[si].qs[qi].ans = k; prev(); return; }
      if (e.target.id === 'qzParse') { runParse(); return; }
      if (e.target.id === 'qzSave') {
        const title = $('#qzTitle').value.trim();
        if (!title) { HA.ui.toast(t('quizTitle') + ' ✗', 'bad'); return; }
        const all = flat(sections);
        if (!all.length) { HA.ui.toast(t('quizParse') + ' ✗', 'bad'); return; }
        const miss = all.filter((x) => x.ans < 0).length;
        if (miss) { HA.ui.toast(miss + ' ' + t('quizNoAns'), 'bad'); return; }
        const q = {
          title: title.slice(0, 200), reveal: $('#qzReveal').checked, n: all.length, idPrefix: $('#qzPrefix').value.trim().slice(0, 20),
          script: isTrad(JSON.stringify(sections)) ? 't' : 's',
          sections: sections.map((s) => ({ title: s.title.slice(0, 200), passage: s.passage.slice(0, 20000), img: (s.img || '').slice(0, 500), qs: s.qs.map((x) => ({ no: x.no, q: x.q.slice(0, 2000), opts: x.opts.map((op) => op.slice(0, 500)) })) }))
        };
        if (cls) {
          q.open = $('#qzOpen').checked; q.openAt = fromLocal($('#qzOpenAt').value); q.closeAt = fromLocal($('#qzCloseAt').value);
          q.timeLimit = Math.max(0, Math.min(600, parseInt($('#qzLimit').value, 10) || 0));
          if (q.openAt && q.closeAt && q.closeAt <= q.openAt) { HA.ui.toast(t('closeAt') + ' ✗', 'bad'); return; }
        }
        const k = { ans: all.map((x) => x.ans), exp: all.map((x) => (x.exp || '').slice(0, 2000)) };
        try { await o.save(q, k); HA.ui.toast('✓', 'good'); } catch (err) { HA.ui.toast(err.message, 'bad'); }
      }
      if (e.target.id === 'qzDel' && (await HA.ui.confirm(t('confirmDelete')))) { try { await o.del(); } catch (err) { HA.ui.toast(err.message, 'bad'); } }
    };
    $('#qzFile').onchange = async (e) => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      const el = $('#qzInfo'); el.className = 'small muted'; el.textContent = '⏳ ' + t('loading') + ' ' + f.name;
      try {
        const txt = await HA.quiz.fileText(f);
        if (!txt.trim()) throw new Error(t('quizNoText'));
        $('#qzSrc').value = txt;
        if (!$('#qzTitle').value.trim()) $('#qzTitle').value = f.name.replace(/\.[^.]+$/, '');
        runParse();
      } catch (err) { el.className = 'small qz-bad'; el.textContent = '⚠️ ' + err.message; }
    };
    view().oninput = (e) => {
      const x = e.target.dataset.exp; if (!x) return;
      const [si, qi] = x.split(',').map(Number); sections[si].qs[qi].exp = e.target.value;
    };
  }
  HA.quiz.editor = editor;

  /* Text from an uploaded exam file. Word: paragraphs in order, with Word's automatic numbering
     (1. 2. … / A. B. …) rebuilt from numbering.xml, because it is not stored as text. PDF: text lines. */
  const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/';
  const loadScript = (src, name) => (window[name] ? Promise.resolve(window[name]) : new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = () => res(window[name]); s.onerror = () => rej(new Error('Không tải được thư viện đọc file, kiểm tra mạng.')); document.head.appendChild(s); }));
  async function docxText(buf) {
    const JSZip = await loadScript(CDN + 'jszip/3.10.1/jszip.min.js', 'JSZip');
    const zip = await JSZip.loadAsync(buf);
    const docXml = await zip.file('word/document.xml').async('string');
    const numF = zip.file('word/numbering.xml');
    const P = new DOMParser();
    const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
    const fmt = {};   // numId -> ilvl -> {fmt, text, start}
    if (numF) {
      const nx = P.parseFromString(await numF.async('string'), 'application/xml');
      const abs = {};
      [...nx.getElementsByTagNameNS(W, 'abstractNum')].forEach((a) => {
        const lv = {}; [...a.getElementsByTagNameNS(W, 'lvl')].forEach((l) => {
          const g = (tag) => { const e = l.getElementsByTagNameNS(W, tag)[0]; return e ? e.getAttributeNS(W, 'val') || e.getAttribute('w:val') : ''; };
          lv[l.getAttributeNS(W, 'ilvl') || l.getAttribute('w:ilvl')] = { fmt: g('numFmt'), text: g('lvlText'), start: +(g('start') || 1) };
        });
        abs[a.getAttributeNS(W, 'abstractNumId') || a.getAttribute('w:abstractNumId')] = lv;
      });
      [...nx.getElementsByTagNameNS(W, 'num')].forEach((n) => { const ai = n.getElementsByTagNameNS(W, 'abstractNumId')[0]; fmt[n.getAttributeNS(W, 'numId') || n.getAttribute('w:numId')] = abs[ai.getAttributeNS(W, 'val') || ai.getAttribute('w:val')] || {}; });
    }
    const styleNum = {};   // list numbering can also come from the paragraph style
    const stF = zip.file('word/styles.xml');
    if (stF) {
      const sx = P.parseFromString(await stF.async('string'), 'application/xml');
      [...sx.getElementsByTagNameNS(W, 'style')].forEach((st) => { const np = st.getElementsByTagNameNS(W, 'numPr')[0]; if (!np) return; const g = (tag) => { const e = np.getElementsByTagNameNS(W, tag)[0]; return e ? e.getAttributeNS(W, 'val') || e.getAttribute('w:val') : null; }; styleNum[st.getAttributeNS(W, 'styleId') || st.getAttribute('w:styleId')] = { id: g('numId'), lv: g('ilvl') || '0' }; });
    }
    const dx = P.parseFromString(docXml, 'application/xml');
    const cnt = {}; const lines = [];
    const label = (f, n) => f === 'decimal' || f === 'decimalZero' ? String(n) : f === 'upperLetter' ? 'ABCDEFGHIJ'[(n - 1) % 10] : f === 'lowerLetter' ? 'abcdefghij'[(n - 1) % 10].toUpperCase() : f === 'upperRoman' || f === 'lowerRoman' ? ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][n - 1] || n : f === 'taiwaneseCountingThousand' || f === 'chineseCounting' || f === 'ideographTraditional' ? '一二三四五六七八九十'[n - 1] || n : '';
    [...dx.getElementsByTagNameNS(W, 'p')].forEach((p) => {
      let txt = '';
      p.querySelectorAll('*').forEach((e) => { if (e.namespaceURI !== W) return; if (e.localName === 't') txt += e.textContent; else if (e.localName === 'tab') txt += ' '; else if (e.localName === 'br') txt += '\n'; });
      const np = p.getElementsByTagNameNS(W, 'numPr')[0];
      const ps = p.getElementsByTagNameNS(W, 'pStyle')[0]; const sn = ps ? styleNum[ps.getAttributeNS(W, 'val') || ps.getAttribute('w:val')] : null;
      if (np || sn) {
        const g = (tag) => { const e = np && np.getElementsByTagNameNS(W, tag)[0]; return e ? e.getAttributeNS(W, 'val') || e.getAttribute('w:val') : null; };
        const id = g('numId') || (sn && sn.id) || '0', lv = g('ilvl') || (sn && sn.lv) || '0', L0 = (fmt[id] || {})[lv];
        if (L0 && id !== '0') {
          const k = id + ':' + lv; cnt[k] = (cnt[k] || L0.start - 1) + 1;
          Object.keys(cnt).forEach((c) => { const [ci, cl] = c.split(':'); if (ci === id && +cl > +lv) delete cnt[c]; });
          const lab = label(L0.fmt, cnt[k]);
          if (lab) txt = (L0.text || '%1.').replace(/%\d/, lab) + ' ' + txt;
        }
      }
      if (txt.trim()) lines.push(txt.trim());
    });
    return lines.join('\n');
  }
  async function pdfText(buf) {
    const lib = await loadScript(CDN + 'pdf.js/3.11.174/pdf.min.js', 'pdfjsLib');
    lib.GlobalWorkerOptions.workerSrc = CDN + 'pdf.js/3.11.174/pdf.worker.min.js';
    const pdf = await lib.getDocument({ data: new Uint8Array(buf) }).promise; const out = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const items = (await (await pdf.getPage(i)).getTextContent()).items; let line = '', y = null;
      items.forEach((it) => {
        const yy = Math.round(it.transform[5]);
        if (y !== null && Math.abs(yy - y) > 3 && line.trim()) { out.push(line.trim()); line = ''; }
        line += it.str; y = yy;
        if (it.hasEOL) { if (line.trim()) out.push(line.trim()); line = ''; }
      });
      if (line.trim()) out.push(line.trim());
    }
    // page headers/footers that repeat on every page are noise
    return out.filter((l) => !/^\d+\s*\/\s*\d+$/.test(l)).join('\n');
  }
  HA.quiz.fileText = async function (f) {
    if (f.size > 20 * 1048576) throw new Error('> 20 MB');
    const buf = await f.arrayBuffer();
    if (/\.docx$/i.test(f.name)) return docxText(buf);
    if (/\.pdf$/i.test(f.name) || f.type === 'application/pdf') return pdfText(buf);
    if (/\.doc$/i.test(f.name)) throw new Error('File .doc (Word cũ): hãy mở bằng Word và "Lưu thành" .docx hoặc PDF rồi tải lại.');
    throw new Error('Chỉ nhận PDF hoặc Word (.docx).');
  };
  HA.quiz.normalize = normalize;

  HA.route(/^\/class\/([^/]+)\/quiz-edit\/([^/]+)$/, async function (cid, qid) {
    if (!S.user) { view().innerHTML = '<div class="empty card">🔐 ' + t('needLogin') + '</div>'; return; }
    view().innerHTML = '<div class="loading">' + t('loading') + '</div>';
    let c, quiz = null, key = null;
    try {
      c = await loadClass(cid);
      if (!c.manage) throw new Error('403');
      if (qid !== 'new') { quiz = await HA.api.getQuiz(cid, qid); key = await HA.api.getQuizKey(cid, qid); if (!quiz) throw new Error('404'); }
    } catch (e) { view().innerHTML = errBox(e); return; }
    editor({
      quiz, key, back: '#/class/' + encodeURIComponent(cid), backLabel: c.name,
      async save(q, k) { if (quiz && quiz.bankId) q.bankId = quiz.bankId; const id = await HA.api.saveQuiz(cid, qid === 'new' ? null : qid, q, k); location.hash = '#/class/' + cid + '/quiz/' + id + '/results'; },
      async del() { await HA.api.deleteQuiz(cid, qid); location.hash = '#/class/' + cid; }
    });
  });

  /* ---------- Admin question bank: prepare quizzes once, then unlock them for chosen classes ---------- */
  HA.route(/^\/admin\/bank\/([^/]+)$/, async function (id) {
    if (!HA.isAdmin(S.user)) { view().innerHTML = '<div class="empty card">🛡️ 403</div>'; return; }
    view().innerHTML = '<div class="loading">' + t('loading') + '</div>';
    let b = null;
    try { if (id !== 'new') { b = await HA.api.getBank(id); if (!b) throw new Error('404'); } } catch (e) { view().innerHTML = errBox(e); return; }
    editor({
      bank: true, quiz: b, key: b ? { ans: b.ans || [], exp: b.exp || [] } : null, back: '#/admin', backLabel: t('navAdmin'),
      async save(q, k) { await HA.api.saveBank(id === 'new' ? null : id, Object.assign(q, k)); location.hash = '#/admin'; },
      async del() { await HA.api.deleteBank(id); location.hash = '#/admin'; }
    });
  });

  HA.quiz.bankCard = function () {
    return '<div class="card wide"><h3>📚 ' + t('bankTitle') + '</h3><p class="small muted">' + t('bankHelp') + '</p>' +
      '<div class="row wrap"><a class="btn purple sm" href="#/admin/bank/new">+ ' + t('newQuiz') + '</a><label class="btn ghost sm">📥 ' + t('bankImport') + '<input type="file" accept=".json" hidden id="bankFile"></label></div><div id="bankList" class="qz-gap"></div></div>';
  };
  HA.quiz.bankInit = async function () {
    const box = $('#bankList'); if (!box) return;
    const load = async () => {
      const list = (await HA.api.listBank()).sort((a, b) => (b.created || 0) - (a.created || 0));
      box.innerHTML = list.length ? list.map((b) => '<div class="quiz-card card"><div><b>' + esc(b.title) + '</b><small class="muted"> · ' + b.n + ' ' + t('questionsN') + '</small></div><div class="row wrap">' +
        '<button class="btn green sm" data-assign="' + esc(b.id) + '">🔓 ' + t('bankAssign') + '</button><a class="btn white sm" href="#/admin/bank/' + esc(b.id) + '">' + t('edit') + '</a></div></div>').join('') : '<p class="muted">—</p>';
    };
    await load();
    $('#bankFile').onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const j = JSON.parse(await f.text());
        const items = Array.isArray(j) ? j : [j];
        for (const x of items) {
          if (!x.title || !Array.isArray(x.sections) || !Array.isArray(x.ans)) throw new Error('JSON ✗');
          await HA.api.saveBank(null, { title: String(x.title).slice(0, 200), reveal: x.reveal !== false, idPrefix: x.idPrefix == null ? 'S411' : String(x.idPrefix), script: x.script || (isTrad(JSON.stringify(x.sections)) ? 't' : 's'), n: x.sections.reduce((n, s) => n + s.qs.length, 0), sections: x.sections, ans: x.ans, exp: x.exp || [] });
        }
        HA.ui.toast('✓ ' + items.length, 'good'); load();
      } catch (err) { HA.ui.toast(err.message, 'bad'); }
      e.target.value = '';
    };
    box.onclick = async (e) => {
      const a = e.target.closest('[data-assign]'); if (!a) return;
      e.stopPropagation();
      const [b, classes] = await Promise.all([HA.api.getBank(a.dataset.assign), HA.api.allClasses()]);
      // classes that already have this quiz (one copy per class)
      const has = {};
      await Promise.all(classes.map(async (c) => { const l = await HA.api.listQuizzes(c.id).catch(() => []); has[c.id] = l.filter((q) => q.bankId === b.id).length; }));
      const m = HA.ui.modal('<h3>🔓 ' + esc(b.title) + '</h3><p class="small muted">' + t('bankAssignHelp') + '</p>' +
        (classes.length ? '<ul class="plain">' + classes.map((c) => '<li><label class="chk"><input type="checkbox" value="' + esc(c.id) + '"' + (has[c.id] ? ' disabled' : '') + '> <b>' + esc(c.name) + '</b> <small class="muted">🎓 ' + esc(c.ownerName || '') + ' · 👥 ' + (c.members || []).length + '</small>' +
          (has[c.id] ? ' <span class="badge good">✅ ' + t('assigned') + (has[c.id] > 1 ? ' ×' + has[c.id] : '') + '</span>' : '') + '</label></li>').join('') + '</ul>' : '<p class="muted">—</p>') +
        '<button class="btn green full" id="doAssign">🔓 ' + t('bankAssign') + '</button>');
      $('#doAssign', m).onclick = async (ev) => {
        const ids = $$('input:checked:not(:disabled)', m).map((x) => x.value); if (!ids.length) return;
        ev.target.disabled = true;
        try {
          for (const cid of ids) {
            // fixed id per class+bank quiz: a second click can never make a second copy
            const qid = 'bank_' + b.id;
            if (await HA.api.getQuiz(cid, qid).catch(() => null)) continue;
            if ((await HA.api.listQuizzes(cid)).some((q) => q.bankId === b.id)) continue;
            const q = { title: b.title, reveal: false, n: b.n, idPrefix: b.idPrefix == null ? 'S411' : b.idPrefix, script: b.script || 't', sections: b.sections, open: false, openAt: 0, closeAt: 0, timeLimit: 0, bankId: b.id, created: Date.now() };
            await HA.api.saveQuiz(cid, qid, q, { ans: b.ans, exp: b.exp || [] });
            await HA.api.setClassQuizOn(cid, true);
          }
          HA.ui.closeModal(); HA.ui.toast('✓ ' + ids.length, 'good'); HA.dispatch(true);
        } catch (err) { ev.target.disabled = false; HA.ui.toast(err.message, 'bad'); }
      };
    };
  };

  /* ---------- Student identity rule: Chinese name, or student number with the quiz's prefix (e.g. S411…) ---------- */
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const HAN = '[\\u3400-\\u9fff\\uf900-\\ufaff·．]';
  function validName(s, prefix) {
    s = String(s || '').trim();
    if (new RegExp('^' + HAN + '{2,12}$').test(s)) return true;
    if (prefix) return new RegExp('^' + reEsc(prefix) + '\\d+(\\s*' + HAN + '{2,12})?$', 'i').test(s);
    return s.length > 0;
  }
  HA.quiz.validName = validName;

  /* ---------- Integrity tracking: progress, leaving the page, screenshot keys, copy attempts ---------- */
  function tracker(cid, qid, base) {
    const doc = Object.assign({ leaves: 0, awayMs: 0, shots: 0, copies: 0, events: [] }, base || {});
    let timer = null, awayAt = 0, stopped = false;
    const flush = () => { clearTimeout(timer); timer = null; if (!S.user || S.user.uid !== doc.uid) { stop(); return; } if (stopped && doc.status !== 'submitted') return; doc.updated = Date.now(); HA.api.saveProgress(cid, qid, doc).catch(() => {}); };
    const later = (ms) => { if (!timer) timer = setTimeout(flush, ms); };
    const ev = (k, extra) => { doc.events.push(Object.assign({ k, at: Date.now() }, extra || {})); if (doc.events.length > 300) doc.events = doc.events.slice(-300); };
    const away = () => { if (awayAt || stopped) return; awayAt = Date.now(); doc.leaves++; doc.away = true; ev('leave'); flush(); };
    const back = () => { if (!awayAt || stopped) return; const d = Date.now() - awayAt; awayAt = 0; doc.awayMs += d; doc.away = false; ev('back', { d }); flush(); };
    const onVis = () => (document.hidden ? away() : back());
    const onBlur = () => setTimeout(() => { if (!document.hasFocus()) away(); }, 400);
    const onFocus = () => back();
    const onKey = (e) => {
      const k = (e.key || '').toLowerCase();
      if ((k === 'printscreen' && e.type === 'keyup') || (e.type === 'keydown' && e.metaKey && e.shiftKey && ['3', '4', '5', 's'].includes(k)) || (e.type === 'keydown' && e.ctrlKey && e.shiftKey && k === 's')) { doc.shots++; ev('shot'); flush(); }
    };
    const onCopy = (e) => { e.preventDefault(); doc.copies++; ev('copy'); later(1500); };
    const onCtx = (e) => { if (e.target.closest && e.target.closest('.qz-locked')) { e.preventDefault(); doc.copies++; ev('copy'); later(1500); } };
    const beat = setInterval(() => { if (!document.hidden) flush(); }, 45000);
    const offHash = () => { if (!/\/quiz\//.test(location.hash) || !location.hash.includes(qid)) { if (doc.status === 'doing') { ev('exit'); flush(); } stop(); } };
    const onHide = () => { if (doc.status === 'doing') { ev('exit'); flush(); } };
    document.addEventListener('visibilitychange', onVis); window.addEventListener('blur', onBlur); window.addEventListener('focus', onFocus);
    document.addEventListener('keyup', onKey); document.addEventListener('keydown', onKey); document.addEventListener('copy', onCopy); document.addEventListener('cut', onCopy);
    document.addEventListener('contextmenu', onCtx); window.addEventListener('hashchange', offHash); window.addEventListener('pagehide', onHide);
    function stop() {
      stopped = true; clearInterval(beat);
      document.removeEventListener('visibilitychange', onVis); window.removeEventListener('blur', onBlur); window.removeEventListener('focus', onFocus);
      document.removeEventListener('keyup', onKey); document.removeEventListener('keydown', onKey); document.removeEventListener('copy', onCopy); document.removeEventListener('cut', onCopy);
      document.removeEventListener('contextmenu', onCtx); window.removeEventListener('hashchange', offHash); window.removeEventListener('pagehide', onHide);
    }
    return {
      doc,
      progress(answered) { doc.answered = answered; later(2500); },
      start(resumed) { doc.status = 'doing'; if (!doc.started || !resumed) doc.started = Date.now(); ev(resumed ? 'resume' : 'start'); flush(); },
      submitted(score) { doc.status = 'submitted'; ev('submit'); flush(); stop(); void score; },
      stop
    };
  }

  /* ---------- Taking a quiz (student) / preview (teacher) ---------- */
  HA.route(/^\/class\/([^/]+)\/quiz\/([^/]+)$/, async function (cid, qid) {
    if (!S.user) { view().innerHTML = '<div class="empty card">🔐 ' + t('needLogin') + '</div>'; return; }
    view().innerHTML = '<div class="loading">' + t('loading') + '</div>';
    let c, quiz, owner, mine = [], prog = null;
    try {
      c = await loadClass(cid); owner = c.manage;
      if (!owner && !c.quizOn) throw new Error(t('quizClosed'));
      quiz = await HA.api.getQuiz(cid, qid); if (!quiz) throw new Error('404');
      if (!owner) {
        mine = (await HA.api.myAttempts(cid, qid)).sort((a, b) => a.created - b.created);
        prog = await HA.api.getProgress(cid, qid).catch(() => null);
      }
    } catch (e) { view().innerHTML = errBox(e); return; }
    const prefix = quiz.idPrefix == null ? 'S411' : quiz.idPrefix;
    const win = () => { const now = Date.now(); return { notYet: !!quiz.openAt && now < quiz.openAt, ended: !!quiz.closeAt && now > quiz.closeAt }; };
    const canDo = () => { const w = win(); return quiz.open && !w.notYet && !w.ended; };
    let clock = null;
    const deadline = () => { let d = 0; if (quiz.timeLimit && trk) d = (trk.doc.started || Date.now()) + quiz.timeLimit * 60000; if (quiz.closeAt) d = d ? Math.min(d, quiz.closeAt) : quiz.closeAt; return d; };
    const stopClock = () => { clearInterval(clock); clock = null; };
    const runClock = () => {
      stopClock(); if (!deadline()) return;
      const step = () => {
        const el = $('#qzClock'); if (!el || result) { stopClock(); return; }
        const left = deadline() - Date.now();
        el.textContent = '⏱️ ' + t('timeLeft') + ' ' + dur(Math.max(0, left)); el.classList.toggle('low', left < 120000);
        if (left <= 0) { stopClock(); submit(true); }
      };
      step(); clock = setInterval(step, 1000);
      const off = () => { stopClock(); window.removeEventListener('hashchange', off); }; window.addEventListener('hashchange', off);
    };
    const qs = flat(quiz.sections);
    const store = 'ha_quiz_' + qid;
    let answers = (() => { try { const a = JSON.parse(localStorage.getItem(store) || 'null'); return Array.isArray(a) && a.length === qs.length ? a : null; } catch (e) { return null; } })() || qs.map(() => -1);
    const saveLocal = () => { try { localStorage.setItem(store, JSON.stringify(answers)); } catch (e) { /* private mode */ } };
    let name = (prog && prog.name) || '';
    if (!name) { try { name = localStorage.getItem('ha_quizname_' + cid) || ''; } catch (e) { /* ignore */ } }
    let result = null; // {answers, key}
    let started = owner; let trk = null;
    const doneN = () => answers.filter((a) => a >= 0).length;
    const begin = (resumed) => {
      started = true;
      trk = tracker(cid, qid, Object.assign({}, prog || {}, { quizId: qid, uid: S.user.uid, name, total: qs.length, answered: doneN() }));
      trk.start(resumed); render(); window.scrollTo(0, 0); runClock();
    };

    const sectionsHtml = () => {
      let i = 0;
      return quiz.sections.map((s, si) => '<div class="card qz-sec" id="qs' + si + '"><h3>' + esc(s.title) + '</h3>' + (s.img ? '<img class="qz-img" src="' + esc(s.img) + '" alt="" draggable="false">' : '') +
        (s.passage ? '<div class="qz-passage zh-text">' + R(s.passage, quiz) + '</div>' : '') +
        s.qs.map((q) => {
          const n = i++; const a = result ? result.answers[n] : answers[n];
          const right = result && result.key ? result.key.ans[n] : -1;
          const cls = result && result.key ? (a === right ? ' ok' : ' bad') : '';
          return '<div class="qz-q' + cls + '" id="q' + n + '"><div class="qz-qt"><span class="qz-no">Q' + q.no + '</span> <span class="zh-text">' + R(q.q, quiz) + '</span></div><div class="qz-opts">' +
            q.opts.map((o, k) => {
              let c2 = '';
              if (result && result.key) { if (k === right) c2 = ' right'; else if (k === a) c2 = ' wrong'; } else if (k === a) c2 = ' on';
              return '<button class="qz-opt' + c2 + '" data-q="' + n + '" data-k="' + k + '"' + (result ? ' disabled' : '') + '><b>' + L[k] + '</b> <span class="zh-text">' + R(o, quiz, false) + '</span></button>';
            }).join('') + '</div>' +
            (result && result.key && result.key.exp && result.key.exp[n] ? '<div class="qz-expl">💡 ' + R(result.key.exp[n], quiz) + '</div>' : '') + '</div>';
        }).join('') + '</div>').join('');
    };
    const top = () => '<a class="back" href="#/class/' + esc(cid) + '">← ' + esc(c.name) + '</a><div class="page-head"><h1>📝 ' + esc(quiz.title) + '</h1></div>';
    const render = () => {
      quiz.help = owner || !!result;
      if (!started && !result) {
        const w = win();
        view().innerHTML = top() + '<div class="card qz-gate">' + (!quiz.open ? '<div class="note bad">🔒 ' + t('quizClosed') + '</div>' : '') +
          (quiz.open && w.notYet ? '<div class="note bad">🕐 ' + t('notYet').replace('{t}', fmt(quiz.openAt)) + '</div>' : '') +
          (quiz.open && w.ended ? '<div class="note bad">🔒 ' + t('ended').replace('{t}', fmt(quiz.closeAt)) + '</div>' : '') +
          (quiz.closeAt && !w.ended ? '<p class="small">🕔 ' + t('until') + ': <b>' + fmt(quiz.closeAt) + '</b></p>' : '') +
          (quiz.timeLimit ? '<p class="small">⏱️ ' + quiz.timeLimit + ' min</p>' : '') +
          '<p class="small muted">' + qs.length + ' ' + t('questionsN') + '</p>' +
          '<label class="lbl">' + t('studentName') + ' *</label><input class="input" id="qzName" maxlength="80" value="' + esc(name) + '" placeholder="' + esc(prefix ? prefix + '123 / 王小明' : '王小明') + '" autocomplete="off">' +
          '<p class="small muted">' + esc(t('nameRule').split('{p}').join(prefix || '—')) + '</p>' +
          '<div class="note">👀 ' + t('monitorNote') + '</div>' +
          '<button class="btn green full qz-gap" id="qzStart"' + (canDo() ? '' : ' disabled') + '>▶️ ' + t('startQuiz') + '</button></div>';
        return;
      }
      const done = doneN();
      let head = '';
      if (result) {
        if (result.key) {
          const sc = scoreOf(result.answers, result.key.ans);
          head = '<div class="card qz-score"><div class="qz-big">' + sc + ' / ' + qs.length + '</div><div>' + t('yourScore') + ' · ' + pct(sc, qs.length) + '%</div>' +
            '<label class="chk qz-center"><input type="checkbox" id="qzPy"' + (S.quizPy ? ' checked' : '') + '> ' + t('showPinyinQ') + '</label>' +
            '<div class="row center wrap qz-gap">' + (canDo() || owner ? '<button class="btn green" id="qzRetry">🔁 ' + t('retry') + '</button>' : '') + '</div></div>';
        } else head = '<div class="card qz-score"><div class="qz-big">✅</div><p>' + t('submitted') + '</p><div id="qzRes">' + resHtml() + '</div><div class="note qz-gap">🔒 ' + t('answersLater') + '</div></div>';
      } else {
        head = (!owner && deadline() ? '<div class="qz-clock" id="qzClock"></div>' : '') + '<div class="card qz-head">' + (owner ? '<div class="note">👀 ' + t('previewMode') + '</div>' : '<p>👤 <b>' + esc(name) + '</b></p>') +
          '<div class="qz-prog"><div class="row between"><span>' + t('progress') + '</span><b>' + done + ' / ' + qs.length + '</b></div><div class="bar"><i style="width:' + pct(done, qs.length) + '%"></i></div></div>' +
          '<div class="chips-row"><span class="muted small">' + t('jumpTo') + ':</span>' + quiz.sections.map((s, si) => '<a class="chip" data-jump="qs' + si + '">' + esc(s.title || '#' + (si + 1)) + ' (' + s.qs.length + ')</a>').join('') + '</div>' +
          (owner ? '<label class="chk"><input type="checkbox" id="qzPy"' + (S.quizPy ? ' checked' : '') + '> ' + t('showPinyinQ') + '</label>' : '') + '</div>';
      }
      view().innerHTML = top() + head + (result && !result.key ? '' : '<div class="' + (owner || result ? '' : 'qz-locked') + '">' + sectionsHtml() + '</div>') +
        (result ? '' : '<div class="card"><button class="btn green full" id="qzSubmit">📨 ' + t('submitQuiz') + '</button></div>');
    };
    // Answers stay on the teacher's side until the teacher publishes them (quiz.reveal); until then the
    // student only gets the counts that the teacher's gradebook writes into results/{attemptId}.
    let myRes = [], unRes = null;
    const resHtml = () => {
      const r = result && myRes.find((x) => x.id === result.id);
      if (!r) return '<p class="muted">⏳ ' + t('grading') + '</p>';
      return '<div class="qz-counts"><div class="ok"><b>' + r.correct + '</b><span>' + t('nRight') + '</span></div><div class="bad"><b>' + r.wrong + '</b><span>' + t('nWrong') + '</span></div>' +
        (r.blank ? '<div><b>' + r.blank + '</b><span>' + t('nBlank') + '</span></div>' : '') + '</div><p class="small muted">' + r.correct + ' / ' + r.total + ' · ' + pct(r.correct, r.total) + '%</p>';
    };
    const showResult = async (att) => {
      let key = null;
      if (owner || quiz.reveal) { try { key = await HA.api.getQuizKey(cid, qid); } catch (e) { key = null; } }
      result = { answers: att.answers, key, id: att.id }; render(); window.scrollTo(0, 0);
      if (!key && !owner && !unRes) {
        unRes = HA.api.watchMyResults(cid, qid, (list) => { myRes = list; const el = $('#qzRes'); if (el) el.innerHTML = resHtml(); });
        const off = () => { if (unRes) unRes(); unRes = null; window.removeEventListener('hashchange', off); }; window.addEventListener('hashchange', off);
      }
    };
    if (!owner && prog && prog.status === 'doing' && canDo() && validName(prog.name, prefix)) begin(true);
    else if (mine.length) await showResult(mine[mine.length - 1]); else render();

    async function submit(auto, btn) {
      if (result) return;
      const left = answers.filter((a) => a < 0).length;
      if (!auto && left && !(await HA.ui.confirm(t('unanswered').replace('{n}', left)))) return;
      if (owner) { let key = null; try { key = await HA.api.getQuizKey(cid, qid); } catch (err) { /* ignore */ } result = { answers: answers.slice(), key }; render(); window.scrollTo(0, 0); return; }
      if (btn) btn.disabled = true;
      try {
        const first = !mine.some((a) => a.id === qid + '_' + S.user.uid);
        const att = { name, answers: answers.slice(), first };
        const id = await HA.api.submitAttempt(cid, qid, att);
        mine.push({ id, answers: att.answers, created: Date.now() });
        if (trk) { trk.submitted(); prog = trk.doc; trk = null; }
        stopClock();
        try { localStorage.removeItem(store); } catch (err) { /* ignore */ }
        if (auto) HA.ui.toast(t('timeUp'), 'bad');
        await showResult(Object.assign({ id }, att));
      } catch (err) { if (btn) btn.disabled = false; HA.ui.toast(err.message, 'bad'); }
    }
    view().onclick = async (e) => {
      const o = e.target.closest('.qz-opt[data-q]');
      if (o && !result) {
        const n = +o.dataset.q, k = +o.dataset.k; answers[n] = answers[n] === k ? -1 : k; saveLocal();
        $$('.qz-opt[data-q="' + n + '"]').forEach((b) => b.classList.toggle('on', +b.dataset.k === answers[n]));
        const done = doneN(); const p = $('.qz-prog'); if (p) { $('b', p).textContent = done + ' / ' + qs.length; $('i', p).style.width = pct(done, qs.length) + '%'; }
        if (trk) trk.progress(done);
        return;
      }
      const j = e.target.closest('[data-jump]'); if (j) { const el = document.getElementById(j.dataset.jump); if (el) el.scrollIntoView({ behavior: 'smooth' }); return; }
      if (e.target.id === 'qzPy') { S.quizPy = e.target.checked; render(); return; }
      if (e.target.id === 'qzStart') {
        const v = $('#qzName').value.trim().replace(/^s/, 'S');
        if (!validName(v, prefix)) { HA.ui.toast(t('nameRule').split('{p}').join(prefix || '—'), 'bad'); $('#qzName').focus(); return; }
        name = v.slice(0, 80); try { localStorage.setItem('ha_quizname_' + cid, name); } catch (err) { /* ignore */ }
        begin(false); return;
      }
      if (e.target.id === 'qzRetry') { stopClock(); result = null; answers = qs.map(() => -1); saveLocal(); if (owner) render(); else { started = false; render(); } window.scrollTo(0, 0); return; }
      if (e.target.id === 'qzSubmit') submit(false, e.target);
    };
  });

  /* ---------- Gradebook (teacher) ---------- */
  HA.route(/^\/class\/([^/]+)\/quiz\/([^/]+)\/results$/, async function (cid, qid) {
    if (!S.user) { view().innerHTML = '<div class="empty card">🔐 ' + t('needLogin') + '</div>'; return; }
    view().innerHTML = '<div class="loading">' + t('loading') + '</div>';
    let c, quiz, key, atts;
    try {
      c = await loadClass(cid); if (!c.manage) throw new Error('403');
      [quiz, key, atts] = await Promise.all([HA.api.getQuiz(cid, qid), HA.api.getQuizKey(cid, qid), HA.api.quizAttempts(cid, qid)]);
      if (!quiz || !key) throw new Error('404');
    } catch (e) { view().innerHTML = errBox(e); return; }
    const qs = flat(quiz.sections); const N = qs.length;
    const graded = new Set((await HA.api.listResults(cid, qid).catch(() => [])).map((r) => r.id));
    const grade = async () => {
      for (const a of atts) {
        if (graded.has(a.id)) continue;
        graded.add(a.id);
        const ans = a.answers || []; const correct = scoreOf(ans, key.ans); const blank = key.ans.filter((x, i) => !(ans[i] >= 0)).length;
        HA.api.saveResult(cid, a.id, { quizId: qid, uid: a.uid, correct, wrong: N - correct - blank, blank, total: N, created: Date.now() }).catch((e) => { graded.delete(a.id); console.warn(e); });
      }
    };
    let live = [];
    const drawLive = () => {
      const el = $('#live'); if (!el) return;
      const now = Date.now();
      const st = (p) => (p.status === 'submitted' ? '<span class="badge good">✅ ' + t('stDone') + '</span>'
        : p.away ? '<span class="badge warn">⚠️ ' + t('stAway') + ' · ' + dur(now - ((p.events || []).filter((x) => x.k === 'leave').pop() || {}).at || 0) + '</span>'
        : now - (p.updated || 0) < 120000 ? '<span class="badge info">✍️ ' + t('stDoing') + '</span>' : '<span class="badge">⏸ ' + t('stIdle') + '</span>');
      const rows = live.slice().sort((a, b) => String(a.name).localeCompare(String(b.name), undefined, { numeric: true }));
      el.innerHTML = rows.length ? '<table class="tbl"><thead><tr><th>' + t('studentName') + '</th><th>' + t('progress') + '</th><th></th><th>' + t('leavesN') + '</th><th>' + t('awayTime') + '</th><th>' + t('shotsN') + '</th><th>' + t('copiesN') + '</th></tr></thead><tbody>' +
        rows.map((p) => '<tr' + (p.leaves || p.shots ? ' class="qz-flag"' : '') + '><td><a href="javascript:void 0" data-events="' + esc(p.uid) + '">' + esc(p.name) + '</a><br><small class="muted">' + fmt(p.updated) + '</small></td>' +
          '<td>' + (p.answered || 0) + '/' + (p.total || N) + '<div class="bar sm"><i style="width:' + pct(p.answered || 0, p.total || N) + '%"></i></div></td><td>' + st(p) + '</td>' +
          '<td><b>' + (p.leaves || 0) + '</b></td><td>' + dur(p.awayMs || 0) + '</td><td><b>' + (p.shots || 0) + '</b></td><td>' + (p.copies || 0) + '</td></tr>').join('') + '</tbody></table>' : '<p class="muted">' + t('noLive') + '</p>';
    };
    const unwatch = HA.api.watchProgress(cid, qid, (list) => { live = list; drawLive(); });
    const tick = setInterval(drawLive, 15000);
    let first = true;
    const unAtt = HA.api.watchAttempts(cid, qid, (list) => { atts = list; grade(); if (first) { first = false; return; } render(); });
    const offHash = () => { unwatch(); unAtt(); clearInterval(tick); window.removeEventListener('hashchange', offHash); };
    window.addEventListener('hashchange', offHash);
    const render = () => {
      atts.forEach((a) => { a.score = scoreOf(a.answers || [], key.ans); a.first = a.id === qid + '_' + a.uid; });
      const byUser = {};
      atts.sort((a, b) => a.created - b.created).forEach((a) => { (byUser[a.uid] = byUser[a.uid] || []).push(a); });
      const rows = Object.values(byUser).map((list) => {
        const first = list.find((a) => a.first) || list[0];
        return { uid: first.uid, name: list[list.length - 1].name, first, best: Math.max(...list.map((a) => a.score)), tries: list.length, last: list[list.length - 1].created };
      }).sort((a, b) => String(a.name).localeCompare(String(b.name), undefined, { numeric: true }));
      const firsts = rows.map((r) => r.first);
      const avg = firsts.length ? firsts.reduce((s, a) => s + a.score, 0) / firsts.length : 0;
      const stats = qs.map((q, i) => {
        const cnt = q.opts.map(() => 0); let right = 0, answered = 0;
        firsts.forEach((a) => { const v = (a.answers || [])[i]; if (v >= 0) { answered++; cnt[v] = (cnt[v] || 0) + 1; } if (v === key.ans[i]) right++; });
        return { i, q, right, rate: firsts.length ? right / firsts.length : 0, cnt, answered };
      });
      const missed = stats.filter((s) => s.rate < 1).sort((a, b) => a.rate - b.rate).slice(0, 5);
      const members = (c.members || []).filter((u) => u !== c.ownerUid);
      const notDone = members.filter((u) => !byUser[u]).length;
      view().innerHTML = '<a class="back" href="#/class/' + esc(cid) + '">← ' + esc(c.name) + '</a><div class="page-head"><h1>📊 ' + esc(quiz.title) + '</h1></div>' +
        '<div class="card qz-reveal ' + (quiz.reveal ? 'on' : '') + '"><div><b>' + (quiz.reveal ? '📢 ' + t('revealOn') : '🔒 ' + t('revealOff')) + '</b><p class="small muted">' + t('revealHelp') + '</p></div>' +
          '<button class="btn ' + (quiz.reveal ? 'ghost' : 'orange') + '" id="revealBtn">' + (quiz.reveal ? '🙈 ' + t('hideAnswers') : '📢 ' + t('publishAnswers')) + '</button></div>' +
        '<div class="row wrap mb"><a class="btn white sm" href="#/class/' + esc(cid) + '/quiz/' + esc(qid) + '">👀 ' + t('takeQuiz') + '</a><a class="btn white sm" href="#/class/' + esc(cid) + '/quiz-edit/' + esc(qid) + '">' + t('edit') + '</a><button class="btn blue sm" id="csv">⬇️ ' + t('exportCsv') + '</button>' +
          (HA.teach ? '<button class="btn white sm" data-tq="present|' + esc(cid) + '|' + esc(qid) + '">📺 ' + t('tcPresent') + '</button><button class="btn orange sm" data-tq="review|' + esc(cid) + '|' + esc(qid) + '">♻️ ' + t('tcReview') + '</button><button class="btn white sm" data-tq="printkey|' + esc(cid) + '|' + esc(qid) + '">🖨️ ' + t('tcPrintKey') + '</button>' : '') + '</div>' +
        '<div class="qz-stats"><div class="card"><b>' + rows.length + '</b><span>' + t('submittedN') + '</span></div><div class="card"><b>' + notDone + '</b><span>' + t('notSubmitted') + '</span></div>' +
        '<div class="card"><b>' + (Math.round(avg * 10) / 10) + ' / ' + N + '</b><span>' + t('average') + ' (' + t('firstScore') + ')</span></div></div>' +
        '<h2 class="sec-title">🔴 ' + t('liveTitle') + '</h2><p class="small muted">' + t('mobileShotNote') + '</p><div id="live" class="card tbl-wrap"><div class="loading">' + t('loading') + '</div></div>' +
        '<h2 class="sec-title">📊 ' + t('gradebook') + '</h2>' +
        (rows.length ? '<div class="card tbl-wrap"><table class="tbl"><thead><tr><th>' + t('studentName') + '</th><th>' + t('firstScore') + '</th><th>' + t('bestScore') + '</th><th>' + t('tries') + '</th><th></th></tr></thead><tbody>' +
          rows.map((r) => '<tr><td><a href="javascript:void 0" data-detail="' + esc(r.uid) + '">' + esc(r.name) + '</a><br><small class="muted">' + fmt(r.last) + '</small></td><td><b>' + r.first.score + '</b>/' + N + ' <small class="muted">' + pct(r.first.score, N) + '%</small></td><td>' + r.best + '/' + N + '</td><td>' + r.tries + '</td>' +
            '<td><button class="btn ghost sm" data-redo="' + esc(r.uid) + '" title="' + t('allowRedo') + '">🗑️</button></td></tr>').join('') + '</tbody></table></div>' : '<div class="empty card">' + t('noAttempts') + '</div>') +
        (rows.length ? '<h2 class="sec-title">' + t('mostMissed') + '</h2><div class="card">' + (missed.length ? missed.map((s) => '<div class="qz-miss"><span class="qz-no">Q' + s.q.no + '</span> ' + esc(s.q.q.slice(0, 80)) + ' <b class="bad-t">' + Math.round(s.rate * 100) + '%</b></div>').join('') : '🎉') + '</div>' +
          '<h2 class="sec-title">' + t('perQuestion') + '</h2><div class="card tbl-wrap"><table class="tbl"><thead><tr><th>#</th><th>' + t('correctRate') + '</th>' + L.slice(0, Math.max(...qs.map((q) => q.opts.length))).split('').map((x) => '<th>' + x + '</th>').join('') + '</tr></thead><tbody>' +
          stats.map((s) => '<tr><td>Q' + s.q.no + '</td><td><div class="bar sm"><i style="width:' + Math.round(s.rate * 100) + '%"></i></div>' + Math.round(s.rate * 100) + '%</td>' + s.q.opts.map((o, k) => '<td' + (k === key.ans[s.i] ? ' class="good-t"' : '') + '>' + (s.cnt[k] || 0) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>' : '');
      drawLive();
      view().onclick = async (e) => {
        if (e.target.id === 'revealBtn') {
          const on = !quiz.reveal;
          if (on && !(await HA.ui.confirm(t('publishConfirm')))) return;
          try { await HA.api.setQuizReveal(cid, qid, on); quiz.reveal = on; render(); HA.ui.toast('✓', 'good'); } catch (err) { HA.ui.toast(err.message, 'bad'); }
          return;
        }
        const ev = e.target.closest('[data-events]');
        if (ev) {
          const pr = live.find((x) => x.uid === ev.dataset.events); if (!pr) return;
          HA.ui.modal('<h3>' + esc(pr.name) + '</h3><ul class="plain qz-log">' + (pr.events || []).slice().reverse().map((x) => '<li><small>' + new Date(x.at).toLocaleTimeString() + '</small> ' + (EV[x.k] ? t(EV[x.k]) : esc(x.k)) + (x.d ? ' · ' + dur(x.d) : '') + '</li>').join('') + '</ul>');
          return;
        }
        const d = e.target.closest('[data-detail]');
        if (d) {
          const list = byUser[d.dataset.detail];
          HA.ui.modal('<h3>' + esc(list[list.length - 1].name) + '</h3>' + list.map((a, ai) => '<p><b>#' + (ai + 1) + '</b> ' + fmt(a.created) + ' — <b>' + a.score + '/' + N + '</b></p><div class="qz-grid">' +
            qs.map((q, i) => { const v = (a.answers || [])[i]; const ok = v === key.ans[i]; return '<span class="qz-cell ' + (ok ? 'ok' : 'bad') + '" title="' + t('yourAnswer') + ': ' + (v >= 0 ? L[v] : '-') + ' · ' + t('answerIs') + ': ' + L[key.ans[i]] + '">Q' + q.no + ' ' + (v >= 0 ? L[v] : '–') + '</span>'; }).join('') + '</div>').join(''));
          return;
        }
        const r = e.target.closest('[data-redo]');
        if (r && (await HA.ui.confirm(t('allowRedo') + '?'))) {
          try { for (const a of byUser[r.dataset.redo]) await HA.api.deleteAttempt(cid, a.id); atts = atts.filter((a) => a.uid !== r.dataset.redo); render(); } catch (err) { HA.ui.toast(err.message, 'bad'); }
          return;
        }
        if (e.target.id === 'csv') {
          const head = ['name', 'first_score', 'best_score', 'tries', 'submitted'].concat(qs.map((q) => 'Q' + q.no));
          const lines = [head].concat(rows.map((r) => [r.name, r.first.score, r.best, r.tries, new Date(r.first.created).toISOString()].concat(qs.map((q, i) => { const v = (r.first.answers || [])[i]; return v >= 0 ? L[v] : ''; }))));
          lines.push(['ANSWER', '', '', '', ''].concat(key.ans.map((a) => L[a])));
          const csv = '\ufeff' + lines.map((l) => l.map((x) => '"' + String(x).replace(/"/g, '""') + '"').join(',')).join('\n');
          const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = (quiz.title || 'quiz').replace(/[\\/:*?"<>|]/g, '_') + '.csv'; a.click();
        }
      };
    };
    render();
  });
})();
