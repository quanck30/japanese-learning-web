import { z } from "zod";
import type { Exercise, GrammarPage, KanjiSet, VocabDeck } from "./types";

// 管理画面に貼る JSON の検証。形は types.ts に合わせる。
// 綴り間違いの項目が黙って消えないよう、知らないキーはエラーにする（strictObject）。

z.config(z.locales.vi());

const text = z.string().trim().min(1, "không được để trống");
const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "chỉ gồm chữ thường, số và dấu - (vd: hw-grammar-2026-12-16)");
const date = z.iso.date("phải là ngày dạng YYYY-MM-DD");
const id = z.union([z.string().min(1), z.number()], "phải là chữ hoặc số").transform(String);
const points = z.number().int().positive().optional();

const choice = z
  .strictObject({
    type: z.literal("choice"),
    id,
    text,
    options: z.array(text).min(2, "phải có 2–4 lựa chọn").max(4, "phải có 2–4 lựa chọn"),
    answer: z.number().int().min(1, "đánh số từ 1, không phải từ 0"),
    points,
    explanation: z.string().optional(),
  })
  .refine((q) => q.answer <= q.options.length, { path: ["answer"], message: "lớn hơn số lựa chọn" });

const input = z.strictObject({
  type: z.literal("input"),
  id,
  text,
  accept: z.array(text).min(1, "cần ít nhất 1 đáp án"),
  points,
  explanation: z.string().optional(),
});

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

// type を省略した問題は4択として扱う
const question = z.preprocess(
  (q) => (isObj(q) && q.type === undefined ? { ...q, type: "choice" } : q),
  z.discriminatedUnion("type", [choice, input], 'phải là "choice" hoặc "input"'),
);

const exercise = z
  .strictObject({
    type: z.literal("exercise"),
    kind: z.enum(["homework", "test"], 'phải là "homework" hoặc "test"'),
    category: z.enum(["grammar", "kanji", "vocab", "mixed"], "phải là grammar / kanji / vocab / mixed"),
    slug,
    title: text,
    lessonDate: date.optional(),
    relatedSlug: slug.optional(),
    description: z.string().optional(),
    sections: z
      .array(
        z.strictObject({
          title: text,
          instruction: z.string(),
          passage: z.string().optional(),
          audio: z.string().optional(),
          questions: z.array(question).min(1, "cần ít nhất 1 câu"),
        }),
      )
      .min(1, "cần ít nhất 1 phần"),
  })
  .superRefine((ex, ctx) => {
    // 回答は id で引くので、問題全体で重複してはいけない
    const seen = new Set<string>();
    ex.sections.forEach((s, si) =>
      s.questions.forEach((q, qi) => {
        if (seen.has(q.id))
          ctx.addIssue({ code: "custom", path: ["sections", si, "questions", qi, "id"], message: `"${q.id}" bị trùng (id phải khác nhau trong cả bài)` });
        seen.add(q.id);
      }),
    );
  });

const grammar = z.strictObject({
  type: z.literal("grammar"),
  slug,
  title: text,
  lessonDate: date,
  homeworkSlug: slug.optional(),
  intro: z.string().optional(),
  patterns: z
    .array(
      z.strictObject({
        name: text,
        meaning: text,
        form: z.string(),
        examples: z.array(z.strictObject({ ja: text, vi: z.string() })),
        tip: z.string().optional(),
        group: z.string().optional(),
      }),
    )
    .min(1, "cần ít nhất 1 mẫu"),
});

const kanji = z.strictObject({
  type: z.literal("kanji"),
  slug,
  title: text,
  lessonDate: date,
  homeworkSlug: slug.optional(),
  kanji: z
    .array(
      z.strictObject({
        char: text.refine((c) => [...c].length === 1, "chỉ được 1 chữ"),
        hanviet: text,
        meaning: text,
        on: z.array(text),
        kun: z.array(text),
        words: z.array(z.strictObject({ word: text, reading: text, meaning: text })),
      }),
    )
    .min(1, "cần ít nhất 1 chữ"),
});

const vocab = z.strictObject({
  type: z.literal("vocab"),
  slug,
  title: text,
  level: z.string().optional(),
  cards: z
    .array(
      z.strictObject({
        word: text,
        reading: z.string(),
        meaning: text,
        example: z.string().optional(),
        exampleVi: z.string().optional(),
      }),
    )
    .min(1, "cần ít nhất 1 từ"),
});

const content = z.discriminatedUnion("type", [exercise, grammar, kanji, vocab], 'thiếu hoặc sai, phải là "exercise" / "grammar" / "kanji" / "vocab"');

export type Content = Exercise | GrammarPage | KanjiSet | VocabDeck;
export type Parsed = { ok: true; content: Content } | { ok: false; errors: string[] };

// 種類ごとの保存先テーブル
export const CONTENT_TABLE = { exercise: "exercises", grammar: "grammar_pages", kanji: "kanji_sets", vocab: "vocab_decks" } as const;
export type ContentType = keyof typeof CONTENT_TABLE;

// CLAUDE.md の表記（lesson_date など）でも受け付ける
const ALIAS: Record<string, string> = { lesson_date: "lessonDate", related_slug: "relatedSlug", homework_slug: "homeworkSlug" };

const PART: Record<string, string> = { sections: "Phần", questions: "câu", options: "lựa chọn", patterns: "Mẫu", examples: "ví dụ", kanji: "Chữ", cards: "Từ", words: "từ ghép" };

// ["sections",0,"questions",2,"answer"] → Phần 1 › câu 3 › "answer"
function where(path: PropertyKey[]) {
  const out: string[] = [];
  for (let i = 0; i < path.length; i++) {
    const next = path[i + 1];
    if (typeof next === "number") {
      out.push(`${PART[String(path[i])] ?? String(path[i])} ${next + 1}`);
      i++;
    } else out.push(`"${String(path[i])}"`);
  }
  return out.join(" › ");
}

const valueAt = (v: unknown, path: PropertyKey[]) =>
  path.reduce<unknown>((o, k) => (typeof o === "object" && o !== null ? (o as Record<PropertyKey, unknown>)[k] : undefined), v);

export function parseContent(raw: string): Parsed {
  // Claude の出力をコードブロックごと貼っても通るようにする
  const src = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  if (!src) return { ok: false, errors: ["Chưa có nội dung."] };
  let json: unknown;
  try {
    json = JSON.parse(src);
  } catch (e) {
    return { ok: false, errors: [`JSON không hợp lệ: ${(e as Error).message}`] };
  }
  if (isObj(json)) json = Object.fromEntries(Object.entries(json).map(([k, v]) => [ALIAS[k] ?? k, v]));

  const r = content.safeParse(json);
  if (r.success) return { ok: true, content: r.data };
  return {
    ok: false,
    errors: r.error.issues.map((i) => {
      const at = where(i.path);
      const msg =
        i.code === "unrecognized_keys"
          ? `có trường lạ: ${i.keys.join(", ")} (sai chính tả?)`
          : i.code === "invalid_type" && valueAt(json, i.path) === undefined
            ? "bị thiếu"
            : i.message;
      return at ? `${at}: ${msg}` : msg;
    }),
  };
}

export function summarize(c: Content) {
  switch (c.type) {
    case "exercise":
      return `${c.sections.length} phần · ${c.sections.reduce((n, s) => n + s.questions.length, 0)} câu`;
    case "grammar":
      return `${c.patterns.length} mẫu ngữ pháp`;
    case "kanji":
      return `${c.kanji.length} chữ Kanji`;
    case "vocab":
      return `${c.cards.length} từ`;
  }
}
