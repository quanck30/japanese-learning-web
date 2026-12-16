"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getDone } from "@/lib/student";
import { Hanko } from "./ui";

type Item = { slug: string; title: string; date?: string; kanji: boolean };

// 宿題のうち、この端末でまだ出していないものを上に
export function TodoList({ items }: { items: Item[] }) {
  const [done, setDone] = useState<Record<string, { score: number; total: number }> | null>(null);
  useEffect(() => setDone(getDone()), []);
  if (!done) return <div className="h-40" />;

  const todo = items.filter((i) => !done[i.slug]);
  const finished = items.filter((i) => done[i.slug]);

  if (items.length === 0) return <p className="text-ink-2">Chưa có bài tập nào.</p>;

  return (
    <div>
      {todo.length === 0 ? (
        <p className="rounded-lg bg-ok-soft px-4 py-3 text-ok">Bạn đã làm hết bài tập về nhà.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {todo.map((i) => (
            <li key={i.slug}>
              <Link
                href={`/exercise/${i.slug}`}
                className="flex items-center gap-3 rounded-lg border border-rule bg-surface px-4 py-3 hover:border-ai"
              >
                <span className={`size-2.5 shrink-0 rounded-full ${i.kanji ? "bg-ok" : "bg-ai"}`} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{i.title}</span>
                </span>
                <span className="text-sm font-semibold text-ai">Làm bài</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {finished.length > 0 && (
        <ul className="mt-3 flex flex-col">
          {finished.map((i) => (
            <li key={i.slug}>
              <Link href={`/exercise/${i.slug}`} className="flex items-center gap-3 px-1 py-2 text-ink-2 hover:text-ink">
                <Hanko size={26} />
                <span className="min-w-0 flex-1 truncate">{i.title}</span>
                <span className="text-sm">
                  {done[i.slug].score}/{done[i.slug].total}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
