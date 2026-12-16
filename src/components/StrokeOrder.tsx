"use client";

import { useEffect, useRef, useState } from "react";
import strokes from "@/data/strokes.json";

// 筆順データ：KanjiVG（CC BY-SA 3.0）
const DATA = strokes as Record<string, string[]>;
const STROKE_MS = 550;

export function StrokeOrder({ char, size = 200 }: { char: string; size?: number }) {
  const paths = DATA[char];
  const [shown, setShown] = useState(paths?.length ?? 0); // 何画目まで表示するか
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  if (!paths) {
    return (
      <div className="grid place-items-center rounded-xl border border-line bg-bg text-6xl" style={{ width: size, height: size }}>
        {char}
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
    setShown((s) => (s >= paths.length ? 1 : s + 1));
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
    </div>
  );
}
