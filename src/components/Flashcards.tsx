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
  const [enter, setEnter] = useState(""); // 次に出るカードの動き（globals.css のクラス名）
  const drag = useRef<{ x: number; y: number; time: number; on: boolean; scrollY: number | null } | null>(null);
  const dragged = useRef(false); // 直前の操作がドラッグなら、その後の click でめくらない
  const ghosts = useRef<HTMLDivElement>(null);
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
    setEnter("card-in");
    toFront();
    saveRound(slug, cards, r);
  };
  const reset = () => {
    start(newRound(allCards(cards)));
    clearRound(slug);
  };

  const done = !!round && round.pos >= round.queue.length;
  const reviewing = back > 0;
  const canRate = !!round && !done && !reviewing; // めくらなくても評価できる

  const flip = () => {
    keepFocus();
    setFlipped((f) => !f);
  };
  const grade = (remembered: boolean) => {
    if (!canRate) return;
    flyOut(remembered);
    start(rate(round, remembered));
  };

  // カードを横に dx だけずらす。スワイプ中は毎回描き直さず、DOM を直接動かす
  const place = (dx: number, animate = false) => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transition = animate ? "transform 0.25s" : "none";
    el.style.transform = dx ? `translateX(${dx}px) rotate(${dx / 22}deg)` : "";
    el.style.setProperty("--yes", String(canRate ? Math.min(1, Math.max(0, dx / 60)) : 0));
    el.style.setProperty("--no", String(canRate ? Math.min(1, Math.max(0, -dx / 60)) : 0));
  };
  // 今のカードの写しを飛ばす。本物はすぐ次のカードになるので、続けて素早く操作できる
  const flyOut = (remembered: boolean) => {
    const el = cardRef.current;
    if (el && ghosts.current && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const ghost = el.cloneNode(true) as HTMLElement;
      const sign = remembered ? 1 : -1;
      ghost.style.height = `${el.offsetHeight}px`;
      ghost.style.setProperty(remembered ? "--yes" : "--no", "1");
      // 写しの中では、出てくる動きをもう一度再生しない
      ghost.querySelector(".flip-inner")?.classList.remove("card-in", "card-back");
      ghosts.current.append(ghost);
      ghost.animate(
        [
          { transform: el.style.transform || "translateX(0) rotate(0deg)", opacity: 1 },
          { opacity: 1, offset: 0.5 },
          { transform: `translateX(${sign * 560}px) rotate(${sign * 24}deg)`, opacity: 0 },
        ],
        { duration: 380, easing: "ease-out", fill: "forwards" },
      ).onfinish = () => ghost.remove();
    }
    drag.current = null;
    place(0);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    dragged.current = false;
    if (e.isPrimary && e.button === 0) drag.current = { x: e.clientX, y: e.clientY, time: e.timeStamp, on: false, scrollY: null };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || !e.isPrimary) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.on) {
      if (Math.hypot(dx, dy) < 8) return;
      dragged.current = true;
      // 親指の動きは斜めや弧になりやすいので、出だしが縦でも、横に動いた時点でスワイプにする
      const sideways = Math.abs(dx) > Math.abs(dy) || (Math.abs(dx) > 24 && Math.abs(dx) > Math.abs(dy) * 0.6);
      if (!sideways) {
        // ほぼ縦の動き：ブラウザに任せるとスワイプが打ち切られるので、ここでページを動かす
        if (e.pointerType !== "mouse") {
          d.scrollY ??= window.scrollY + dy;
          window.scrollTo(0, d.scrollY - dy);
        }
        return;
      }
      d.on = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    place(dx);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || !e.isPrimary) return;
    drag.current = null;
    if (!d.on) return;
    const dx = e.clientX - d.x;
    const quick = Math.abs(dx) > 30 && Math.abs(dx) / (e.timeStamp - d.time) > 0.25; // 短くても素早く払えばよい
    if (Math.abs(dx) <= 60 && !quick) place(0, true);
    else if (canRate) grade(dx > 0);
    else {
      // 見返し中は評価せず、今のカードの方へ1枚進む
      place(0);
      look(back - 1);
    }
  };
  const onPointerCancel = () => {
    if (drag.current?.on) place(0, true);
    drag.current = null;
  };
  const look = (n: number) => {
    if (!round || n < 0 || n > round.pos || n === back) return;
    setBack(n);
    setEnter(n > back ? "card-back" : "card-in");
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

      <div className="@container relative">
        {/* 下に重なっている次のカード */}
        {(reviewing || round.pos < round.queue.length - 1) && <div className="absolute inset-0 scale-[0.94] rounded-2xl bg-ai/50" aria-hidden />}
        <div
          ref={cardRef}
          // 指の動きはすべてこちらで受ける（pan-y を許すと、少し斜めのスワイプがスクロールに取られて消える）。拡大だけ残す
          className="flip relative touch-pinch-zoom select-none"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
          onClickCapture={(e) => {
            // キーボードによる click（detail = 0）は止めない
            if (dragged.current && e.detail > 0) e.stopPropagation();
          }}
        >
          <div key={turn} className={`flip-inner min-h-[300px] md:min-h-[330px] ${enter} ${flipped ? "flipped" : ""}`}>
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
          {/* スワイプ中に出る印 */}
          <span className="pointer-events-none absolute left-4 top-12 -rotate-12 rounded-lg border-2 border-white bg-ok px-3 py-1 text-lg font-bold text-white opacity-[var(--yes,0)]" aria-hidden>
            ○ Nhớ rồi
          </span>
          <span className="pointer-events-none absolute right-4 top-12 rotate-12 rounded-lg border-2 border-white bg-shu px-3 py-1 text-lg font-bold text-white opacity-[var(--no,0)]" aria-hidden>
            ✕ Chưa nhớ
          </span>
        </div>
        <div ref={ghosts} className="pointer-events-none absolute inset-0 *:absolute! *:inset-x-0 *:top-0" inert aria-hidden />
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
      <p className="mt-1 text-center text-xs text-ink-2 lg:hidden">Vuốt trái: Chưa nhớ · Vuốt phải: Nhớ rồi · Không cần lật thẻ</p>
      <p className="mt-1 hidden text-center text-xs text-ink-2 lg:block">Phím cách: lật · 1 / kéo trái: Chưa nhớ · 2 / kéo phải: Nhớ rồi</p>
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
