import type { VocabCard } from "./types";

export type QuizItem = { prompt: string; promptJa: boolean; ask: string; options: string[]; answer: number };

export function shuffle<T>(a: T[]) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

type Kind = { ask: string; promptJa: boolean; prompt: (c: VocabCard) => string; option: (c: VocabCard) => string };

const word = (c: VocabCard) => c.word.trim();
const meaning = (c: VocabCard) => c.meaning.trim();
const reading = (c: VocabCard) => c.reading.trim();

const KINDS: Kind[] = [
  { ask: "Nghĩa của từ này là gì?", promptJa: true, prompt: word, option: meaning },
  { ask: "Từ nào có nghĩa này?", promptJa: false, prompt: meaning, option: word },
  { ask: "Cách đọc của từ này là gì?", promptJa: true, prompt: word, option: reading },
];

// かなだけの語で読みを聞くと、問題文に答えが出てしまう
const canAsk = (k: Kind, c: VocabCard) => k.option !== reading || (reading(c) !== "" && /\p{Script=Han}/u.test(c.word));

// 誤答の選択肢（最大3つ）。正解にもなり得る語（問題文か答えが同じ）と、同じ表示の重複を除く
function wrongOptions(k: Kind, c: VocabCard, cards: VocabCard[]) {
  const seen = new Set([k.option(c), ""]);
  const out: string[] = [];
  for (const o of shuffle(cards)) {
    const text = k.option(o);
    if (k.prompt(o) === k.prompt(c) || seen.has(text)) continue;
    seen.add(text);
    out.push(text);
    if (out.length === 3) break;
  }
  return out;
}

export function makeQuiz(cards: VocabCard[]): QuizItem[] {
  return shuffle(cards)
    .slice(0, 10)
    .flatMap((c, i) => {
      // 3種類を順番に出す。出せない・選択肢が足りないときは別の種類に替える
      const tries = [0, 1, 2]
        .map((n) => KINDS[(i + n) % 3])
        .filter((k) => canAsk(k, c))
        .map((k) => ({ k, wrong: wrongOptions(k, c, cards) }));
      const best = tries.reduce((a, b) => (b.wrong.length > a.wrong.length ? b : a));
      if (best.wrong.length === 0) return [];
      const { k, wrong } = best;
      const options = shuffle([k.option(c), ...wrong]);
      return [{ prompt: k.prompt(c), promptJa: k.promptJa, ask: k.ask, options, answer: options.indexOf(k.option(c)) }];
    });
}
