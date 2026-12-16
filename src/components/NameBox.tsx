"use client";

import { useEffect, useState } from "react";
import { getName, setName } from "@/lib/student";

export function NameBox() {
  const [name, setValue] = useState("");
  const [saved, setSaved] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    const n = getName();
    setSaved(n);
    setValue(n);
    setEditing(!n);
  }, []);

  if (saved === null) return <div className="h-[72px]" />;

  if (!editing && saved) {
    return (
      <div className="flex flex-wrap items-baseline gap-x-3">
        <p className="font-maru text-2xl font-bold md:text-3xl">Chào {saved}</p>
        <button onClick={() => setEditing(true)} className="text-sm text-ai underline-offset-4 hover:underline">
          Không phải bạn? Đổi tên
        </button>
      </div>
    );
  }

  return (
    <form
      className="rounded-xl border border-ai/30 bg-ai-soft p-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return;
        setName(name);
        setSaved(name.trim());
        setEditing(false);
      }}
    >
      <label htmlFor="name" className="mb-1.5 block font-semibold text-ai-deep">
        Nhập tên để bắt đầu
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="name"
          value={name}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Họ và tên"
          className="min-w-0 flex-1 rounded-lg border border-rule bg-surface px-3 py-2.5"
        />
        <button className="rounded-lg bg-ai px-5 py-2.5 font-semibold text-white hover:bg-ai-deep">Lưu tên</button>
      </div>
      <p className="mt-1.5 text-sm text-ink-2">Tên được nhớ trên máy này và tự điền khi nộp bài.</p>
    </form>
  );
}
