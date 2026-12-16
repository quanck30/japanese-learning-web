"use client";

import { useEffect, useRef, useState } from "react";
import { ignoreKey } from "@/lib/keys";

const STROKE_MS = 550;

// 最後の画の次は1画目に戻る
const nextStroke = (s: number, total: number) => (s >= total ? 1 : s + 1);

// paths：筆順データ（DB の kanji_strokes。KanjiVG, CC BY-SA 3.0）。無ければ字だけを表示する
export function StrokeOrder({ char, paths, size = 200 }: { char: string; paths?: string[]; size?: number }) {
  const [shown, setShown] = useState(paths?.length ?? 0); // 何画目まで表示するか
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  // ← → キーで1画ずつ戻る・進む
  const total = paths?.length ?? 0;
  useEffect(() => {
    if (!total) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (ignoreKey(e)) return;
      e.preventDefault();
      if (timer.current) clearTimeout(timer.current);
      setPlaying(false);
      setShown((s) => (e.key === "ArrowRight" ? nextStroke(s, total) : Math.max(1, s - 1)));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [total]);

  if (!paths) {
    return (
      <div className="flex flex-col items-center gap-2">
        <div className="denjikaku grid place-items-center border border-shu/30 bg-surface font-serif text-8xl" style={{ width: size, height: size }} lang="ja">
          {char}
        </div>
        <p className="text-sm text-ink-muted">Chưa có dữ liệu nét viết</p>
      </div>
    );
  }

  const play = () => {
    if (timer.current) clearTimeout(timer.current);
    setPlaying(true);
    setShown(0);
    let i = 0;
    const tick = () => {
      i += 1;
      setShown(i);
      if (i < paths.length) timer.current = setTimeout(tick, STROKE_MS);
      else setPlaying(false);
    };
    timer.current = setTimeout(tick, 200);
  };

  const step = () => {
    if (timer.current) clearTimeout(timer.current);
    setPlaying(false);
    setShown((s) => nextStroke(s, paths.length));
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <svg viewBox="0 0 109 109" width={size} height={size} className="denjikaku border border-shu/30 bg-surface" aria-label={`Thứ tự nét chữ ${char}`}>
        {/* 下書き（薄く） */}
        {paths.map((d, i) => (
          <path key={`g${i}`} d={d} fill="none" stroke="#e2e8f0" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        ))}
        {/* 書いた画 */}
        {paths.slice(0, shown).map((d, i) => (
          <path
            key={`s${i}-${shown === i + 1 ? "new" : "old"}`}
            d={d}
            fill="none"
            stroke={i === shown - 1 ? "#c8372d" : "#1b2330"}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            style={
              i === shown - 1
                ? { strokeDasharray: 1, strokeDashoffset: 1, animation: `draw ${STROKE_MS - 80}ms ease-out forwards` }
                : undefined
            }
          />
        ))}
        <style>{`@keyframes draw { to { stroke-dashoffset: 0; } }`}</style>
      </svg>
      <div className="flex items-center gap-2 text-sm">
        <button onClick={play} disabled={playing} className="rounded-lg bg-ai px-3 py-1.5 font-semibold text-white disabled:opacity-50">
          Xem cách viết
        </button>
        <button onClick={step} className="rounded-lg border border-rule bg-surface px-3 py-1.5 font-semibold text-ai-deep">
          Từng nét
        </button>
        <span className="text-ink-muted">
          {shown}/{paths.length} nét
        </span>
      </div>
      <p className="hidden text-xs text-ink-muted lg:block">Phím ← → để lùi / tiến từng nét</p>
    </div>
  );
}
