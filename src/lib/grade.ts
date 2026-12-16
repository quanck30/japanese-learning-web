import type { Question } from "./types";

export type Answer = number | string | null;

// 入力式：カタカナ→ひらがな、空白を除く
function normalize(s: string) {
  return s
    .normalize("NFKC")
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/\s+/g, "");
}

// 1問の正誤。提出時の採点と、管理画面の結果詳細で共通に使う
export function isCorrect(q: Question, a: Answer | undefined) {
  if (q.type === "input") return typeof a === "string" && a !== "" && q.accept.some((x) => normalize(x) === normalize(a));
  return a === q.answer;
}
