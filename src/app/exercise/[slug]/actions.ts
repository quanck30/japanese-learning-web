"use server";

import { getExercise } from "@/lib/data";
import { adminDb } from "@/lib/supabase";

export type QuestionResult = {
  id: string;
  ok: boolean;
  points: number;
  correct: number | string; // 選択式は番号、入力式は正解の文字列
  explanation?: string;
};

export type GradeResult = { score: number; total: number; results: QuestionResult[] };
// 本番では throw したメッセージが画面に届かないので、エラーも値で返す
export type SubmitResult = ({ ok: true } & GradeResult) | { ok: false; error: string };

const MAX_NAME = 60;
const MAX_INPUT = 100;

// 入力式：カタカナ→ひらがな、空白を除く
function normalize(s: string) {
  return s
    .normalize("NFKC")
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/\s+/g, "");
}

export async function gradeExercise(slug: string, name: string, answers: Record<string, number | string>): Promise<SubmitResult> {
  // 誰でも呼べるので、型どおりの値が来るとは限らない
  const student = typeof name === "string" ? name.trim().slice(0, MAX_NAME) : "";
  if (!student) return { ok: false, error: "Hãy nhập tên." };
  if (typeof slug !== "string" || typeof answers !== "object" || answers === null) return { ok: false, error: "Dữ liệu không hợp lệ." };

  try {
    const ex = await getExercise(slug);
    if (!ex) return { ok: false, error: "Không tìm thấy bài này. Có thể thầy đã ẩn bài." };

    let score = 0;
    let total = 0;
    const results: QuestionResult[] = [];
    const saved: Record<string, number | string | null> = {}; // 問題にある id だけ保存する
    for (const q of ex.sections.flatMap((s) => s.questions)) {
      const pts = q.points ?? 1;
      total += pts;
      const a = Object.hasOwn(answers, q.id) ? answers[q.id] : undefined;
      let ok = false;
      let correct: number | string;
      if (q.type === "input") {
        const typed = typeof a === "string" ? a.trim().slice(0, MAX_INPUT) : "";
        ok = typed !== "" && q.accept.some((x) => normalize(x) === normalize(typed));
        correct = q.accept[0];
        saved[q.id] = typed || null;
      } else {
        const picked = typeof a === "number" && Number.isInteger(a) && a >= 1 && a <= q.options.length ? a : null;
        ok = picked === q.answer;
        correct = q.answer;
        saved[q.id] = picked;
      }
      if (ok) score += pts;
      results.push({ id: q.id, ok, points: pts, correct, explanation: q.explanation });
    }

    const { error } = await adminDb().from("submissions").insert({ exercise_slug: ex.slug, name: student, score, total, answers: saved });
    if (error) throw new Error(error.message);
    return { ok: true, score, total, results };
  } catch (e) {
    console.error("submit:", e);
    return { ok: false, error: "Chưa nộp được bài. Câu trả lời vẫn còn, hãy bấm nộp lại." };
  }
}
