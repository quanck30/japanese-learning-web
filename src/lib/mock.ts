// 仮データ（Supabase接続前に画面を確認するため）。
import type { Exercise, GrammarPage, KanjiSet, VocabDeck, Submission } from "./types";

export const grammarPages: GrammarPage[] = [
  {
    type: "grammar",
    slug: "grammar-2026-12-16",
    title: "N3文法 第1課「〜とき」",
    lessonDate: "2026-12-16",
    homeworkSlug: "hw-grammar-2026-12-16",
    intro: "Diễn tả thời điểm và khoảng thời gian",
    patterns: [
      {
        name: "〜うちに（〜ないうちに）",
        meaning: "**Nhân lúc còn…**, làm… (trước khi tình trạng thay đổi)",
        form: "N の ／ い形 ／ な形な ／ V-ている ／ V-ない ＋ うちに",
        examples: [
          { ja: "若い**うちに**、いろいろな国へ行ってみたい。", vi: "Nhân lúc còn trẻ, tôi muốn thử đi nhiều nước." },
          { ja: "料理が温かい**うちに**、どうぞ食べてください。", vi: "Nhân lúc đồ ăn còn nóng, mời mọi người ăn." },
          { ja: "雨が降らない**うちに**、{洗濯物|せんたくもの}を入れよう。", vi: "Mang đồ phơi vào trước khi trời mưa thôi." },
        ],
        tip: "Vế sau là hành động có chủ ý. 〜ないうちに gần nghĩa 〜前に nhưng nhấn mạnh “kẻo không kịp”.",
      },
      {
        name: "〜間（あいだ）",
        meaning: "**Suốt** khoảng thời gian đó, làm／ở trạng thái **liên tục**",
        form: "N の ／ V-ている ／ V-る ＋ 間",
        examples: [
          { ja: "夏休みの**間**、毎日アルバイトをしていた。", vi: "Suốt kỳ nghỉ hè, ngày nào tôi cũng đi làm thêm." },
          { ja: "電車に乗っている**間**、ずっと音楽を聞いていた。", vi: "Suốt lúc ngồi tàu, tôi nghe nhạc liên tục." },
        ],
        group: "aida",
      },
      {
        name: "〜間に（あいだに）",
        meaning: "**Trong** khoảng thời gian đó, có một việc xảy ra／làm **một lần**",
        form: "N の ／ V-ている ／ V-る ＋ 間に",
        examples: [
          { ja: "夏休みの**間に**、{運転免許|うんてんめんきょ}を取りたい。", vi: "Trong kỳ nghỉ hè, tôi muốn lấy bằng lái." },
          { ja: "母が出かけている**間に**、部屋を片付けた。", vi: "Trong lúc mẹ đi vắng, tôi dọn phòng." },
        ],
        group: "aida",
      },
      {
        name: "〜てからでないと",
        meaning: "**Nếu chưa…** thì không thể… ／ Phải… xong rồi mới…",
        form: "V-て ＋ からでないと ／ からでなければ",
        examples: [
          { ja: "実際に使ってみ**てからでないと**、いいかどうかわからない。", vi: "Nếu chưa dùng thử thì không biết có tốt hay không." },
          { ja: "手を洗っ**てからでないと**、ご飯を食べてはいけないよ。", vi: "Chưa rửa tay thì không được ăn cơm đâu." },
        ],
        tip: "Vế sau luôn mang nghĩa phủ định／khó khăn: 〜できない・〜わからない・〜てはいけない.",
      },
    ],
  },
  {
    type: "grammar",
    slug: "grammar-2026-12-12",
    title: "N3文法 第2課「〜と関係して」",
    lessonDate: "2026-12-12",
    intro: "Diễn tả mối liên hệ giữa hai việc",
    patterns: [
      {
        name: "〜たびに",
        meaning: "**Mỗi lần…** là (lại)…",
        form: "N の ／ V-る ＋ たびに",
        examples: [
          { ja: "この歌を聞く**たびに**、ふるさとを思い出す。", vi: "Mỗi lần nghe bài hát này, tôi lại nhớ quê." },
          { ja: "旅行の**たびに**、お土産を買いすぎてしまう。", vi: "Lần đi du lịch nào tôi cũng mua quá nhiều quà." },
        ],
      },
      {
        name: "〜ついでに",
        meaning: "**Nhân tiện…** thì làm luôn…",
        form: "N の ／ V-る ／ V-た ＋ ついでに",
        examples: [
          { ja: "駅へ行く**ついでに**、郵便局に寄った。", vi: "Nhân tiện ra ga, tôi ghé bưu điện." },
        ],
      },
    ],
  },
];

export const kanjiSets: KanjiSet[] = [
  {
    type: "kanji",
    slug: "kanji-set-2026-12-17",
    title: "Kanji buổi 17/12",
    lessonDate: "2026-12-17",
    homeworkSlug: "hw-kanji-2026-12-17",
    kanji: [
      { char: "正", hanviet: "CHÍNH", meaning: "đúng, chính xác", on: ["セイ", "ショウ"], kun: ["ただ.しい", "まさ"],
        words: [{ word: "正直", reading: "しょうじき", meaning: "thành thật" }, { word: "正しい", reading: "ただしい", meaning: "đúng" }] },
      { char: "家", hanviet: "GIA", meaning: "nhà", on: ["カ", "ケ"], kun: ["いえ", "や"],
        words: [{ word: "家族", reading: "かぞく", meaning: "gia đình" }, { word: "家賃", reading: "やちん", meaning: "tiền thuê nhà" }] },
      { char: "族", hanviet: "TỘC", meaning: "dòng họ, nhóm", on: ["ゾク"], kun: [],
        words: [{ word: "家族", reading: "かぞく", meaning: "gia đình" }, { word: "民族", reading: "みんぞく", meaning: "dân tộc" }] },
      { char: "笑", hanviet: "TIẾU", meaning: "cười", on: ["ショウ"], kun: ["わら.う", "え.む"],
        words: [{ word: "笑顔", reading: "えがお", meaning: "khuôn mặt tươi cười" }, { word: "笑う", reading: "わらう", meaning: "cười" }] },
      { char: "倒", hanviet: "ĐẢO", meaning: "ngã, đổ", on: ["トウ"], kun: ["たお.れる", "たお.す"],
        words: [{ word: "倒れる", reading: "たおれる", meaning: "ngã, đổ" }, { word: "面倒", reading: "めんどう", meaning: "phiền phức" }] },
      { char: "訳", hanviet: "DỊCH", meaning: "dịch, lý do", on: ["ヤク"], kun: ["わけ"],
        words: [{ word: "翻訳", reading: "ほんやく", meaning: "biên dịch" }, { word: "言い訳", reading: "いいわけ", meaning: "lời bào chữa" }] },
    ],
  },
];

export const exercises: Exercise[] = [
  {
    type: "exercise", kind: "homework", category: "grammar",
    slug: "hw-grammar-2026-12-16", title: "BTVN Ngữ pháp — buổi 16/12",
    lessonDate: "2026-12-16", relatedSlug: "grammar-2026-12-16",
    sections: [
      {
        title: "問題1",
        instruction: "つぎの文の（　　）に入れるのに最もよいものを、1・2・3・4から一つえらびなさい。",
        questions: [
          { id: "1", text: "若い（　　）、いろいろなことに{挑戦|ちょうせん}したほうがいい。", options: ["間", "ところ", "うちに", "てから"], answer: 3, explanation: "Nhân lúc còn trẻ (tranh thủ) → うちに" },
          { id: "2", text: "電車に乗っている（　　）、ずっと本を読んでいた。", options: ["間に", "うちに", "間", "ところへ"], answer: 3, explanation: "ずっと → kéo dài suốt → 間" },
          { id: "3", text: "母が買い物に行っている（　　）、部屋をきれいに{掃除|そうじ}した。", options: ["間", "間に", "ところを", "ところで"], answer: 2, explanation: "Dọn phòng là việc một lần trong khoảng đó → 間に" },
        ],
      },
      {
        title: "問題2",
        instruction: "つぎの文の　★　に入る最もよいものを、1・2・3・4から一つえらびなさい。",
        questions: [
          { id: "4", text: "料理が　[★]　食べよう。", options: ["早く", "うちに", "冷め", "ない"], answer: 2, explanation: "冷め／ない／★うちに／早く" },
        ],
      },
    ],
  },
  {
    type: "exercise", kind: "homework", category: "kanji",
    slug: "hw-kanji-2026-12-17", title: "Bài tập Kanji — buổi 17/12",
    lessonDate: "2026-12-17", relatedSlug: "kanji-set-2026-12-17",
    sections: [
      {
        title: "問題1",
        instruction: "＿＿の言葉の読み方として最もよいものを、1・2・3・4から一つえらびなさい。",
        questions: [
          { id: "1", text: "山本さんはとても__正直__な人です。", options: ["しょうじき", "しょうちょく", "せいじき", "せいちょく"], answer: 1 },
          { id: "2", text: "彼女の__笑顔__は、とてもかわいい。", options: ["しょうがん", "しょうがお", "えがお", "にがお"], answer: 3 },
        ],
      },
      {
        title: "問題2",
        instruction: "＿＿の言葉の読み方をひらがなで書きなさい。",
        questions: [
          { id: "3", type: "input", text: "部屋の__家賃__は月末に払います。", accept: ["やちん"] },
          { id: "4", type: "input", text: "病気になって__倒れ__ました。", accept: ["たおれ"] },
        ],
      },
    ],
  },
  {
    type: "exercise", kind: "test", category: "mixed",
    slug: "n3-reading-1", title: "Đề N3-1 — Đọc hiểu (trích)",
    description: "Đọc đoạn văn rồi trả lời câu hỏi",
    sections: [
      {
        title: "問題Ⅴ（1）",
        instruction: "次の文章を読んで、後の問いに答えなさい。",
        passage:
          "{昔|むかし}は__人生50年__と言われましたが、現在では、その後約30年の人生があるのが当たり前になりました。人は、生きる{目標|もくひょう}が必要な動物です。\n\n若いときなら、何かを始める場合に特別な大きい{障害|しょうがい}はありません。しかし、50才を過ぎると、体も硬くなり、{物覚|ものおぼ}えも悪くなります。\n\n| 年代 | 特徴 |\n| --- | --- |\n| 若いとき | 新しいことをどんどん吸収できる |\n| 50才以降 | 物覚えが悪くなる |",
        questions: [
          { id: "1", text: "__人生50年__というのはどういう意味か。", options: ["昔は50歳くらいで死ぬ人が多かった。", "50歳で死ぬ人は少ない。", "人生は50年間は目標をもって生活すべきだ。", "残りの人生がまだ50年ある。"], answer: 1 },
        ],
      },
    ],
  },
];

export const vocabDecks: VocabDeck[] = [
  {
    type: "vocab", slug: "n3-vocab-01", title: "Từ vựng N3 — Phần 1", level: "N3",
    cards: [
      { word: "正直", reading: "しょうじき", meaning: "thành thật, chính trực", example: "彼は{正直|しょうじき}な人だ。", exampleVi: "Anh ấy là người thành thật." },
      { word: "笑顔", reading: "えがお", meaning: "khuôn mặt tươi cười", example: "{笑顔|えがお}がかわいい。", exampleVi: "Nụ cười dễ thương." },
      { word: "翻訳", reading: "ほんやく", meaning: "biên dịch" },
      { word: "救急車", reading: "きゅうきゅうしゃ", meaning: "xe cấp cứu" },
      { word: "相手", reading: "あいて", meaning: "đối phương, người kia" },
      { word: "家賃", reading: "やちん", meaning: "tiền thuê nhà" },
      { word: "申請", reading: "しんせい", meaning: "xin, đăng ký (giấy tờ)" },
      { word: "領収書", reading: "りょうしゅうしょ", meaning: "hóa đơn, biên lai" },
    ],
  },
];

export const submissions: Submission[] = [
  { id: "s3", exerciseSlug: "hw-kanji-2026-12-17", studentName: "Nguyễn Văn A", score: 3, total: 4, createdAt: "2026-12-17T21:40:00+09:00" },
  { id: "s2", exerciseSlug: "hw-grammar-2026-12-16", studentName: "Trần Thị B", score: 4, total: 4, createdAt: "2026-12-16T22:05:00+09:00" },
  { id: "s1", exerciseSlug: "hw-grammar-2026-12-16", studentName: "Nguyễn Văn A", score: 2, total: 4, createdAt: "2026-12-16T21:12:00+09:00" },
];

export const getExercise = (slug: string) => exercises.find((e) => e.slug === slug);
export const getGrammar = (slug: string) => grammarPages.find((g) => g.slug === slug);
export const getKanjiSet = (slug: string) => kanjiSets.find((k) => k.slug === slug);
export const getDeck = (slug: string) => vocabDecks.find((d) => d.slug === slug);

export const fmtDate = (d?: string) => {
  if (!d) return "";
  const [, m, day] = d.slice(0, 10).split("-");
  return `${Number(day)}/${Number(m)}`;
};
