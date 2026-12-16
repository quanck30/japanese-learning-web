"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ignoreKey } from "@/lib/keys";
import type { VocabCard } from "@/lib/types";
import { makeQuiz, shuffle } from "@/lib/vocabQuiz";
import { Rich } from "./Rich";

export function VocabStudy({ cards }: { cards: VocabCard[] }) {
  const [mode, setMode] = useState<"cards" | "quiz">("cards");
  return (
    <div
      className="mx-auto max-w-xl"
      // マウスで押したボタンにフォーカスが残ると、スペースキーがカードではなくボタンに効いてしまう
      onClick={(e) => {
        if (e.detail > 0 && document.activeElement instanceof HTMLElement) document.activeElement.blur();
      }}
    >
      <div className="mb-5 grid grid-cols-2 rounded-lg border border-rule bg-surface p-1 text-sm font-semibold">
        {(["cards", "quiz"] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`rounded-md py-2 ${mode === m ? "bg-ai text-white" : "text-ink-2"}`}
          >
            {m === "cards" ? "Flashcard" : "Kiểm tra"}
          </button>
        ))}
      </div>
      {mode === "cards" ? <Flashcards cards={cards} /> : <Quiz cards={cards} />}
    </div>
  );
}

function Flashcards({ cards }: { cards: VocabCard[] }) {
  const [order, setOrder] = useState(cards);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  // カードを替えるたびに増やし、めくりの動きを省いて表から出す（戻る途中で次の意味が見えないように）
  const [turn, setTurn] = useState(0);
  const touchX = useRef<number | null>(null);
  const c = order[i];

  const go = (d: number) => {
    const next = i + d;
    if (next < 0 || next >= order.length) return;
    setI(next);
    setFlipped(false);
    setTurn((t) => t + 1);
  };

  // ← → でカードを替える、スペースでめくる
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (ignoreKey(e)) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        go(e.key === "ArrowRight" ? 1 : -1);
      } else if (e.key === " ") {
        // Tab で選んだボタンやリンクは、スペースで普通に押せるようにする
        if (e.target instanceof HTMLElement && e.target.closest("button, a")) return;
        e.preventDefault();
        if (!e.repeat) setFlipped((f) => !f);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm text-ink-muted">
        <span>
          {i + 1} / {order.length}
        </span>
        <button
          onClick={() => {
            setOrder(shuffle(cards));
            setI(0);
            setFlipped(false);
            setTurn((t) => t + 1);
          }}
          className="font-semibold text-accent"
        >
          Xáo thẻ
        </button>
      </div>
      <div className="mb-3 h-1.5 rounded-full bg-line">
        <div className="h-1.5 rounded-full bg-accent transition-all" style={{ width: `${((i + 1) / order.length) * 100}%` }} />
      </div>

      <div
        // 横スワイプをブラウザの「戻る」に取られないようにする（縦スクロールと拡大は残す）
        className="flip h-72 cursor-pointer touch-pan-y touch-pinch-zoom select-none md:h-80"
        onClick={() => setFlipped((f) => !f)}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
      >
        <div key={turn} className={`flip-inner h-full ${flipped ? "flipped" : ""}`}>
          <div className="flip-face denjikaku flex flex-col items-center justify-center rounded-xl border border-rule bg-surface p-6">
            <p className="mb-1 text-lg text-ink-muted" lang="ja">
              {c.reading}
            </p>
            <p className="font-serif text-6xl md:text-7xl" lang="ja">
              {c.word}
            </p>
            <p className="mt-6 text-xs text-ink-muted">Chạm để lật thẻ</p>
          </div>
          <div className="flip-face flip-back flex flex-col items-center justify-center rounded-xl border border-ai/40 bg-ai-soft p-6 text-center">
            <p className="mb-1 text-sm text-ink-muted" lang="ja">
              {c.word}（{c.reading}）
            </p>
            <p className="font-maru text-2xl font-bold text-ai-deep">{c.meaning}</p>
            {c.example && (
              <div className="mt-5 border-t border-line pt-4">
                <p className="leading-loose" lang="ja">
                  <Rich text={c.example} />
                </p>
                {c.exampleVi && <p className="text-sm text-ink-muted">{c.exampleVi}</p>}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button onClick={() => go(-1)} disabled={i === 0} className="rounded-xl border border-line bg-paper py-3 font-bold text-accent disabled:opacity-40">
          ‹ Trước
        </button>
        <button onClick={() => go(1)} disabled={i === order.length - 1} className="rounded-xl bg-accent py-3 font-bold text-white disabled:opacity-40">
          Sau ›
        </button>
      </div>
      <p className="mt-2 text-center text-xs text-ink-muted lg:hidden">Vuốt trái／phải để đổi thẻ</p>
      <p className="mt-2 hidden text-center text-xs text-ink-muted lg:block">Phím ← → để đổi thẻ, phím cách để lật</p>
    </div>
  );
}

function Quiz({ cards }: { cards: VocabCard[] }) {
  const [items, setItems] = useState(() => makeQuiz(cards));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const done = i >= items.length;
  const q = items[i];
  const marks = useMemo(() => ["①", "②", "③", "④"], []);

  if (cards.length < 4 || items.length === 0) return <p className="text-ink-muted">Cần ít nhất 4 từ khác nhau để tạo bài kiểm tra.</p>;

  if (done) {
    return (
      <div className="rounded-2xl border-2 border-accent bg-paper p-6 text-center">
        <p className="mb-1">Kết quả</p>
        <p className="text-4xl font-extrabold text-accent">
          {score} / {items.length}
        </p>
        <button
          onClick={() => {
            setItems(makeQuiz(cards));
            setI(0);
            setScore(0);
            setPicked(null);
          }}
          className="mt-5 w-full rounded-xl bg-accent py-3 font-bold text-white sm:w-auto sm:px-8"
        >
          Làm lại (câu hỏi mới)
        </button>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-2 text-sm text-ink-muted">
        Câu {i + 1} / {items.length} · Đúng {score}
      </p>
      <div className="mb-3 rounded-2xl border border-line bg-paper p-5 text-center">
        <p className="mb-2 text-sm text-ink-muted">{q.ask}</p>
        <p className={q.promptJa ? "text-4xl font-bold" : "text-2xl font-bold"} lang={q.promptJa ? "ja" : "vi"}>
          {q.prompt}
        </p>
      </div>
      <div className="flex flex-col gap-2">
        {q.options.map((o, oi) => {
          const state = picked === null ? "" : oi === q.answer ? "border-ok bg-ok-soft" : oi === picked ? "border-ng bg-ng-soft" : "opacity-60";
          return (
            <button
              key={oi}
              disabled={picked !== null}
              onClick={() => {
                setPicked(oi);
                if (oi === q.answer) setScore((s) => s + 1);
              }}
              className={`flex items-center gap-3 rounded-xl border border-line bg-paper px-4 py-3 text-left ${state}`}
            >
              <span className="text-ink-muted">{marks[oi]}</span>
              <span lang="ja">{o}</span>
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <button
          onClick={() => {
            setI(i + 1);
            setPicked(null);
          }}
          className="mt-4 w-full rounded-xl bg-accent py-3 font-bold text-white"
        >
          {i + 1 < items.length ? "Câu tiếp ›" : "Xem kết quả"}
        </button>
      )}
    </div>
  );
}
