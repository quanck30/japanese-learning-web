"use client";

import Image from "next/image";
import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { getName } from "@/lib/student";

const items = [
  { href: "/", label: "Trang chủ", glyph: "家" },
  { href: "/homework", label: "Bài tập về nhà", short: "BTVN", glyph: "宿" },
  { href: "/grammar", label: "Ngữ pháp", glyph: "文" },
  { href: "/kanji", label: "Kanji", glyph: "漢" },
  { href: "/vocab", label: "Từ vựng", glyph: "語" },
  { href: "/tests", label: "Đề luyện thi", short: "Đề", glyph: "試" },
];

const active = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href));

function useStudentName() {
  const [name, setName] = useState("");
  useEffect(() => {
    setName(getName());
    const on = () => setName(getName());
    window.addEventListener("nihongo:name", on);
    return () => window.removeEventListener("nihongo:name", on);
  }, []);
  return name;
}

export function Sidebar() {
  const path = usePathname();
  const name = useStudentName();
  if (path.startsWith("/admin")) return null;
  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-rule bg-surface md:flex">
      <Link href="/" className="flex items-center gap-3 px-5 pb-6 pt-7">
        <Image src="/image/icon-192.png" alt="" width={40} height={40} className="rounded-lg" />
        <span className="font-maru text-lg font-bold leading-tight text-ai-deep">
          日本語クラス
          <span className="block font-sans text-xs font-normal text-ink-2">Lớp tiếng Nhật</span>
        </span>
      </Link>
      <nav className="flex flex-col gap-0.5 px-3">
        {items.map((it) => {
          const on = active(path, it.href);
          return (
            <Link
              key={it.href}
              href={it.href}
              aria-current={on ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[0.95rem] ${
                on ? "bg-ai-soft font-semibold text-ai-deep" : "text-ink-2 hover:bg-paper hover:text-ink"
              }`}
            >
              <span
                className={`grid size-7 place-items-center rounded-md font-maru text-sm font-bold ${
                  on ? "bg-ai text-white" : "bg-paper text-ink-2"
                }`}
              >
                {it.glyph}
              </span>
              {it.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto border-t border-rule px-5 py-4 text-sm">
        <p className="text-ink-2">Đang học với tên</p>
        <p className="truncate font-semibold">{name || "Chưa nhập tên"}</p>
      </div>
    </aside>
  );
}

// 回線が遅いときも、押したことがすぐ分かるように印を出す（Link の中でだけ使える）
function TabGlyph({ glyph, on }: { glyph: string; on: boolean }) {
  const { pending } = useLinkStatus();
  return (
    <span
      className={`grid size-9 place-items-center rounded-lg font-maru text-base font-bold ${
        on ? "bg-ai text-white" : pending ? "bg-ai/60 text-white motion-safe:animate-pulse" : "text-ink-2"
      }`}
    >
      {glyph}
    </span>
  );
}

export function MobileBar() {
  const path = usePathname();
  const name = useStudentName();
  if (path.startsWith("/admin")) return null;
  return (
    <>
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-rule bg-surface/95 px-4 py-2.5 backdrop-blur md:hidden">
        <Link href="/" className="flex items-center gap-2">
          <Image src="/image/icon-192.png" alt="" width={32} height={32} className="rounded-md" />
          <span className="font-maru font-bold text-ai-deep">日本語クラス</span>
        </Link>
        {name && <span className="max-w-[45%] truncate text-sm text-ink-2">{name}</span>}
      </header>
      {/* 画面の下端はスマホ本体のジェスチャーと重なって押しにくいので、ボタンを少し上げる */}
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-rule bg-surface/95 pb-[max(0.875rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
        <div className="grid grid-cols-6">
          {items.map((it) => {
            const on = active(path, it.href);
            return (
              <Link
                key={it.href}
                href={it.href}
                aria-current={on ? "page" : undefined}
                className={`flex min-h-16 touch-manipulation flex-col items-center justify-center gap-0.5 text-[11px] active:bg-ai-soft ${on ? "font-semibold text-ai-deep" : "text-ink-2"}`}
              >
                <TabGlyph glyph={it.glyph} on={on} />
                {it.short ?? it.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
