"use client";

import { useMemo, useRef, useState } from "react";
import type { VocabCard } from "@/lib/types";
import { Rich } from "./Rich";

function shuffle<T>(a: T[]) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

export function VocabStudy({ cards }: { cards: VocabCard[] }) {
  const [mode, setMode] = useState<"cards" | "quiz">("cards");
  return (
    <div className="mx-auto max-w-xl">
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
  const touchX = useRef<number | null>(null);
  const c = order[i];

  const go = (d: number) => {
    setFlipped(false);
    setI((x) => Math.min(order.length - 1, Math.max(0, x + d)));
  };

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
        className="flip h-72 cursor-pointer select-none md:h-80"
        onClick={() => setFlipped((f) => !f)}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
      >
        <div className={`flip-inner h-full ${flipped ? "flipped" : ""}`}>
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
      <p className="mt-2 text-center text-xs text-ink-muted">Trên điện thoại có thể vuốt trái／phải để đổi thẻ</p>
    </div>
  );
}

type QuizItem = { prompt: string; promptJa: boolean; ask: string; options: string[]; answer: number };

function makeQuiz(cards: VocabCard[]): QuizItem[] {
  const pick = shuffle(cards).slice(0, 10);
  return pick.map((c, idx) => {
    const kind = idx % 3; // 0: 単語→意味, 1: 意味→単語, 2: 単語→読み方
    const others = shuffle(cards.filter((o) => o !== c)).slice(0, 3);
    const field = (x: VocabCard) => (kind === 0 ? x.meaning : kind === 1 ? x.word : x.reading);
    const opts = shuffle([c, ...others]);
    return {
      prompt: kind === 1 ? c.meaning : c.word,
      promptJa: kind !== 1,
      ask: kind === 0 ? "Nghĩa của từ này là gì?" : kind === 1 ? "Từ nào có nghĩa này?" : "Cách đọc của từ này là gì?",
      options: opts.map(field),
      answer: opts.indexOf(c),
    };
  });
}

function Quiz({ cards }: { cards: VocabCard[] }) {
  const [items, setItems] = useState(() => makeQuiz(cards));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const done = i >= items.length;
  const q = items[i];
  const marks = useMemo(() => ["①", "②", "③", "④"], []);

  if (cards.length < 4) return <p className="text-ink-muted">Cần ít nhất 4 từ để tạo bài kiểm tra.</p>;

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
