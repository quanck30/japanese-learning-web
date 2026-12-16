"use client";

import { useEffect, useState } from "react";
import { getDone } from "@/lib/student";
import { Hanko } from "./ui";

// この端末で提出したかどうか：済なら判子と点数
export function DoneBadge({ slug }: { slug: string }) {
  const [done, setDone] = useState<{ score: number; total: number } | null | undefined>(undefined);
  useEffect(() => setDone(getDone()[slug] ?? null), [slug]);
  if (done === undefined) return <span className="w-16" />;
  if (!done) return <span className="w-16 text-right text-sm text-ink-2">Chưa làm</span>;
  return (
    <span className="flex w-16 items-center justify-end gap-2">
      <span className="text-sm font-semibold text-ink-2">
        {done.score}/{done.total}
      </span>
      <Hanko size={34} />
    </span>
  );
}
