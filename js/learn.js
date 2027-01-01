/* Learning path. Part 1 (Chinese): learn to read Pinyin or Zhuyin (user's choice). Later parts: coming soon. */
(function () {
  const { esc, $, $$, shuffle, pick } = HA.ui;
  const t = HA.t;
  const S = HA.state;
  const Z = HA.zh;
  const view = () => $('#view');
  const vi = () => S.settings.lang === 'vi';

  // [pinyin symbol, example char, example pinyin, Vietnamese tip, English tip]
  const INITIALS = [
    ['b', '爸', 'bà', 'Giống "p" nhẹ, không bật hơi (gần "b" nhưng môi không rung mạnh)', 'Unaspirated p, like "p" in "spin"'],
    ['p', '怕', 'pà', 'Như "p" nhưng bật mạnh luồng hơi ra (để tờ giấy trước miệng sẽ bay)', 'Aspirated p, like "p" in "pen"'],
    ['m', '妈', 'mā', 'Giống "m" tiếng Việt', 'Like "m"'],
    ['f', '发', 'fā', 'Giống "ph" tiếng Việt', 'Like "f"'],
    ['d', '大', 'dà', 'Giống "t" tiếng Việt, không bật hơi', 'Unaspirated t, like "t" in "stop"'],
    ['t', '他', 'tā', 'Giống "th" tiếng Việt (bật hơi)', 'Aspirated t, like "t" in "top"'],
    ['n', '你', 'nǐ', 'Giống "n"', 'Like "n"'],
    ['l', '来', 'lái', 'Giống "l"', 'Like "l"'],
    ['g', '哥', 'gē', 'Giống "c/k" tiếng Việt, không bật hơi', 'Unaspirated k, like "k" in "skin"'],
    ['k', '可', 'kě', 'Như "k" nhưng bật hơi mạnh (khác "kh" tiếng Việt)', 'Aspirated k, like "k" in "kite"'],
    ['h', '好', 'hǎo', 'Giữa "h" và "kh", hơi xát ở cuống lưỡi', 'Like "h", with friction at the back of the mouth'],
    ['j', '鸡', 'jī', 'Gần "ch" nhưng mặt lưỡi áp lên ngạc, không bật hơi', 'Like "j" in "jeep", tongue flat'],
    ['q', '七', 'qī', 'Như j nhưng bật hơi (gần "ch" bật hơi)', 'Like "ch" in "cheap", aspirated'],
    ['x', '西', 'xī', 'Gần "x" tiếng Việt, mặt lưỡi áp gần ngạc', 'Like "sh" in "sheep", tongue flat'],
    ['zh', '中', 'zhōng', 'Như "tr" tiếng Việt: uốn đầu lưỡi, không bật hơi', 'Like "j" in "jump" with the tongue curled back'],
    ['ch', '吃', 'chī', 'Như zh nhưng bật hơi mạnh', 'Like "ch" in "church" with the tongue curled back'],
    ['sh', '是', 'shì', 'Như "s" tiếng Việt miền Bắc đọc uốn lưỡi', 'Like "sh" with the tongue curled back'],
    ['r', '日', 'rì', 'Như "r" uốn lưỡi nhẹ, gần "gi" đọc rung nhẹ', 'Like "r" in "run" with the tongue curled back'],
    ['z', '在', 'zài', 'Như "ts" (chữ "ch" đầu lưỡi), không bật hơi', 'Like "ds" in "kids"'],
    ['c', '菜', 'cài', 'Như "ts" bật hơi mạnh', 'Like "ts" in "cats", aspirated'],
    ['s', '四', 'sì', 'Giống "x" tiếng Việt', 'Like "s"']
  ];
  const FINALS1 = [
    ['a', '啊', 'ā', 'Như "a"', 'Like "a" in "father"'],
    ['o', '波', 'bō', 'Như "ô" hơi kéo về "ua" (thường đi sau b p m f)', 'Like "aw", often after b p m f'],
    ['e', '饿', 'è', 'Giữa "ơ" và "ưa", miệng không tròn', 'Like "uh" with unrounded lips'],
    ['i', '一', 'yī', 'Như "i". Sau zh ch sh r z c s đọc thành âm "ư" ngắn', 'Like "ee"; after zh ch sh r z c s it is a buzzy "r/z" sound'],
    ['u', '五', 'wǔ', 'Như "u"', 'Like "oo"'],
    ['ü', '鱼', 'yú', 'Đặt lưỡi như "i" nhưng tròn môi như "u" (giống "uy" tròn môi)', 'Say "ee" with rounded lips (like French "u")'],
    ['ai', '爱', 'ài', 'Như "ai"', 'Like "eye"'],
    ['ei', '累', 'lèi', 'Như "ây"', 'Like "ay" in "say"'],
    ['ao', '好', 'hǎo', 'Như "ao"', 'Like "ow" in "cow"'],
    ['ou', '狗', 'gǒu', 'Như "âu"', 'Like "o" in "go"'],
    ['er', '二', 'èr', 'Như "ơ" rồi cong lưỡi lên', 'Like "are" with the tongue curled']
  ];
  const FINALS2 = [
    ['ia', '家', 'jiā', 'Như "i-a" đọc liền ("gia")', 'i + a'],
    ['ie', '谢', 'xiè', 'Như "iê"', 'Like "ye" in "yes"'],
    ['iao', '小', 'xiǎo', 'Như "i-ao" ("iêu" mở)', 'i + ao'],
    ['iu', '六', 'liù', 'Viết tắt của iou, đọc như "iêu"', 'Short for iou, like "yo"'],
    ['ua', '花', 'huā', 'Như "oa"', 'Like "wa"'],
    ['uo', '我', 'wǒ', 'Như "uô"', 'Like "wo"'],
    ['uai', '快', 'kuài', 'Như "oai"', 'Like "why"'],
    ['ui', '对', 'duì', 'Viết tắt của uei, đọc như "uây"', 'Short for uei, like "way"'],
    ['üe', '月', 'yuè', 'Như "uyê" tròn môi', 'ü + e']
  ];
  const FINALS3 = [
    ['an', '安', 'ān', 'Như "an"', 'Like "an" in "Ann" (open)'],
    ['en', '门', 'mén', 'Như "ân"', 'Like "un" in "under"'],
    ['ang', '忙', 'máng', 'Như "ang"', 'Like "ahng"'],
    ['eng', '冷', 'lěng', 'Như "âng"', 'Like "ung" in "lung"'],
    ['ong', '中', 'zhōng', 'Như "ung" (tròn môi)', 'Like "oong"'],
    ['ian', '天', 'tiān', 'Như "iên"', 'Like "yen"'],
    ['in', '心', 'xīn', 'Như "in"', 'Like "in"'],
    ['iang', '想', 'xiǎng', 'Như "i-ang"', 'i + ang'],
    ['ing', '星', 'xīng', 'Như "inh"', 'Like "ing"'],
    ['iong', '用', 'yòng', 'Như "i-ung" ("dung" tròn môi)', 'i + ong'],
    ['uan', '欢', 'huān', 'Như "oan"', 'Like "wan"'],
    ['un', '春', 'chūn', 'Viết tắt của uen, đọc như "uân"', 'Short for uen, like "won"'],
    ['uang', '黄', 'huáng', 'Như "oang"', 'Like "wahng"'],
    ['ueng', '翁', 'wēng', 'Như "uâng" (chỉ có dạng weng)', 'Only as weng'],
    ['üan', '远', 'yuǎn', 'Như "uyên"', 'ü + an'],
    ['ün', '云', 'yún', 'Như "uyn"', 'ü + n']
  ];
  const TONES = [
    ['1', '妈', 'mā', 'Thanh 1 (ˉ): cao và bằng, giữ giọng đều (cao hơn thanh ngang tiếng Việt)', 'Tone 1: high and level'],
    ['2', '麻', 'má', 'Thanh 2 (ˊ): đi lên từ trung lên cao, gần thanh sắc', 'Tone 2: rising, like asking "what?"'],
    ['3', '马', 'mǎ', 'Thanh 3 (ˇ): xuống thấp rồi lên, gần thanh hỏi. Trong câu thường chỉ đọc phần thấp', 'Tone 3: low dipping; in speech often just low'],
    ['4', '骂', 'mà', 'Thanh 4 (ˋ): rơi mạnh từ cao xuống thấp, dứt khoát, gần thanh huyền nhưng nhanh và mạnh', 'Tone 4: sharp falling'],
    ['5', '吗', 'ma', 'Thanh nhẹ: ngắn và nhẹ, không ghi dấu', 'Neutral tone: short and light, no mark']
  ];
  const RULES_PY = [
    ['Viết y, w khi không có thanh mẫu', 'y / w when there is no initial', 'i → yi, ia → ya, ie → ye, in → yin; u → wu, ua → wa, uo → wo; ü → yu', '一 yī, 也 yě, 五 wǔ, 我 wǒ, 鱼 yú'],
    ['Bỏ hai chấm của ü sau j, q, x, y', 'ü loses its dots after j q x y', 'jü → ju, qü → qu, xü → xu, yü → yu. Sau n, l vẫn giữ: nǚ, lǜ', '去 qù, 女 nǚ, 绿 lǜ'],
    ['Viết tắt iou, uei, uen', 'iou, uei, uen are shortened', 'liou → liu, duei → dui, chuen → chun', '六 liù, 对 duì, 春 chūn'],
    ['Vị trí dấu thanh', 'Where the tone mark goes', 'Ưu tiên a > o, e > i, u, ü. Với iu, ui đặt dấu trên nguyên âm sau', '好 hǎo, 多 duō, 六 liù, 对 duì'],
    ['Biến điệu thanh 3', 'Third-tone sandhi', 'Hai thanh 3 đi liền, thanh 3 đầu đọc thành thanh 2 (vẫn viết dấu thanh 3)', '你好 nǐ hǎo → ní hǎo; 很好 hěn hǎo → hén hǎo'],
    ['Biến điệu của 一 và 不', 'Tone changes of 一 and 不', '一 trước thanh 4 → yí, trước thanh 1/2/3 → yì. 不 trước thanh 4 → bú', '一个 yí ge, 一起 yìqǐ, 不是 bú shì'],
    ['Thanh nhẹ', 'Neutral tone', 'Trợ từ và âm tiết sau của nhiều từ đọc nhẹ, ngắn', '吗 ma, 的 de, 朋友 péngyou, 谢谢 xièxie'],
    ['Âm cuốn lưỡi (儿化)', 'Erhua', 'Thêm r vào cuối âm tiết, đọc cong lưỡi', '哪儿 nǎr, 一点儿 yìdiǎnr'],
    ['Dấu cách âm \'', 'The apostrophe', 'Dùng khi âm tiết sau bắt đầu bằng a, o, e để tránh đọc nhầm', '西安 Xī\'ān (khác 先 xiān)']
  ];
  const RULES_ZY = [
    ['Thứ tự ghép', 'Order', 'Thanh mẫu + (âm đệm ㄧ ㄨ ㄩ) + vận mẫu + dấu thanh', 'ㄋㄧˇ 你, ㄏㄠˇ 好, ㄒㄩㄝˊ 学'],
    ['Thanh 1 không ghi dấu', 'Tone 1 is unmarked', 'ˊ thanh 2, ˇ thanh 3, ˋ thanh 4, ˙ thanh nhẹ (đặt TRƯỚC)', 'ㄇㄚ 妈, ㄇㄚˊ 麻, ㄇㄚˇ 马, ㄇㄚˋ 骂, ˙ㄇㄚ 吗'],
    ['ㄓ ㄔ ㄕ ㄖ ㄗ ㄘ ㄙ đứng một mình', 'Standalone ㄓ ㄔ ㄕ ㄖ ㄗ ㄘ ㄙ', 'zhi chi shi ri zi ci si chỉ viết một ký hiệu, không thêm ㄧ', '是 ㄕˋ, 吃 ㄔ, 四 ㄙˋ'],
    ['Viết dọc', 'Vertical writing', 'Ở Đài Loan zhuyin thường viết dọc bên phải chữ Hán, dấu thanh đặt bên phải ký hiệu cuối', '中 ㄓㄨㄥ'],
    ['Biến điệu', 'Tone sandhi', 'Giống pinyin: hai thanh 3 liền nhau thì đầu đọc thành thanh 2; 一, 不 đổi thanh', '你好 ㄋㄧˇ ㄏㄠˇ → ní hǎo']
  ];

  const zy = (py) => Z.toZhuyin(py);
  const mode = () => (S.settings.phon === 'zhuyin' ? 'zhuyin' : 'pinyin');
  const ZF_ONLY = { a: 'ㄚ', o: 'ㄛ', e: 'ㄜ', ê: 'ㄝ', ai: 'ㄞ', ei: 'ㄟ', ao: 'ㄠ', ou: 'ㄡ', an: 'ㄢ', en: 'ㄣ', ang: 'ㄤ', eng: 'ㄥ', er: 'ㄦ', i: 'ㄧ', u: 'ㄨ', ü: 'ㄩ', ia: 'ㄧㄚ', ie: 'ㄧㄝ', iao: 'ㄧㄠ', iu: 'ㄧㄡ', ua: 'ㄨㄚ', uo: 'ㄨㄛ', uai: 'ㄨㄞ', ui: 'ㄨㄟ', üe: 'ㄩㄝ', ian: 'ㄧㄢ', in: 'ㄧㄣ', iang: 'ㄧㄤ', ing: 'ㄧㄥ', iong: 'ㄩㄥ', uan: 'ㄨㄢ', un: 'ㄨㄣ', uang: 'ㄨㄤ', ueng: 'ㄨㄥ', üan: 'ㄩㄢ', ün: 'ㄩㄣ', ong: 'ㄨㄥ' };
  const ZI_ONLY = { b: 'ㄅ', p: 'ㄆ', m: 'ㄇ', f: 'ㄈ', d: 'ㄉ', t: 'ㄊ', n: 'ㄋ', l: 'ㄌ', g: 'ㄍ', k: 'ㄎ', h: 'ㄏ', j: 'ㄐ', q: 'ㄑ', x: 'ㄒ', zh: 'ㄓ', ch: 'ㄔ', sh: 'ㄕ', r: 'ㄖ', z: 'ㄗ', c: 'ㄘ', s: 'ㄙ' };
  const symbolOf = (item, kind) => {
    if (kind === 'tone') return mode() === 'pinyin' ? ['ā', 'á', 'ǎ', 'à', 'a'][+item[0] - 1] : ['ˉ', 'ˊ', 'ˇ', 'ˋ', '˙'][+item[0] - 1];
    if (mode() === 'pinyin') return item[0];
    return (kind === 'ini' ? ZI_ONLY : ZF_ONLY)[item[0]] || item[0];
  };
  const otherOf = (item, kind) => {
    if (kind === 'tone') return mode() === 'pinyin' ? ['ˉ', 'ˊ', 'ˇ', 'ˋ', '˙'][+item[0] - 1] : 'Thanh ' + item[0];
    return mode() === 'pinyin' ? (kind === 'ini' ? ZI_ONLY : ZF_ONLY)[item[0]] || '' : item[0];
  };
  const exPhon = (py) => (mode() === 'zhuyin' ? zy(py) : py);
  // How each letter itself is read (the "alphabet" sound: b → bō, ㄅ → ㄅㄛ, a → ā …)
  // Initials are read by their letter name in the classroom chant, all level tone: bo po mo fo, de te ne le, ge ke he, ji qi xi, zhi chi shi ri, zi ci si.
  // The recorded files are made from the Zhuyin symbol itself (the zh-TW voice reads ㄉ as "de", not 得 dé / 特 tè); SAY_CHAR is for the device voice fallback.
  const NAME = { b: 'ㄅ', p: 'ㄆ', m: 'ㄇ', f: 'ㄈ', d: 'ㄉ', t: 'ㄊ', n: 'ㄋ', l: 'ㄌ', g: 'ㄍ', k: 'ㄎ', h: 'ㄏ', j: 'ㄐ', q: 'ㄑ', x: 'ㄒ', zh: 'ㄓ', ch: 'ㄔ', sh: 'ㄕ', r: 'ㄖ', z: 'ㄗ', c: 'ㄘ', s: 'ㄙ',
    a: 'ㄚ', o: 'ㄛ', e: 'ㄜ', i: 'ㄧ', u: 'ㄨ', ü: 'ㄩ', ai: 'ㄞ', ei: 'ㄟ', ao: 'ㄠ', ou: 'ㄡ', er: 'ㄦ', ia: 'ㄧㄚ', ie: 'ㄧㄝ', iao: 'ㄧㄠ', iu: 'ㄧㄡ', ua: 'ㄨㄚ', uo: 'ㄨㄛ', uai: 'ㄨㄞ', ui: 'ㄨㄟ', üe: 'ㄩㄝ',
    an: 'ㄢ', en: 'ㄣ', ang: 'ㄤ', eng: 'ㄥ', ong: 'ㄨㄥ', ian: 'ㄧㄢ', in: 'ㄧㄣ', iang: 'ㄧㄤ', ing: 'ㄧㄥ', iong: 'ㄩㄥ', uan: 'ㄨㄢ', un: 'ㄨㄣ', uang: 'ㄨㄤ', ueng: 'ㄨㄥ', üan: 'ㄩㄢ', ün: 'ㄩㄣ' };
  const SAY_CHAR = { 'ㄅ': '玻', 'ㄆ': '坡', 'ㄇ': '摸', 'ㄈ': '佛', 'ㄉ': '得', 'ㄊ': '特', 'ㄋ': '訥', 'ㄌ': '勒', 'ㄍ': '哥', 'ㄎ': '科', 'ㄏ': '喝', 'ㄐ': '基', 'ㄑ': '欺', 'ㄒ': '希', 'ㄓ': '知', 'ㄔ': '吃', 'ㄕ': '詩', 'ㄖ': '日', 'ㄗ': '資', 'ㄘ': '雌', 'ㄙ': '思', 'ㄚ': '啊', 'ㄛ': '喔', 'ㄜ': '鵝', 'ㄧ': '衣', 'ㄨ': '烏', 'ㄩ': '迂', 'ㄞ': '哀', 'ㄠ': '熬', 'ㄡ': '歐', 'ㄢ': '安', 'ㄣ': '恩', 'ㄤ': '昂', 'ㄦ': '兒', 'ㄧㄚ': '鴨', 'ㄧㄝ': '耶', 'ㄧㄠ': '腰', 'ㄧㄡ': '優', 'ㄨㄚ': '蛙', 'ㄨㄛ': '窩', 'ㄨㄞ': '歪', 'ㄨㄟ': '威', 'ㄩㄝ': '約', 'ㄧㄢ': '煙', 'ㄧㄣ': '因', 'ㄧㄤ': '央', 'ㄧㄥ': '英', 'ㄩㄥ': '雍', 'ㄨㄢ': '彎', 'ㄨㄣ': '溫', 'ㄨㄤ': '汪', 'ㄨㄥ': '翁', 'ㄩㄢ': '冤', 'ㄩㄣ': '暈' };
  HA.courseNames = NAME;
  // recorded audio (tools/make-course-audio.py): data/audio/course/<utf-8 hex>.mp3, device voice as fallback
  const hex = (s) => Array.from(new TextEncoder().encode(s)).map((b) => b.toString(16).padStart(2, '0')).join('');
  function say(list, i, rate) {
    i = i || 0;
    if (i >= list.length) return;
    const txt = list[i];
    const next = () => setTimeout(() => say(list, i + 1, rate), 350);
    Z.playFile('data/audio/course/' + hex(txt) + '.mp3', { rate, onend: next, onerror: () => { Z.speak(SAY_CHAR[txt] || txt, { rate: rate || 0.75 }); } });
  }
  const sayItem = (it, kind, rate) => say(kind !== 'tone' && NAME[it[0]] ? [NAME[it[0]]] : [it[1]], 0, rate);

  // Every Mandarin syllable, by initial ('' = no initial). Audio: data/audio/syl/<syllable><tone>.mp3 (tools/make-course-audio.py, read from Zhuyin + tone mark)
  const SYL = {
    '': 'a o e ai ei ao ou an en ang eng er yi ya ye yao you yan yin yang ying yong wu wa wo wai wei wan wen wang weng yu yue yuan yun',
    b: 'ba bo bai bei bao ban ben bang beng bi bie biao bian bin bing bu',
    p: 'pa po pai pei pao pou pan pen pang peng pi pie piao pian pin ping pu',
    m: 'ma mo me mai mei mao mou man men mang meng mi mie miao miu mian min ming mu',
    f: 'fa fo fei fou fan fen fang feng fu',
    d: 'da de dai dei dao dou dan den dang deng dong di die diao diu dian ding du duo dui duan dun',
    t: 'ta te tai tao tou tan tang teng tong ti tie tiao tian ting tu tuo tui tuan tun',
    n: 'na ne nai nei nao nou nan nen nang neng nong ni nie niao niu nian nin niang ning nu nuo nuan nü nüe',
    l: 'la le lai lei lao lou lan lang leng long li lia lie liao liu lian lin liang ling lu luo luan lun lü lüe',
    g: 'ga ge gai gei gao gou gan gen gang geng gong gu gua guo guai gui guan gun guang',
    k: 'ka ke kai kao kou kan ken kang keng kong ku kua kuo kuai kui kuan kun kuang',
    h: 'ha he hai hei hao hou han hen hang heng hong hu hua huo huai hui huan hun huang',
    j: 'ji jia jie jiao jiu jian jin jiang jing jiong ju jue juan jun',
    q: 'qi qia qie qiao qiu qian qin qiang qing qiong qu que quan qun',
    x: 'xi xia xie xiao xiu xian xin xiang xing xiong xu xue xuan xun',
    zh: 'zha zhe zhi zhai zhei zhao zhou zhan zhen zhang zheng zhong zhu zhua zhuo zhuai zhui zhuan zhun zhuang',
    ch: 'cha che chi chai chao chou chan chen chang cheng chong chu chua chuo chuai chui chuan chun chuang',
    sh: 'sha she shi shai shei shao shou shan shen shang sheng shu shua shuo shuai shui shuan shun shuang',
    r: 're ri rao rou ran ren rang reng rong ru rua ruo rui ruan run',
    z: 'za ze zi zai zei zao zou zan zen zang zeng zong zu zuo zui zuan zun',
    c: 'ca ce ci cai cao cou can cen cang ceng cong cu cuo cui cuan cun',
    s: 'sa se si sai sao sou san sen sang seng song su suo sui suan sun'
  };
  const SYL_COUNT = Object.values(SYL).reduce((n, v) => n + v.split(' ').length, 0);
  const MARKS = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', ü: 'ǖǘǚǜ' };
  // put the tone mark on the right vowel: a / e / o first, else the last of i u ü (liù, duì)
  function toned(syl, tone) {
    if (tone < 1 || tone > 4) return syl;
    let k = syl.search(/[aeo]/);
    if (k < 0) { const m = [...syl].map((ch, i) => ('iuü'.includes(ch) ? i : -1)).filter((i) => i >= 0); k = m[m.length - 1]; }
        return syl.slice(0, k) + MARKS[syl[k]][tone - 1] + syl.slice(k + 1);
  }
  const sylFile = (syl, tone) => 'data/audio/syl/' + syl.replace('ü', 'v') + tone + '.mp3';
  function playSyl(syl, tone, onend) {
    Z.playFile(sylFile(syl, tone), { onend, onerror: () => { Z.speak(Z.toZhuyin ? toned(syl, tone) : syl, { rate: 0.75 }); onend && setTimeout(onend, 900); } });
  }
  function playTones(syl) { let k = 1; const go = () => { if (k > 4) return; const tn = k++; HA.ui.$$('[data-tone]').forEach((b) => b.classList.toggle('on', +b.dataset.tone === tn)); playSyl(syl, tn, () => setTimeout(go, 300)); }; go(); }

  const UNITS = [
    { id: 'tones', icon: '🎵', kind: 'tone', items: TONES, vi: 'Thanh điệu', en: 'Tones', zyvi: 'Dấu thanh', zyen: 'Tone marks' },
    { id: 'initials', icon: '🅱️', kind: 'ini', items: INITIALS, vi: 'Thanh mẫu (phụ âm đầu)', en: 'Initials', zyvi: 'Thanh mẫu ㄅㄆㄇㄈ', zyen: 'Initials ㄅㄆㄇㄈ' },
    { id: 'finals1', icon: '🅰️', kind: 'fin', items: FINALS1, vi: 'Vận mẫu đơn & kép', en: 'Simple finals', zyvi: 'Vận mẫu ㄚㄛㄜ & âm đệm ㄧㄨㄩ', zyen: 'Finals ㄚㄛㄜ & medials ㄧㄨㄩ' },
    { id: 'finals2', icon: '🔗', kind: 'fin', items: FINALS2, vi: 'Vận mẫu ghép với i, u, ü', en: 'Compound finals', zyvi: 'Ghép âm đệm + vận', zyen: 'Medial + final' },
    { id: 'finals3', icon: '👃', kind: 'fin', items: FINALS3, vi: 'Vận mẫu mũi (-n, -ng)', en: 'Nasal finals', zyvi: 'Vận mũi ㄢㄣㄤㄥ', zyen: 'Nasal finals ㄢㄣㄤㄥ' },
    { id: 'combine', icon: '🧩', kind: 'syl', vi: 'Ghép âm đầu + âm đuôi + thanh điệu', en: 'Combine initials, finals & tones', zyvi: 'Ghép thanh mẫu + vận mẫu + dấu thanh', zyen: 'Combine initials, finals & tones' },
    { id: 'rules', icon: '📏', kind: 'rule', vi: 'Quy tắc viết & biến điệu', en: 'Spelling & tone rules', zyvi: 'Quy tắc ghép & biến điệu', zyen: 'Combining & tone rules' }
  ];
  const unitName = (u) => (mode() === 'zhuyin' ? (vi() ? u.zyvi : u.zyen) : vi() ? u.vi : u.en);
  const done = (id) => (S.data.course || {})[mode() + ':' + id];

  /* ---------- Path ---------- */
  HA.route(/^\/learn$/, async function () {
    const subs = HA.config.subjects.filter((s) => s.id !== 'other');
    view().innerHTML =
      '<div class="page-head"><div><h1>🧭 ' + t('navLearn') + '</h1><p class="muted">' + t('learnIntro') + '</p></div></div>' +
      '<a class="pl-cta" href="#/placement">' + HA.icon('target') + '<span><b>' + t('stTest') + '</b><small>' + t('plCtaD') + '</small></span><span>›</span></a>' +
      '<div class="chips-row mb">' + subs.map((s) => '<span class="chip big ' + (s.id === 'zh' ? 'on' : 'soon') + '">' + s.icon + ' ' + esc(HA.subjectName(s)) + (s.id === 'zh' ? '' : ' · ' + t('comingSoon')) + '</span>').join('') + '</div>' +
      '<section class="unit-block"><div class="ub-head"><div><small>' + t('part') + ' 1</small><h2>🔤 ' + t('readPhonetic') + '</h2><p class="small">' + t('readPhoneticD') + '</p></div>' +
      '<div class="seg" id="modeSeg"><button data-v="pinyin" class="' + (mode() === 'pinyin' ? 'on' : '') + '">Pinyin<br><small>hàn yǔ</small></button><button data-v="zhuyin" class="' + (mode() === 'zhuyin' ? 'on' : '') + '">Zhuyin 注音<br><small>ㄏㄢˋ ㄩˇ</small></button></div></div>' +
      '<a class="sc-open" href="#/learn/sounds"><span class="sc-open-ic">' + HA.icon('headphones') + '</span><span><b>' + t('scOpen') + '</b><small>' + t('scOpenD') + '</small></span><span class="sc-open-tiles"><i>' + (mode() === 'zhuyin' ? 'ㄅ' : 'b') + '</i><i>' + (mode() === 'zhuyin' ? 'ㄆ' : 'p') + '</i><i>' + (mode() === 'zhuyin' ? 'ㄇ' : 'm') + '</i></span></a>' +
      '<details class="sc-more"><summary>' + t('scDetail') + '</summary><div class="unit-list">' + UNITS.map((u, i) => '<a class="unit-item ' + (done(u.id) != null ? 'done' : '') + '" href="#/learn/unit/' + u.id + '"><span class="ui-n">' + (done(u.id) != null ? '✓' : i + 1) + '</span><span class="ui-icon">' + u.icon + '</span><span class="ui-text"><b>' + esc(unitName(u)) + '</b><small>' + (u.items ? u.items.length + ' ' + t('items') : u.kind === 'syl' ? SYL_COUNT + ' ' + t('syllables') : t('rulesLabel')) + (done(u.id) != null ? ' · ' + t('best') + ' ' + done(u.id) + '%' : '') + '</small></span><span>›</span></a>').join('') +
      '<a class="unit-item practice" href="#/learn/practice/all"><span class="ui-n">★</span><span class="ui-icon">🎯</span><span class="ui-text"><b>' + t('practiceAll') + '</b><small>' + t('practiceAllD') + '</small></span><span>›</span></a></div></details></section>' +
      [[2, '📘', 'part2'], [3, '📗', 'part3'], [4, '📚', 'part4']].map(([n, i, k]) => '<section class="unit-block locked"><div class="ub-head"><div><small>' + t('part') + ' ' + n + '</small><h2>' + i + ' ' + t(k) + '</h2><p class="small muted">⏳ ' + t('updatingSoon') + '</p></div></div></section>').join('');
    $('#modeSeg').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; S.settings.phon = b.dataset.v; HA.saveSettings(); HA.refresh(); };
  });

  /* ---------- Unit ---------- */
  HA.route(/^\/learn\/unit\/(\w+)$/, function (id) {
    const u = UNITS.find((x) => x.id === id);
    if (!u) { location.hash = '#/learn'; return; }
    const idx = UNITS.indexOf(u);
    let body;
    if (u.kind === 'rule') {
      const rules = mode() === 'zhuyin' ? RULES_ZY : RULES_PY;
      body = '<div class="rule-list">' + rules.map((r, i) => '<div class="card rule"><div class="g-num">' + (i + 1) + '</div><h3>' + esc(vi() ? r[0] : r[1]) + '</h3><p>' + esc(r[2]) + '</p><div class="rule-ex zh" data-speak="' + esc(r[3].replace(/[a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü'→\s,，;()ㄅ-ㄩˉˊˇˋ˙]+/g, '，')) + '">🔊 ' + esc(r[3]) + '</div></div>').join('') + '</div>';
    } else if (u.kind === 'syl') {
      const ini = Object.keys(SYL);
      const iniLabel = (k) => (k ? (mode() === 'zhuyin' ? ZI_ONLY[k] : k) : '∅');
      body = '<div class="card syl-play" id="sylPlay"></div>' +
        '<div class="card"><h3>1. ' + t('pickInitial') + '</h3><div class="syl-ini">' + ini.map((k) => '<button class="syl-i' + (k === 'b' ? ' on' : '') + '" data-ini="' + k + '"><span class="' + (mode() === 'zhuyin' && k ? 'zy' : '') + '">' + esc(iniLabel(k)) + '</span></button>').join('') + '</div>' +
        '<h3 class="mt">2. ' + t('pickSyllable') + '</h3><div class="syl-grid" id="sylGrid"></div></div>';
    } else {
      body = '<div class="sym-grid">' + u.items.map((it, k) => '<button class="sym-card" data-item="' + k + '"><span class="sym ' + (mode() === 'zhuyin' ? 'zy' : '') + '">' + esc(symbolOf(it, u.kind)) + '</span><span class="sym-other">' + esc(otherOf(it, u.kind)) + '</span>' +
        '<span class="sym-ex"><b class="zh">' + esc(Z.disp(it[1])) + '</b> ' + esc(exPhon(it[2])) + (u.kind !== 'tone' ? ' <span class="ex-say" data-ex="' + k + '" title="🔊">🔊</span>' : '') + '</span><span class="sym-tip">' + esc(vi() ? it[3] : it[4]) + '</span></button>').join('') + '</div>';
    }
    view().innerHTML = '<a class="back" href="#/learn">← ' + t('navLearn') + '</a>' +
      '<div class="lesson-head" style="--c:#1cb0f6"><div class="lh-main"><span class="lh-emoji">' + u.icon + '</span><div><small>' + t('part') + ' 1 · ' + (mode() === 'zhuyin' ? 'Zhuyin' : 'Pinyin') + ' · ' + (idx + 1) + '/' + UNITS.length + '</small><h1>' + esc(unitName(u)) + '</h1><p>' + t(u.kind === 'syl' ? 'sylHint' : 'tapToHear') + '</p></div></div></div>' +
      body +
      '<div class="row center mt wrap">' + (u.items ? '<a class="btn green lg" href="#/learn/practice/' + u.id + '">🎯 ' + t('practiceUnit') + '</a>' : u.kind === 'rule' ? '<button class="btn green lg" id="markRules">✓ ' + t('completed') + '</button>' : '') +
      (UNITS[idx + 1] ? '<a class="btn ghost lg" href="#/learn/unit/' + UNITS[idx + 1].id + '">' + t('next') + ' →</a>' : '') + '</div>';
    if (u.kind === 'syl') {
      const showSyl = (syl) => {
        HA.ui.$$('.syl-b').forEach((b) => b.classList.toggle('on', b.dataset.syl === syl));
        $('#sylPlay').innerHTML = '<div class="syl-big">' + esc(mode() === 'zhuyin' ? zy(syl) : syl) + '</div><p class="muted small center">' + t('tapTone') + '</p>' +
          '<div class="syl-tones">' + [1, 2, 3, 4].map((tn) => '<button class="syl-t" data-tone="' + tn + '"><b>' + esc(mode() === 'zhuyin' ? zy(toned(syl, tn)) : toned(syl, tn)) + '</b><small>' + t('toneN').replace('{n}', tn) + '</small></button>').join('') + '</div>' +
          '<div class="syl-all"><button class="btn blue" id="allTones">🔊 ' + t('readFourTones') + '</button></div>';
        $('#sylPlay').dataset.cur = syl;
      };
      const showIni = (k) => {
        HA.ui.$$('.syl-i').forEach((b) => b.classList.toggle('on', b.dataset.ini === k));
        $('#sylGrid').innerHTML = SYL[k].split(' ').map((x) => '<button class="syl-b" data-syl="' + x + '"><span class="' + (mode() === 'zhuyin' ? 'zy' : '') + '">' + esc(mode() === 'zhuyin' ? zy(x) : x) + '</span></button>').join('');
        showSyl(SYL[k].split(' ')[0]);
      };
      showIni('b');
      view().onclick = (e) => {
        const i = e.target.closest('[data-ini]'); if (i) { showIni(i.dataset.ini); if (i.dataset.ini) say([NAME[i.dataset.ini]]); return; }
        const b = e.target.closest('[data-syl]'); if (b) { showSyl(b.dataset.syl); playSyl(b.dataset.syl, 1); const r = $('#sylPlay').getBoundingClientRect(); if (r.top < 60) $('#sylPlay').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
        const tb = e.target.closest('[data-tone]'); if (tb) { HA.ui.$$('[data-tone]').forEach((x) => x.classList.toggle('on', x === tb)); playSyl($('#sylPlay').dataset.cur, +tb.dataset.tone); return; }
        if (e.target.closest('#allTones')) { playTones($('#sylPlay').dataset.cur); mark('combine', 100); }
      };
      return;
    }
    view().onclick = (e) => {
      const ex = e.target.closest('[data-ex]'); if (ex && u.kind !== 'tone') { say([u.items[+ex.dataset.ex][1]]); return; }
      const it = e.target.closest('[data-item]'); if (it) { sayItem(u.items[+it.dataset.item], u.kind); return; }
      const sp = e.target.closest('[data-speak]'); if (sp) say([sp.dataset.speak]);
      if (e.target.id === 'markRules') { mark('rules', 100); HA.ui.toast(t('completed'), 'good'); location.hash = '#/learn'; }
    };
  });
  function mark(id, score) {
    S.data.course = S.data.course || {};
    const k = mode() + ':' + id;
    S.data.course[k] = Math.max(S.data.course[k] || 0, score);
    HA.saveData();
  }

  /* ---------- Practice: listen & pick the symbol ---------- */
  HA.route(/^\/learn\/practice\/(\w+)$/, function (id) {
    const units = id === 'all' ? UNITS.filter((u) => u.items) : UNITS.filter((u) => u.id === id && u.items);
    if (!units.length) { location.hash = '#/learn'; return; }
    const pool = units.flatMap((u) => u.items.map((it) => ({ it, kind: u.kind, unit: u })));
    const qs = pick(pool, Math.min(10, pool.length));
    let i = 0, right = 0;
    view().innerHTML = '<a class="back" href="#/learn">← ' + t('navLearn') + '</a><h2>🎯 ' + (id === 'all' ? t('practiceAll') : esc(unitName(units[0]))) + '</h2><div id="pq" class="card"></div>';
    const box = $('#pq');
    const ask = () => {
      if (i >= qs.length) {
        const sc = Math.round((right / qs.length) * 100);
        units.forEach((u) => mark(u.id, sc));
        box.innerHTML = '<div class="center"><div class="emoji-big">' + (sc >= 80 ? '🎉' : '💪') + '</div><h2>' + right + ' / ' + qs.length + '</h2><div class="row center"><button class="btn green" id="again">🔁 ' + t('retry') + '</button><a class="btn ghost" href="#/learn">' + t('navLearn') + '</a></div></div>';
        $('#again').onclick = () => HA.dispatch(true);
        return;
      }
      const q = qs[i];
      const same = pool.filter((x) => x.kind === q.kind && x.it[0] !== q.it[0]);
      const opts = shuffle([q].concat(pick(same, 3)));
      box.innerHTML = '<div class="muted center">' + (i + 1) + ' / ' + qs.length + '</div><p class="center">' + t('listenPick') + '</p>' +
        '<div class="p-prompt"><button class="btn purple xl" id="pl">🔊</button><button class="btn ghost" id="slow">🐢</button></div>' +
        '<div class="p-opts four">' + opts.map((o, k) => '<button class="p-opt sym-opt" data-k="' + k + '"><span class="sym ' + (mode() === 'zhuyin' ? 'zy' : '') + '">' + esc(symbolOf(o.it, o.kind)) + '</span></button>').join('') + '</div>';
      const play = (r) => sayItem(q.it, q.kind, r);
      $('#pl').onclick = () => play(); $('#slow').onclick = () => play(0.5);
      setTimeout(play, 250);
      $('.p-opts', box).onclick = (e) => {
        const b = e.target.closest('.p-opt'); if (!b || b.disabled) return;
        const ok = opts[+b.dataset.k] === q; if (ok) right++;
        $$('.p-opt', box).forEach((x, k) => { x.disabled = true; if (opts[k] === q) { x.classList.add('right'); x.insertAdjacentHTML('beforeend', '<small class="py">' + esc(Z.disp(q.it[1])) + ' ' + esc(exPhon(q.it[2])) + '</small>'); } });
        if (!ok) b.classList.add('wrong');
        HA.games.beep(ok); i++; setTimeout(ask, ok ? 900 : 1700);
      };
    };
    ask();
  });

  /* ---------- Sound chart: only sounds. Tap a tile to hear it; a bar under each tile shows practice;
     "Learn to read" quizzes the weakest sounds first. Pinyin or Zhuyin (ㄅㄆㄇㄈ). ---------- */
  Object.assign(HA.t.raw, {
    scTitle: ['Cùng học phát âm tiếng Trung', 'Learn the sounds of Chinese', '一起学中文发音', '一起學中文發音', '中国語の発音を学ぼう'],
    scSub: ['Chạm vào từng ô để nghe. Thanh dưới mỗi ô là mức đã luyện.', 'Tap a tile to hear it. The bar shows how well you know it.', '点每个格子听发音，下方长条是练习程度。', '點每個格子聽發音，下方長條是練習程度。', 'タップで再生。バーは習熟度。'],
    scPractice: ['Học đọc phiên âm', 'Practice reading', '练习认读', '練習認讀', '読みを練習'],
    scTones: ['Thanh điệu', 'Tones', '声调', '聲調', '声調'],
    scTonesD: ['Mỗi âm tiết có 4 thanh và 1 thanh nhẹ', 'Each syllable has 4 tones plus a neutral tone', '每个音节有四个声调和轻声', '每個音節有四個聲調和輕聲', '4つの声調と軽声'],
    scIni: ['Âm đầu', 'Initials', '声母', '聲母', '声母'],
    scIniD: ['Âm mở đầu của một âm tiết', 'The sound that starts a syllable', '音节开头的音', '音節開頭的音', '音節の最初の音'],
    scFin1: ['Vận mẫu đơn', 'Simple finals', '单韵母', '單韻母', '単母音'],
    scFin1D: ['6 nguyên âm cơ bản', 'The 6 basic vowels', '6 个基本元音', '6 個基本元音', '基本の6母音'],
    scFin2: ['Vận mẫu kép', 'Compound finals', '复韵母', '複韻母', '複合母音'],
    scFin2D: ['Hai, ba nguyên âm ghép lại. iu = iou, ui = uei khi có thanh mẫu đứng trước', 'Vowel combinations. iu = iou, ui = uei after an initial', '两三个元音组合。iu＝iou，ui＝uei', '兩三個元音組合。iu＝iou，ui＝uei', '母音の組み合わせ'],
    scFin3: ['Vận mẫu mũi', 'Nasal finals', '鼻韵母', '鼻韻母', '鼻音'],
    scFin3D: ['Kết thúc bằng -n hoặc -ng. un = uen khi có thanh mẫu đứng trước', 'Ending in -n or -ng. un = uen after an initial', '以 -n 或 -ng 结尾。un＝uen', '以 -n 或 -ng 結尾。un＝uen', '-n / -ng で終わる'],
    scFin4: ['Vận mẫu cuốn lưỡi', 'Retroflex final', '卷舌韵母', '捲舌韻母', 'そり舌'],
    scFin4D: ['Cong đầu lưỡi lên khi đọc', 'Curl the tongue tip up', '舌尖上卷', '舌尖上捲', '舌先を反らせる'],
    scFin: ['Âm cuối', 'Finals', '韵母', '韻母', '韻母'],
    scFinD: ['Phần vần của một âm tiết', 'The rhyme part of a syllable', '音节的韵', '音節的韻', '音節の韻'],
    scZyMed: ['Âm đệm & vận mẫu', 'Medials & finals', '介音与韵母', '介音與韻母', '介音と韻母'],
    scZyMedD: ['16 ký hiệu vần cơ bản', 'The 16 basic rhyme symbols', '16 个基本韵符', '16 個基本韻符', '16の基本韻符'],
    scZyComb: ['Vần ghép', 'Combined finals', '结合韵', '結合韻', '結合韻'],
    scZyCombD: ['Âm đệm ㄧ ㄨ ㄩ ghép với vận', 'ㄧ ㄨ ㄩ joined with a final', 'ㄧ ㄨ ㄩ 与韵母结合', 'ㄧ ㄨ ㄩ 與韻母結合', 'ㄧㄨㄩ＋韻'],
    scTone: ['thanh', 'tone', '声', '聲', '声'], scNeutral: ['thanh nhẹ', 'neutral', '轻声', '輕聲', '軽声'],
    scExample: ['Ví dụ', 'Example', '例子', '例子', '例'],
    scListen: ['Nghe rồi chọn ô đúng', 'Listen and pick the right tile', '听音选出正确的格子', '聽音選出正確的格子', '聞いて正しいものを選ぶ'],
    scReplay: ['Nghe lại', 'Replay', '再听一次', '再聽一次', 'もう一度'],
    scResult: ['Đúng {n} / {t} câu', '{n} / {t} correct', '答对 {n} / {t} 题', '答對 {n} / {t} 題', '{t}問中{n}問正解'],
    scAgain: ['Luyện tiếp', 'Practice more', '继续练习', '繼續練習', 'もっと練習'],
    scClose: ['Xong', 'Done', '完成', '完成', '完了'],
    scDetail: ['Bài giảng chi tiết (cách đọc, quy tắc, ghép âm)', 'Detailed lessons (tips, rules, combining)', '详细课程（发音要领、规则、拼读）', '詳細課程（發音要領、規則、拼讀）', '詳しいレッスン'],
    scOpen: ['Mở bảng phát âm', 'Open the sound chart', '打开发音表', '打開發音表', '発音表を開く'],
    scReadTry: ['Đọc thử & chấm điểm', 'Say it & get scored', '跟读评分', '跟讀評分', '発音チェック'],
    scSavedOk: ['Đã lưu phát âm mới', 'Sound saved', '已储存新发音', '已儲存新發音', '保存しました'],
    scEditBtn: ['Chỉnh phát âm', 'Edit sounds', '编辑发音', '編輯發音', '発音を編集'],
    scEditOn: ['Đang chỉnh — bấm để thoát', 'Editing — tap to exit', '编辑中——点此退出', '編輯中——點此退出', '編集中'],
    scEditHint: ['Chạm vào ô cần chỉnh để ghi âm hoặc tải file', 'Tap a tile to record or upload its sound', '点格子录音或上传', '點格子錄音或上傳', 'タイルをタップして録音'],
    scEditTitle: ['Chỉnh phát âm', 'Edit sound', '编辑发音', '編輯發音', '発音を編集'],
    scCustom: ['đang dùng bản ghi riêng', 'custom recording', '使用自订录音', '使用自訂錄音', 'カスタム音声'],
    scDefault: ['đang dùng âm mặc định', 'built-in sound', '使用预设发音', '使用預設發音', '標準音声'],
    scPlayCur: ['Nghe hiện tại', 'Play current', '播放目前', '播放目前', '現在の音'],
    scPlayDef: ['Nghe âm mặc định', 'Play built-in', '播放预设', '播放預設', '標準の音'],
    scRecHint: ['Bấm micro để ghi âm, bấm lần nữa để dừng (tối đa 6 giây)', 'Tap the mic to record, tap again to stop (max 6 s)', '点麦克风录音，再点停止（最长 6 秒）', '點麥克風錄音，再點停止（最長 6 秒）', 'マイクで録音（最大6秒）'],
    scRecording: ['Đang ghi âm… bấm để dừng', 'Recording… tap to stop', '录音中…点击停止', '錄音中…點擊停止', '録音中…'],
    scRecDone: ['Đã ghi xong — nghe thử rồi bấm Lưu', 'Recorded — listen, then Save', '录好了——试听后按储存', '錄好了——試聽後按儲存', '録音完了'],
    scUpload: ['Tải file âm thanh (mp3, m4a, wav)', 'Upload an audio file (mp3, m4a, wav)', '上传音频（mp3、m4a、wav）', '上傳音檔（mp3、m4a、wav）', '音声ファイルをアップロード'],
    scPlayNew: ['Nghe bản mới', 'Play new', '播放新录音', '播放新錄音', '新しい音'],
    scReset: ['Dùng lại âm mặc định', 'Use the built-in sound', '恢复预设发音', '恢復預設發音', '標準に戻す'],
    scResetQ: ['Xoá bản ghi riêng và dùng lại âm mặc định?', 'Remove the custom recording?', '删除自订录音并恢复预设？', '刪除自訂錄音並恢復預設？', 'カスタム音声を削除？'],
    scResetDone: ['Đã dùng lại âm mặc định', 'Back to the built-in sound', '已恢复预设', '已恢復預設', '標準に戻しました'],
    scTooBig: ['File quá lớn (tối đa 500 KB)', 'File too large (max 500 KB)', '文件过大（最大 500 KB）', '檔案過大（最大 500 KB）', 'ファイルが大きすぎます'],
    scNoMic: ['Không mở được micro — hãy cho phép trình duyệt dùng micro', 'Microphone unavailable — allow mic access', '无法使用麦克风', '無法使用麥克風', 'マイクを使えません'],
    scOpenD: ['Thanh điệu, âm đầu, âm cuối — chạm để nghe, luyện nghe chọn âm', 'Tones, initials, finals — tap to hear, then practise', '声调、声母、韵母——点击收听并练习', '聲調、聲母、韻母——點擊收聽並練習', '声調・声母・韻母をタップで再生'],
  });
  const EXTRA = { ê: ['ê', '欸', 'ê', 'Như "ê" tiếng Việt (ít dùng một mình)', 'Like "e" in "bet"'] };
  const ALLF = FINALS1.concat(FINALS2, FINALS3);
  const info = (k) => INITIALS.find((x) => x[0] === k) || ALLF.find((x) => x[0] === k) || EXTRA[k];
  const ZY2PY = { 'ㄧ': 'i', 'ㄨ': 'u', 'ㄩ': 'ü', 'ㄚ': 'a', 'ㄛ': 'o', 'ㄜ': 'e', 'ㄝ': 'ê', 'ㄞ': 'ai', 'ㄟ': 'ei', 'ㄠ': 'ao', 'ㄡ': 'ou', 'ㄢ': 'an', 'ㄣ': 'en', 'ㄤ': 'ang', 'ㄥ': 'eng', 'ㄦ': 'er' };
  const ROWS_INI = [['b', 'p', 'm', 'f'], ['d', 't', 'n', 'l'], ['g', 'k', 'h', ''], ['j', 'q', 'x', ''], ['z', 'c', 's', ''], ['zh', 'ch', 'sh', 'r']];
  // pinyin finals in textbook order: simple, compound, nasal, retroflex
  const FIN_GROUPS = [
    ['scFin1', 'scFin1D', ['a', 'o', 'e', 'i', 'u', 'ü'], 6],
    ['scFin2', 'scFin2D', ['ai', 'ei', 'ao', 'ou', 'ia', 'ie', 'ua', 'uo', 'üe', 'iao', 'iu', 'uai', 'ui'], 5],
    ['scFin3', 'scFin3D', ['an', 'en', 'in', 'ün', 'ian', 'uan', 'üan', 'un', 'ang', 'eng', 'ing', 'ong', 'iong', 'iang', 'uang', 'ueng'], 4],
    ['scFin4', 'scFin4D', ['er'], 4],
  ];
  const ROWS_FIN = FIN_GROUPS.map((g) => g[2]);
  const FULL = { iu: 'iou', ui: 'uei', un: 'uen' };
  const ROWS_ZYB = [['ㄧ', 'ㄨ', 'ㄩ', ''], ['ㄚ', 'ㄛ', 'ㄜ', 'ㄝ'], ['ㄞ', 'ㄟ', 'ㄠ', 'ㄡ'], ['ㄢ', 'ㄣ', 'ㄤ', 'ㄥ'], ['ㄦ', '', '', '']];
  const ROWS_ZYC = [['ia', 'ie', 'iao', 'iu', ''], ['ian', 'in', 'iang', 'ing', ''], ['ua', 'uo', 'uai', 'ui', ''], ['uan', 'un', 'uang', 'ong', ''], ['üe', 'üan', 'ün', 'iong', '']];
  const lvKey = (k) => mode() + ':' + k;
  const lvOf = (k) => ((S.data.sounds || {})[lvKey(k)] || 0);
  const setLv = (k, d) => { S.data.sounds = S.data.sounds || {}; S.data.sounds[lvKey(k)] = Math.max(0, Math.min(5, lvOf(k) + d)); HA.saveData(); };
  const nameOf = (k) => (k[0] === 't' && /^t\d$/.test(k) ? null : NAME[k] || (k === 'ê' ? 'ㄝ' : null));
  /* custom recordings set by the admin: soundAudio/{key} = { d: data URL } (Firestore), or localStorage in local mode */
  const OV = { map: {}, loaded: false };
  const ovId = (k) => k.replace('ü', 'v').replace('ê', 'ee');
  const fsdb = () => (HA.api.mode === 'firebase' && window.firebase ? firebase.firestore() : null);
  async function loadOv() {
    if (OV.loaded) return OV.map;
    try {
      const db = fsdb();
      if (db) { const q = await db.collection('soundAudio').get(); q.forEach((d) => { OV.map[d.id] = d.data().d; }); }
      else OV.map = JSON.parse(localStorage.getItem('ha_sound_ov') || '{}');
    } catch (e) {}
    OV.loaded = true; return OV.map;
  }
  async function saveOv(k, d) {
    const db = fsdb(), id = ovId(k);
    if (db) { if (d) await db.collection('soundAudio').doc(id).set({ d, at: Date.now(), by: S.user.email }); else await db.collection('soundAudio').doc(id).delete(); }
    else { const m = JSON.parse(localStorage.getItem('ha_sound_ov') || '{}'); if (d) m[id] = d; else delete m[id]; localStorage.setItem('ha_sound_ov', JSON.stringify(m)); }
    if (d) OV.map[id] = d; else delete OV.map[id];
  }
  function playKey(k) {
    const ov = OV.map[ovId(k)]; if (ov) { Z.playFile(ov, { rate: 1 }); return; }
    playDefault(k);
  }
  // the syllable each tile plays (audio only, not shown): initials with their usual vowel, finals as a whole syllable
  const SAY = { b: 'bo1', p: 'po1', m: 'mo1', f: 'fo1', d: 'de1', t: 'te4', n: 'ne1', l: 'le1', g: 'ge1', k: 'ke4', h: 'he1', j: 'ji1', q: 'qi4', x: 'xi1', z: 'zi1', c: 'ci1', s: 'si1', zh: 'zhi1', ch: 'chi1', sh: 'shi1', r: 'ri4',
    a: 'a1', ai: 'ai1', ao: 'ao1', an: 'an1', ang: 'ang1', e: 'e4', ei: 'ei1', en: 'en1', eng: 'eng1', o: 'o1', ou: 'ou1', ong: 'ong1', i: 'yi1', ia: 'ya1', ie: 'ye1', iao: 'yao1', iu: 'iu1', ian: 'yan1', in: 'yin1', iang: 'yang1', ing: 'ying1', iong: 'iong1',
    u: 'wu1', ua: 'wa1', uo: 'wo1', uai: 'wai1', ui: 'ui1', uan: 'wan1', un: 'un1', uang: 'wang1', ueng: 'weng1', 'ü': 'yu1', 'üe': 'yue1', 'üan': 'yuan1', 'ün': 'yun1' };
  const sylFor = (k) => (SAY[k] ? SAY[k] : /^t\d$/.test(k) ? 'ma' + k[1] : k === 'er' ? 'er2' : '');
  // the chart plays only the public-domain pinyin pack (data/audio/py, see data/audio/py/SOURCE.txt)
  const pyPlay = (name, fb) => Z.playFile('data/audio/py/' + name + '.mp3', { onerror: fb });
  // recorded initials and finals (data/audio/bpmf), then the pinyin pack
  const BPMF = new Set(ROWS_INI.flat().filter(Boolean).concat(FIN_GROUPS.flatMap((g) => g[2])));
  function playDefault(k) {
    if (BPMF.has(k)) { Z.playFile('data/audio/bpmf/' + k.replace(/ü/g, 'v') + '.mp3', { onerror: () => playPack(k) }); return; }
    playPack(k);
  }
  function playPack(k) {
    if (SAY[k]) { const m = SAY[k].match(/^(.+)(\d)$/); pyPlay(SAY[k], () => playSyl(m[1], +m[2])); return; }
    if (/^t\d$/.test(k)) { pyPlay('ma' + k[1], () => (k[1] < 5 ? playSyl('ma', +k[1]) : say(['吗']))); return; }
    if (k === 'er') { pyPlay('er2', () => say([nameOf(k)])); return; }
    if (/^t\d$/.test(k)) { const tn = +k[1]; if (tn < 5) playSyl('ma', tn); else say(['吗']); return; }
    const n = nameOf(k); if (n) say([n]); else say([info(k)[1]]);
  }
  const big = (k) => { if (/^t\d$/.test(k)) { const tn = +k[1]; return mode() === 'zhuyin' ? (tn === 5 ? '˙ㄇㄚ' : 'ㄇㄚ' + ['', 'ˊ', 'ˇ', 'ˋ'][tn - 1]) : (tn === 5 ? 'ma' : toned('ma', tn)); } return mode() === 'zhuyin' ? (ZI_ONLY[k] || NAME[k] || (k === 'ê' ? 'ㄝ' : k)) : k; };
  const small = (k) => { if (/^t\d$/.test(k)) return +k[1] === 5 ? t('scNeutral') : t('scTone') + ' ' + k[1]; return mode() === 'zhuyin' ? (k === 'ê' ? 'ê' : k) : (FULL[k] ? '(' + FULL[k] + ') ' : '') + (ZI_ONLY[k] || NAME[k] || ''); };
  const tile = (k, cls) => k ? '<button class="sc-t ' + (cls || '') + (OV.map[ovId(k)] ? ' custom' : '') + '" data-sk="' + esc(k) + '"><b class="' + (mode() === 'zhuyin' ? 'zy' : '') + '">' + esc(big(k)) + '</b><small>' + esc(small(k)) + '</small><i style="--lv:' + (lvOf(k) * 20) + '%"></i></button>' : '<span class="sc-t empty"></span>';
  const grid = (rows, cols, id) => '<div class="sc-grid"' + (id ? ' id="' + id + '"' : '') + ' style="--cols:' + cols + '">' + rows.map((r) => r.map((k) => tile(k)).join('')).join('') + '</div>';
  const sec = (title, desc, body) => '<section class="sc-sec"><h2>' + t(title) + '</h2><p class="muted small">' + t(desc) + '</p>' + body + '</section>';
  function chartKeys() {
    const tones = ['t1', 't2', 't3', 't4', 't5'];
    const ini = ROWS_INI.flat().filter(Boolean);
    const fin = mode() === 'zhuyin' ? ROWS_ZYB.flat().filter(Boolean).map((z) => ZY2PY[z]).concat(ROWS_ZYC.flat().filter(Boolean)) : ROWS_FIN.flat().filter(Boolean);
    return { tones, ini, fin };
  }
  let scEdit = false;
  HA.route(/^\/learn\/sounds$/, async function () {
    if (!OV.loaded) { view().innerHTML = '<div class="loading"></div>'; await loadOv(); }
    const zyRows = (rows) => rows.map((r) => r.map((z) => (z ? ZY2PY[z] || z : '')));
    view().innerHTML = '<a class="back" href="#/learn">← ' + t('navLearn') + '</a>' +
      '<div class="sc-head"><div><h1>' + t('scTitle') + '</h1><p class="muted">' + t('scSub') + '</p></div>' +
      '<div class="seg" id="scMode"><button data-v="pinyin" class="' + (mode() === 'pinyin' ? 'on' : '') + '">Pinyin</button><button data-v="zhuyin" class="' + (mode() === 'zhuyin' ? 'on' : '') + '">注音 ㄅㄆㄇ</button></div></div>' +
      (HA.isAdmin(S.user) ? '<div class="sc-admin"><button class="btn sm ' + (scEdit ? 'orange' : 'ghost') + '" id="scEdit">' + HA.icon('mic') + ' ' + t(scEdit ? 'scEditOn' : 'scEditBtn') + '</button>' + (scEdit ? '<span class="small muted">' + t('scEditHint') + '</span>' : '') + '</div>' : '') +
      '<div class="sc-sticky"><button class="btn sc-go" id="scGo">' + HA.icon('headphones') + ' ' + t('scPractice') + '</button></div>' +
      sec('scTones', 'scTonesD', '<div class="sc-grid" style="--cols:5">' + ['t1', 't2', 't3', 't4', 't5'].map((k) => tile(k, 'tone')).join('') + '</div>') +
      sec('scIni', 'scIniD', grid(ROWS_INI, 4, 'iniGrid')) +
      (mode() === 'zhuyin' ? sec('scZyMed', 'scZyMedD', grid(zyRows(ROWS_ZYB), 4, 'finGrid')) + sec('scZyComb', 'scZyCombD', grid(ROWS_ZYC, 5)) : FIN_GROUPS.map((g, gi) => sec(g[0], g[1], grid([g[2]], g[3], gi ? '' : 'finGrid'))).join('')) +
      '<div class="sc-sheet" id="scSheet" hidden></div>';
    const sheet = $('#scSheet');
    const show = (k) => {
      HA.ui.$$('.sc-t.on').forEach((x) => x.classList.remove('on'));
      HA.ui.$$('[data-sk="' + k + '"]').forEach((x) => { x.classList.add('on'); x.classList.remove('pop'); void x.offsetWidth; x.classList.add('pop'); });
      let h;
      if (/^t\d$/.test(k)) { const it = TONES[+k[1] - 1]; h = '<b class="sc-big ' + (mode() === 'zhuyin' ? 'zy' : '') + '">' + esc(big(k)) + '</b><div><p>' + esc(vi() ? it[3] : it[4]) + '</p><span class="sc-ex" data-ex="' + esc(it[1]) + '">' + HA.icon('sound') + ' <b class="zh">' + esc(Z.disp(it[1])) + '</b> ' + esc(exPhon(it[2])) + '</span></div>'; }
      else { const it = info(k); h = '<b class="sc-big ' + (mode() === 'zhuyin' ? 'zy' : '') + '">' + esc(big(k)) + '</b><div><small class="muted">' + esc(small(k)) + '</small><p>' + esc(vi() ? it[3] : it[4]) + '</p><span class="sc-ex" data-ex="' + esc(it[1]) + '">' + HA.icon('sound') + ' ' + t('scExample') + ': <b class="zh">' + esc(Z.disp(it[1])) + '</b> ' + esc(exPhon(it[2])) + '</span></div>'; }
      if (HA.speakCheck && sylFor(k)) h = h.replace(/<\/div>$/, '<button class="btn sm green sc-read" data-skread="' + esc(k) + '">' + HA.icon('mic') + ' ' + t('scReadTry') + '</button></div>');
      sheet.innerHTML = '<button class="sc-x" data-close>✕</button>' + h; sheet.hidden = false; sheet.classList.remove('in'); void sheet.offsetWidth; sheet.classList.add('in');
    };
    view().onclick = (e) => {
      const m = e.target.closest('#scMode button'); if (m) { S.settings.phon = m.dataset.v; HA.saveSettings(); HA.refresh(); return; }
      if (e.target.closest('#scEdit')) { scEdit = !scEdit; HA.dispatch(true); return; }
      const tl = e.target.closest('[data-sk]'); if (tl) { if (scEdit) { editSound(tl.dataset.sk); return; } playKey(tl.dataset.sk); show(tl.dataset.sk); return; }
      const rd = e.target.closest('[data-skread]'); if (rd) { const k = rd.dataset.skread; HA.speakCheck([{ syl: sylFor(k), label: big(k), play: () => playKey(k) }], { onScore: (sc) => sc && setLv(k, sc.pct >= 85 ? 1 : sc.pct < 50 ? -1 : 0) }); return; }
      const ex = e.target.closest('[data-ex]'); if (ex) { say([ex.dataset.ex]); return; }
      if (e.target.closest('[data-close]')) { sheet.hidden = true; HA.ui.$$('.sc-t.on').forEach((x) => x.classList.remove('on')); return; }
      if (e.target.closest('#scGo')) practice();
    };
  });
  // admin: record from the microphone or upload a file for one tile; "reset" goes back to the built-in sound
  function editSound(k) {
    let rec = null, chunks = [], blobUrl = null, newData = null;
    const has = !!OV.map[ovId(k)];
    const m = HA.ui.modal('<div class="se"><div class="se-head"><b class="sc-big ' + (mode() === 'zhuyin' ? 'zy' : '') + '">' + esc(big(k)) + '</b><div><h3>' + t('scEditTitle') + '</h3><p class="small muted">' + esc(small(k)) + ' · ' + t(has ? 'scCustom' : 'scDefault') + '</p></div></div>' +
      '<div class="se-row"><button class="btn ghost" data-se="cur">' + HA.icon('sound') + ' ' + t('scPlayCur') + '</button>' + (has ? '<button class="btn ghost" data-se="def">' + HA.icon('sound') + ' ' + t('scPlayDef') + '</button>' : '') + '</div>' +
      '<div class="se-box"><button class="se-mic" data-se="rec">' + HA.icon('mic') + '</button><div class="se-st" id="seSt">' + t('scRecHint') + '</div></div>' +
      '<label class="btn ghost se-file">' + HA.icon('folder') + ' ' + t('scUpload') + '<input type="file" id="seFile" accept="audio/*" hidden></label>' +
      '<div class="se-new" id="seNew" hidden><button class="btn ghost" data-se="new">' + HA.icon('play') + ' ' + t('scPlayNew') + '</button><button class="btn green" data-se="save">' + HA.icon('check') + ' ' + t('save') + '</button></div>' +
      (has ? '<button class="btn sm ghost se-reset" data-se="reset">' + HA.icon('refresh') + ' ' + t('scReset') + '</button>' : '') + '</div>', { cls: 'small' });
    const st = m.querySelector('#seSt');
    const ready = (dataUrl, label) => { newData = dataUrl; m.querySelector('#seNew').hidden = false; st.textContent = label; Z.playFile(dataUrl, { rate: 1 }); };
    const toData = (blob) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });
    m.querySelector('#seFile').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; if (f.size > 500000) return HA.ui.toast(t('scTooBig'), 'bad'); ready(await toData(f), '📁 ' + f.name); };
    let busy = false;
    m.onclick = async (e) => {
      const b = e.target.closest('[data-se]'); if (!b) return;
      if (busy) return;
      const a = b.dataset.se;
      if (a === 'cur') playKey(k);
      else if (a === 'def') playDefault(k);
      else if (a === 'new' && newData) Z.playFile(newData, { rate: 1 });
      else if (a === 'rec') {
        if (rec && rec.state === 'recording') { rec.stop(); return; }
        busy = true;
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          chunks = []; rec = new MediaRecorder(stream);
          rec.ondataavailable = (ev) => chunks.push(ev.data);
          rec.onstop = async () => { stream.getTracks().forEach((x) => x.stop()); b.classList.remove('on'); const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' }); if (blob.size > 500000) return HA.ui.toast(t('scTooBig'), 'bad'); ready(await toData(blob), '✓ ' + t('scRecDone')); };
          rec.start(); b.classList.add('on'); st.textContent = '● ' + t('scRecording');
          setTimeout(() => rec && rec.state === 'recording' && rec.stop(), 6000);
        } catch (err) { HA.ui.toast(t('scNoMic'), 'bad'); }
        busy = false;
      }
      else if (a === 'save' && newData) { b.disabled = true; try { await saveOv(k, newData); HA.ui.closeModal(); HA.ui.toast(t('scSavedOk'), 'good'); HA.dispatch(true); } catch (err) { b.disabled = false; HA.ui.toast(err.message, 'bad'); } }
      else if (a === 'reset') { if (!(await HA.ui.confirm(t('scResetQ')))) return; await saveOv(k, null); HA.ui.closeModal(); HA.ui.toast(t('scResetDone'), 'good'); HA.dispatch(true); }
    };
  }
  // quiz: 10 rounds, weakest sounds first; options come from the same group
  function practice() {
    const K = chartKeys();
    const groups = [K.tones, K.ini, K.fin];
    const all = groups.flat().map((k) => ({ k, g: groups.find((g) => g.includes(k)) }));
    const pickQ = () => { const sorted = shuffle(all.slice()).sort((a, b) => lvOf(a.k) - lvOf(b.k)); return sorted.slice(0, 18); };
    let pool = shuffle(pickQ()).slice(0, 10), i = 0, right = 0;
    const w = document.createElement('div'); w.className = 'sc-quiz'; document.body.appendChild(w); document.body.classList.add('noscroll');
    const close = () => { w.remove(); document.body.classList.remove('noscroll'); HA.dispatch(true); };
    const ask = () => {
      if (i >= pool.length) {
        if (right >= 7 && HA.confetti) HA.confetti();
        if (HA.addXP) HA.addXP(right);
        w.innerHTML = '<div class="sc-q-in sc-end"><div class="sc-score">' + right + '<small>/' + pool.length + '</small></div><h2>' + t('scResult').replace('{n}', right).replace('{t}', pool.length) + '</h2><div class="row gap center wrap"><button class="btn sc-go" data-q="again">' + t('scAgain') + '</button><button class="btn ghost" data-q="close">' + t('scClose') + '</button></div></div>';
        return;
      }
      const q = pool[i];
      const opts = shuffle([q.k].concat(shuffle(q.g.filter((x) => x !== q.k)).slice(0, 3)));
      w.innerHTML = '<div class="sc-q-in"><div class="sc-q-top"><button class="sc-x" data-q="close">✕</button><div class="sc-prog"><i style="width:' + (i / pool.length * 100) + '%"></i></div><span>' + (i + 1) + '/' + pool.length + '</span></div>' +
        '<p class="sc-q-h">' + t('scListen') + '</p><button class="sc-play" data-q="play">' + HA.icon('sound') + '</button><button class="btn sm ghost" data-q="play">' + HA.icon('refresh') + ' ' + t('scReplay') + '</button>' +
        '<div class="sc-opts">' + opts.map((k) => '<button class="sc-t big" data-a="' + esc(k) + '"><b class="' + (mode() === 'zhuyin' ? 'zy' : '') + '">' + esc(big(k)) + '</b><small>' + esc(small(k)) + '</small></button>').join('') + '</div></div>';
      setTimeout(() => playKey(q.k), 350);
    };
    w.onclick = (e) => {
      const b = e.target.closest('[data-q]');
      if (b) { const a = b.dataset.q; if (a === 'close') close(); else if (a === 'play') { playKey(pool[i].k); const pl = w.querySelector('.sc-play'); pl && (pl.classList.remove('ring'), void pl.offsetWidth, pl.classList.add('ring')); } else if (a === 'again') { pool = shuffle(pickQ()).slice(0, 10); i = 0; right = 0; ask(); } return; }
      const o = e.target.closest('[data-a]'); if (!o || w.querySelector('.sc-opts.done')) return;
      const q = pool[i], ok = o.dataset.a === q.k;
      w.querySelector('.sc-opts').classList.add('done');
      o.classList.add(ok ? 'ok' : 'no'); if (!ok) w.querySelector('[data-a="' + q.k + '"]').classList.add('ok');
      setLv(q.k, ok ? 1 : -1); if (ok) right++;
      setTimeout(() => { i++; ask(); }, ok ? 900 : 1700);
    };
    ask();
  }
})();
