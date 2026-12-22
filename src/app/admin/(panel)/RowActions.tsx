"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import type { ContentType } from "@/lib/schema";
import { countSubmissions, deleteContent, setPublished } from "./actions";

type Props = { type: ContentType; slug: string; title: string; published: boolean; href: string };

const BTN = "rounded-lg border px-3 py-2 text-sm font-semibold disabled:opacity-40 md:py-1.5";

export function RowActions({ type, slug, title, published, href }: Props) {
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const run = (job: () => Promise<string>) =>
    start(async () => {
      setError("");
      try {
        setError(await job());
      } catch {
        setError("Không kết nối được máy chủ. Hãy thử lại.");
      }
    });

  const toggle = () =>
    run(async () => {
      const r = await setPublished(type, slug, !published);
      return r.ok ? "" : r.error;
    });

  const remove = () =>
    run(async () => {
      let subs = 0;
      if (type === "exercise") {
        const c = await countSubmissions(slug);
        if (!c.ok) return c.error;
        subs = c.subs;
      }
      const lost = subs > 0 ? `\n\n${subs} lượt nộp bài của học sinh cũng sẽ bị xóa.` : "";
      if (!window.confirm(`Xóa "${title}"?${lost}\n\nKhông thể khôi phục. Nếu chỉ muốn học sinh không thấy, hãy bấm "Ẩn".`)) return "";
      const r = await deleteContent(type, slug, subs);
      if (r.ok) return "";
      return "subs" in r ? `Vừa có thêm bài nộp (tổng ${r.subs} lượt). Chưa xóa, hãy bấm Xóa lại để xác nhận.` : r.error;
    });

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 md:justify-end">
        {published && (
          <Link href={href} className={`${BTN} border-transparent text-accent`}>
            Xem
          </Link>
        )}
        <Link href={`/admin/edit/${type}/${slug}`} aria-label={`Sửa: ${title}`} className={`${BTN} border-line bg-surface text-accent`}>
          Sửa
        </Link>
        <button onClick={toggle} disabled={pending} aria-label={`${published ? "Ẩn" : "Công khai"}: ${title}`} className={`${BTN} ${published ? "border-line bg-surface" : "border-accent bg-accent text-white"}`}>
          {published ? "Ẩn" : "Công khai"}
        </button>
        <button onClick={remove} disabled={pending} aria-label={`Xóa: ${title}`} className={`${BTN} border-line bg-surface text-ng`}>
          Xóa
        </button>
      </div>
      <p role="alert" className="text-sm text-ng md:text-right">{error}</p>
    </div>
  );
}
