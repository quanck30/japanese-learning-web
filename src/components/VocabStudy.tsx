"use client";

import { useMemo, useState } from "react";
import type { VocabCard } from "@/lib/types";
import { makeQuiz } from "@/lib/vocabQuiz";
import { Flashcards } from "./Flashcards";

export function VocabStudy({ slug, title, cards }: { slug: string; title: string; cards: VocabCard[] }) {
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
      {mode === "cards" ? <Flashcards slug={slug} title={title} cards={cards} /> : <Quiz cards={cards} />}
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
