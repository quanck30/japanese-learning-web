import Link from "next/link";
import type { ReactNode } from "react";

export function Page({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <main className={`mx-auto w-full px-4 py-6 md:px-10 md:py-10 ${wide ? "max-w-6xl" : "max-w-4xl"}`}>{children}</main>
  );
}

// 見出し：上に小さな「どこにいるか」、下に一言の説明
export function Title({ eyebrow, children, sub, side }: { eyebrow?: ReactNode; children: ReactNode; sub?: ReactNode; side?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 md:mb-8">
      <div className="min-w-0">
        {eyebrow && <p className="mb-1 text-sm text-ai">{eyebrow}</p>}
        <h1 className="font-maru text-2xl font-bold leading-snug text-ink md:text-[2rem]">{children}</h1>
        {sub && <p className="mt-1.5 max-w-prose text-ink-2">{sub}</p>}
      </div>
      {side}
    </div>
  );
}

export function Tag({ children, tone = "ai" }: { children: ReactNode; tone?: "ai" | "kanji" | "muted" }) {
  const c = tone === "kanji" ? "bg-ok-soft text-ok" : tone === "muted" ? "bg-paper text-ink-2 border border-rule" : "bg-ai-soft text-ai-deep";
  return <span className={`whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold ${c}`}>{children}</span>;
}
export const Pill = Tag;

// 判子：提出済みの印
export function Hanko({ children = "済", size = 44, press = false }: { children?: ReactNode; size?: number; press?: boolean }) {
  return (
    <span
      className={`hanko ${press ? "hanko-press" : ""}`}
      style={{ width: size, height: size, fontSize: size * 0.48 }}
      aria-label="Đã làm"
    >
      {children}
    </span>
  );
}

export function Button({ href, children, variant = "primary" }: { href: string; children: ReactNode; variant?: "primary" | "ghost" }) {
  const c =
    variant === "primary"
      ? "bg-ai text-white hover:bg-ai-deep"
      : "border border-rule bg-surface text-ai-deep hover:border-ai";
  return (
    <Link href={href} className={`inline-flex w-full items-center justify-center rounded-lg px-5 py-3 font-semibold sm:w-auto ${c}`}>
      {children}
    </Link>
  );
}

// 一覧の1行：左に日付の塊、中央に題名、右に状態
export function ListRow({ href, date, title, meta, right }: { href: string; date?: ReactNode; title: ReactNode; meta?: ReactNode; right?: ReactNode }) {
  return (
    <Link href={href} className="group flex items-center gap-4 border-b border-rule px-1 py-4 last:border-b-0 hover:bg-ai-soft/40 md:px-3">
      {date}
      <div className="min-w-0 flex-1">
        <div className="font-semibold group-hover:text-ai-deep">{title}</div>
        {meta && <div className="mt-0.5 text-sm text-ink-2">{meta}</div>}
      </div>
      {right}
    </Link>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-dashed border-rule bg-surface px-4 py-8 text-center text-ink-2">{children}</p>;
}

export function DateBlock({ date }: { date?: string }) {
  if (!date) return <div className="w-12 shrink-0" />;
  const [, m, d] = date.slice(0, 10).split("-");
  return (
    <div className="w-12 shrink-0 text-center leading-none">
      <div className="font-maru text-2xl font-bold text-ink">{Number(d)}</div>
      <div className="mt-1 text-xs text-ink-2">th {Number(m)}</div>
    </div>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-rule bg-surface ${className}`}>{children}</div>;
}
export const Card = Panel;
