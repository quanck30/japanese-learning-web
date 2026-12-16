"use server";

import { getExercise } from "@/lib/mock";

export type QuestionResult = {
  id: string;
  ok: boolean;
  points: number;
  correct: number | string; // 選択式は番号、入力式は正解の文字列
  explanation?: string;
};

export type GradeResult = { score: number; total: number; results: QuestionResult[] };

// 入力式：カタカナ→ひらがな、空白を除く
function normalize(s: string) {
  return s
    .normalize("NFKC")
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/\s+/g, "");
}

export async function gradeExercise(slug: string, name: string, answers: Record<string, number | string>): Promise<GradeResult> {
  const ex = getExercise(slug);
  if (!ex) throw new Error("Không tìm thấy bài.");
  if (!name.trim()) throw new Error("Hãy nhập tên.");

  let score = 0;
  let total = 0;
  const results: QuestionResult[] = [];
  for (const s of ex.sections) {
    for (const q of s.questions) {
      const pts = q.points ?? 1;
      total += pts;
      const a = answers[q.id];
      let ok = false;
      let correct: number | string;
      if (q.type === "input") {
        ok = typeof a === "string" && q.accept.some((x) => normalize(x) === normalize(a));
        correct = q.accept[0];
      } else {
        ok = Number(a) === q.answer;
        correct = q.answer;
      }
      if (ok) score += pts;
      results.push({ id: q.id, ok, points: pts, correct, explanation: q.explanation });
    }
  }
  // TODO: Supabase の submissions に保存する
  return { score, total, results };
}
