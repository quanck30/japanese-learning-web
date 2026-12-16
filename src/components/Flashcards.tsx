"use client";

import { useEffect, useRef, useState } from "react";
import { ignoreKey } from "@/lib/keys";
import type { VocabCard } from "@/lib/types";
import { shuffle } from "@/lib/vocabQuiz";
import { allCards, clearRound, loadRound, markWord, newRound, rate, saveRound, type Round } from "@/lib/vocabRound";
import { Rich } from "./Rich";

const MAX_SEGMENTS = 40; // これより多い単語帳は、区切りのない1本の棒にする
const SMALL_BTN = "min-h-12 rounded-lg px-3 text-sm font-semibold text-ai hover:bg-ai-soft disabled:opacity-40 md:min-h-10";

export function Flashcards({ slug, title, cards }: { slug: string; title: string; cards: VocabCard[] }) {
  const [round, setRound] = useState<Round | null>(null); // null：端末の保存をまだ読んでいない
  const [back, setBack] = useState(0); // 何枚前を見返しているか（0 = 今のカード）
  const [flipped, setFlipped] = useState(false);
  // カードを替えるたびに増やし、めくりの動きを省いて表から出す（戻る途中で次の意味が見えないように）
  const [turn, setTurn] = useState(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const refocus = useRef(false);

  useEffect(() => setRound(loadRound(slug, cards) ?? newRound(allCards(cards))), [slug, cards]);

  // キーボードで操作中なら、面やカードが替わってもフォーカスをカードに残す
  useEffect(() => {
    if (!refocus.current) return;
    refocus.current = false;
    cardRef.current?.querySelector<HTMLElement>(".flip-face:not([inert]) [role=button]")?.focus();
  }, [flipped, turn]);
  const keepFocus = () => {
    const el = document.activeElement;
    refocus.current = !!el && !!cardRef.current?.contains(el) && el.matches(":focus-visible");
  };

  const toFront = () => {
    keepFocus();
    setFlipped(false);
    setTurn((t) => t + 1);
  };
  const start = (r: Round) => {
    setRound(r);
    setBack(0);
    toFront();
    saveRound(slug, cards, r);
  };
  const reset = () => {
    start(newRound(allCards(cards)));
    clearRound(slug);
  };

  const done = !!round && round.pos >= round.queue.length;
  const reviewing = back > 0;
  const canRate = !!round && !done && flipped && !reviewing;

  const flip = () => {
    keepFocus();
    setFlipped((f) => !f);
  };
  const grade = (remembered: boolean) => {
    if (canRate) start(rate(round, remembered));
  };
  const look = (n: number) => {
    if (!round || n < 0 || n > round.pos || n === back) return;
    setBack(n);
    toFront();
  };

  useEffect(() => {
    if (!round || done) return;
    const onKey = (e: KeyboardEvent) => {
      if (ignoreKey(e)) return;
      const key = e.key.toLowerCase();
      if (key === " ") {
        // Tab で選んだボタンやリンクは、スペースで普通に押せるようにする
        if (e.target instanceof HTMLElement && e.target.closest("button, a")) return;
        e.preventDefault();
        if (!e.repeat) flip();
      } else if (key === "arrowleft" || key === "arrowright") {
        e.preventDefault();
        look(back + (key === "arrowleft" ? 1 : -1));
      } else if (!e.repeat && (key === "1" || key === "x")) grade(false);
      else if (!e.repeat && (key === "2" || key === "o")) grade(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!round) return <div className="h-[30rem]" />;
  if (done) {
    return (
      <Finished
        round={round}
        cards={cards}
        onReview={() => start(newRound(round.missed))}
        onRestart={reset}
      />
    );
  }

  const index = round.queue[round.pos - back];
  const c = cards[index];
  const n = round.order.indexOf(index) + 1;
  const total = round.order.length;
  const label = `Thẻ ${n} trên ${total}`;
  const again = !reviewing && round.missed.includes(index);

  return (
    <div className="mx-auto max-w-[440px]">
      <div className="mb-2 flex items-center justify-between text-sm text-ink-2">
        <span>
          {n} / {total}
          {reviewing ? " · Xem lại" : again ? " · Ôn lại" : ""}
        </span>
        <span>
          Nhớ {round.known.length} · Chưa nhớ {round.unknown.length}
        </span>
      </div>
      <Progress round={round} current={index} />

      <div
        ref={cardRef}
        // 横スワイプをブラウザの「戻る」に取られないようにする（縦スクロールと拡大は残す）
        className="flip @container touch-pan-y touch-pinch-zoom select-none"
        onTouchStart={(e) => (touch.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null)}
        onTouchEnd={(e) => {
          if (!touch.current) return;
          const dx = e.changedTouches[0].clientX - touch.current.x;
          const dy = e.changedTouches[0].clientY - touch.current.y;
          touch.current = null;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) grade(dx > 0);
        }}
      >
        <div key={turn} className={`flip-inner min-h-[300px] md:min-h-[330px] ${flipped ? "flipped" : ""}`}>
          {/* 表 */}
          <div className="flip-face overflow-hidden rounded-2xl bg-ai text-white" inert={flipped}>
            <Face label={`${label}, mặt trước: ${c.word}. Bấm để lật`} onFlip={flip} className="relative flex h-full flex-col items-center px-5 py-4 -outline-offset-8 outline-white">
              <span className="absolute -bottom-20 -right-24 size-44 rounded-full border-[24px] md:-bottom-28 md:-right-24 md:size-56 md:border-[28px] border-white/[0.07]" aria-hidden />
              <span className="relative w-full truncate text-left text-xs tracking-wide opacity-75">{title}</span>
              <span
                className="relative my-auto whitespace-nowrap font-jp leading-tight tracking-[0.05em] [--word:64px] md:[--word:84px]"
                // 長い語は、カードの幅に収まるまで小さくする
                style={{ fontSize: `min(var(--word), ${(84 / ([...c.word].length * 1.05)).toFixed(2)}cqw)` }}
                lang="ja"
              >
                {c.word}
              </span>
              <span className="relative text-xs opacity-75">Chạm hoặc phím cách để lật</span>
            </Face>
          </div>

          {/* 裏 */}
          <div className="flip-face flip-back flex flex-col overflow-hidden rounded-2xl border border-rule bg-surface" inert={!flipped}>
            <Face
              label={`${label}, mặt sau: ${[c.word, c.reading, c.meaning].filter(Boolean).join(", ")}. Bấm để lật`}
              onFlip={flip}
              className="flex-1 rounded-t-2xl -outline-offset-4"
            >
              <div className="flex flex-wrap items-baseline gap-x-4 bg-ai-soft px-6 py-3" lang="ja">
                <span className="font-jp text-[34px] leading-snug text-ai-deep">{c.word}</span>
                {c.reading !== c.word && <span className="font-jp text-[17px] text-ai">{c.reading}</span>}
              </div>
              <div className="px-6 py-4">
                <p className="text-[26px] font-bold leading-snug">{c.meaning}</p>
                {c.example && (
                  <div className="mt-3 border-l-[3px] border-shu pl-3">
                    <p className="font-jp leading-loose [&_strong]:text-shu" lang="ja">
                      <Rich text={markWord(c.example, c.word)} />
                    </p>
                    {c.exampleVi && <p className="text-sm text-ink-2">{c.exampleVi}</p>}
                  </div>
                )}
              </div>
            </Face>
            {reviewing ? (
              <button onClick={() => look(0)} className="min-h-12 border-t border-rule font-semibold text-ai -outline-offset-4 hover:bg-ai-soft">
                Về thẻ đang học ›
              </button>
            ) : (
              <div className="grid grid-cols-2 divide-x divide-rule border-t border-rule font-semibold">
                <button onClick={() => grade(false)} disabled={!canRate} className="min-h-12 text-shu -outline-offset-4 hover:bg-shu-soft">
                  ✕ Chưa nhớ
                </button>
                <button onClick={() => grade(true)} disabled={!canRate} className="min-h-12 text-ok -outline-offset-4 hover:bg-ok-soft">
                  ○ Nhớ rồi
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <button onClick={() => look(back + 1)} disabled={back >= round.pos} className={SMALL_BTN}>
          ‹ Thẻ trước
        </button>
        <button onClick={() => start(newRound(shuffle(round.order)))} className={SMALL_BTN}>
          Xáo thẻ
        </button>
        <button onClick={reset} className={SMALL_BTN}>
          Bắt đầu lại
        </button>
      </div>
      <p className="mt-1 text-center text-xs text-ink-2 lg:hidden">Ở mặt sau: vuốt trái = Chưa nhớ, vuốt phải = Nhớ rồi</p>
      <p className="mt-1 hidden text-center text-xs text-ink-2 lg:block">Phím cách: lật · 1: Chưa nhớ · 2: Nhớ rồi · ←: thẻ trước</p>
    </div>
  );
}

// めくれる面。中に段落やふりがなを入れるので button 要素は使わない（スペースは上の onKey が受ける）
function Face({ label, onFlip, className, children }: { label: string; onFlip: () => void; className: string; children: React.ReactNode }) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={onFlip}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.repeat) onFlip();
      }}
      className={`cursor-pointer ${className}`}
    >
      {children}
    </div>
  );
}

function Progress({ round, current }: { round: Round; current: number }) {
  const total = round.order.length;
  if (total > MAX_SEGMENTS) {
    return (
      <div className="mb-4 flex h-1.5 overflow-hidden rounded-full bg-rule" aria-hidden>
        <div className="bg-ok" style={{ width: `${(round.known.length / total) * 100}%` }} />
        <div className="bg-shu" style={{ width: `${(round.unknown.length / total) * 100}%` }} />
      </div>
    );
  }
  const color = (i: number) => (i === current ? "bg-ai" : round.known.includes(i) ? "bg-ok" : round.unknown.includes(i) ? "bg-shu" : "bg-rule");
  return (
    <div className="mb-4 flex gap-1" aria-hidden>
      {round.order.map((i) => (
        <span key={i} className={`h-1.5 flex-1 rounded-full ${color(i)}`} />
      ))}
    </div>
  );
}

function Finished({ round, cards, onReview, onRestart }: { round: Round; cards: VocabCard[]; onReview: () => void; onRestart: () => void }) {
  const total = round.order.length;
  const first = total - round.missed.length;
  return (
    <div className="mx-auto max-w-[440px] rounded-2xl border border-rule bg-surface p-6 text-center">
      <span className="hanko hanko-press leading-none" style={{ width: 104, height: 104, borderWidth: 3 }}>
        <span>
          <span className="block text-[2rem]">{first}</span>
          <span className="block border-t-2 border-shu px-2 pt-0.5 text-base">{total}</span>
        </span>
      </span>
      <p className="mt-4 text-xl font-bold">{first === total ? "Nhớ hết! Giỏi lắm." : "Xong lượt này!"}</p>
      <p className="text-ink-2">
        Nhớ ngay lần đầu {first}/{total} từ.
      </p>
      {round.missed.length > 0 && (
        <div className="mt-5 text-left">
          <h2 className="mb-1 text-sm font-semibold text-ink-2">Các từ từng chưa nhớ</h2>
          <ul className="divide-y divide-rule rounded-lg border border-rule">
            {round.missed.map((i) => (
              <li key={i} className="flex items-baseline justify-between gap-4 px-4 py-2.5">
                <span className="shrink-0 font-jp text-lg" lang="ja">{cards[i].word}</span>
                <span className="text-right">{cards[i].meaning}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-6 flex flex-col gap-2">
        {round.missed.length > 0 && (
          <button onClick={onReview} className="min-h-12 rounded-lg bg-ai px-5 font-semibold text-white hover:bg-ai-deep">
            Ôn lại các từ chưa nhớ
          </button>
        )}
        <button onClick={onRestart} className="min-h-12 rounded-lg border border-rule px-5 font-semibold text-ai-deep hover:border-ai">
          Học lại từ đầu
        </button>
      </div>
    </div>
  );
}
