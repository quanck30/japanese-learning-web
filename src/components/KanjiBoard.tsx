"use client";

import { useState } from "react";
import type { KanjiCard } from "@/lib/types";
import { StrokeOrder } from "./StrokeOrder";

const kun = (k: string) => (k.includes(".") ? k.replace(".", "（") + "）" : k);

function Detail({ k, paths, n, total, onPrev, onNext }: { k: KanjiCard; paths?: string[]; n: number; total: number; onPrev: () => void; onNext: () => void }) {
  return (
    <div>
      <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
        <StrokeOrder key={k.char} char={k.char} paths={paths} size={200} />
        <div className="w-full flex-1">
          <p className="font-maru text-3xl font-bold tracking-wider text-ok">{k.hanviet}</p>
          <p className="mb-4 text-lg">{k.meaning}</p>
          <dl className="grid grid-cols-[5rem_1fr] gap-y-2 font-jp" lang="ja">
            <dt className="font-sans text-sm text-ink-2">Âm On</dt>
            <dd>{k.on.join("・") || "—"}</dd>
            <dt className="font-sans text-sm text-ink-2">Âm Kun</dt>
            <dd>{k.kun.map(kun).join("・") || "—"}</dd>
          </dl>
        </div>
      </div>
      <h3 className="mb-2 mt-6 text-sm font-semibold text-ink-2">Từ ghép</h3>
      <ul className="divide-y divide-rule rounded-lg border border-rule">
        {k.words.map((w) => (
          <li key={w.word} className="flex flex-wrap items-baseline gap-x-3 px-4 py-2.5">
            <span className="font-serif text-xl" lang="ja">
              {w.word}
            </span>
            <span className="font-jp text-sm text-ink-2" lang="ja">
              {w.reading}
            </span>
            <span className="ml-auto">{w.meaning}</span>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex items-center justify-between">
        <button onClick={onPrev} disabled={n === 0} className="rounded-lg border border-rule px-4 py-2 font-semibold text-ai-deep disabled:opacity-40">
          ‹ Chữ trước
        </button>
        <span className="text-sm text-ink-2">
          {n + 1} / {total}
        </span>
        <button onClick={onNext} disabled={n === total - 1} className="rounded-lg border border-rule px-4 py-2 font-semibold text-ai-deep disabled:opacity-40">
          Chữ sau ›
        </button>
      </div>
    </div>
  );
}

export function KanjiBoard({ kanji, strokes }: { kanji: KanjiCard[]; strokes: Record<string, string[]> }) {
  const [sel, setSel] = useState(0);
  const [sheet, setSheet] = useState(false); // スマホ：下から出るシート
  const k = kanji[sel];
  const pick = (i: number) => {
    setSel(i);
    setSheet(true);
  };
  const nav = {
    onPrev: () => setSel((s) => Math.max(0, s - 1)),
    onNext: () => setSel((s) => Math.min(kanji.length - 1, s + 1)),
  };

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-8">
      <div className="grid grid-cols-3 gap-2 self-start sm:grid-cols-4 lg:grid-cols-3">
        {kanji.map((c, i) => (
          <button
            key={c.char}
            onClick={() => pick(i)}
            aria-pressed={i === sel}
            className={`denjikaku flex aspect-square flex-col items-center justify-center border bg-surface ${
              i === sel ? "border-ok ring-2 ring-ok/30 lg:border-ok" : "border-rule hover:border-ok"
            }`}
          >
            <span className="font-serif text-5xl leading-none md:text-6xl" lang="ja">
              {c.char}
            </span>
            <span className="mt-2 rounded bg-surface/90 px-1 text-xs font-semibold tracking-wide text-ok">{c.hanviet}</span>
          </button>
        ))}
      </div>

      {/* PC：右側に詳細 */}
      <div className="sticky top-8 hidden self-start rounded-xl border border-rule bg-surface p-6 lg:block">
        <Detail k={k} paths={strokes[k.char]} n={sel} total={kanji.length} {...nav} />
      </div>

      {/* スマホ・タブレット：シート */}
      {sheet && (
        <div className="fixed inset-0 z-30 flex items-end bg-ink/40 lg:hidden" onClick={() => setSheet(false)}>
          <div
            role="dialog"
            aria-label={`Chữ ${k.char}`}
            className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-surface p-5 pb-[calc(2rem+env(safe-area-inset-bottom))]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex justify-end">
              <button onClick={() => setSheet(false)} className="text-2xl leading-none text-ink-2" aria-label="Đóng">
                ×
              </button>
            </div>
            <Detail k={k} paths={strokes[k.char]} n={sel} total={kanji.length} {...nav} />
          </div>
        </div>
      )}
    </div>
  );
}
