import type { VocabCard } from "./types";

// 単語カードの1回分の学習。カードは単語帳の中の番号（0始まり）で持つ
export type Round = {
  order: number[]; // この回のカード（進み具合の並び順）
  queue: number[]; // 出す順番。「まだ」のカードは末尾にもう一度足す
  pos: number; // queue の今の位置。queue.length と同じなら終わり
  known: number[]; // 最後の評価が「覚えた」
  unknown: number[]; // 最後の評価が「まだ」
  missed: number[]; // この回で一度でも「まだ」にした
};

export const newRound = (order: number[]): Round => ({ order, queue: order, pos: 0, known: [], unknown: [], missed: [] });
export const allCards = (cards: VocabCard[]) => cards.map((_, i) => i);

export function rate(r: Round, remembered: boolean): Round {
  const c = r.queue[r.pos];
  if (c === undefined) return r;
  const without = (a: number[]) => a.filter((x) => x !== c);
  return {
    ...r,
    queue: remembered ? r.queue : [...r.queue, c],
    pos: r.pos + 1,
    known: remembered ? [...without(r.known), c] : without(r.known),
    unknown: remembered ? without(r.unknown) : [...without(r.unknown), c],
    missed: remembered || r.missed.includes(c) ? r.missed : [...r.missed, c],
  };
}

// 例文の中の単語を **…** で囲む（Rich で太字になる）。ふりがなの {漢字|よみ} は途中で切らない
export function markWord(example: string, word: string) {
  const w = word.trim();
  // すでに強調や下線がある例文は、記号が入り組むのでそのまま
  if (!w || /\*\*|__/.test(example)) return example;
  const parts = [...example.matchAll(/\{([^|{}]+)\|[^{}]+\}|[\s\S]/gu)].map((m) => ({ src: m[0], text: m[1] ?? m[0] }));
  const plain = parts.map((p) => p.text).join("");
  const hits: [number, number][] = [];
  for (let i = plain.indexOf(w); i >= 0; i = plain.indexOf(w, i + w.length)) hits.push([i, i + w.length]);

  let out = "";
  let at = 0;
  let open = false;
  for (const p of parts) {
    const end = at + p.text.length;
    const hit = hits.some(([a, b]) => at < b && end > a);
    if (hit !== open) out += "**";
    open = hit;
    out += p.src;
    at = end;
  }
  return open ? out + "**" : out;
}

// ---- 端末への保存（localStorage）----

const keyOf = (slug: string) => `nihongo:vocab:${slug}`;
// 先生が単語を増減・並べ替えしたら番号がずれるので、保存時の単語の並びも一緒に持つ
const wordsOf = (cards: VocabCard[]) => cards.map((c) => `${c.word}|${c.reading}`).join("\n");

export function saveRound(slug: string, cards: VocabCard[], round: Round) {
  try {
    localStorage.setItem(keyOf(slug), JSON.stringify({ words: wordsOf(cards), round }));
  } catch {}
}

export function clearRound(slug: string) {
  try {
    localStorage.removeItem(keyOf(slug));
  } catch {}
}

// 保存が無い・壊れている・単語帳が変わったときは null
export function loadRound(slug: string, cards: VocabCard[]): Round | null {
  try {
    const { words, round: r } = JSON.parse(localStorage.getItem(keyOf(slug)) ?? "null") ?? {};
    if (words !== wordsOf(cards) || !r) return null;
    const lists = [r.order, r.queue, r.known, r.unknown, r.missed];
    const ok = lists.every((l) => Array.isArray(l) && l.every((x) => Number.isInteger(x) && x >= 0 && x < cards.length));
    if (!ok || r.order.length === 0 || !Number.isInteger(r.pos) || r.pos < 0 || r.pos > r.queue.length) return null;
    return r as Round;
  } catch {
    return null;
  }
}
