"use client";

import { useState } from "react";
import { Pill } from "@/components/ui";

const TYPE_LABEL: Record<string, string> = {
  exercise: "Bài tập / Đề",
  grammar: "Ngữ pháp",
  kanji: "Kanji",
  vocab: "Từ vựng",
};

type Check = { ok: true; type: string; title: string; slug: string; summary: string } | { ok: false; errors: string[] };

// 画面確認用の簡易チェック（本番はZodで厳密に検証する）
function check(text: string): Check {
  let j: Record<string, unknown>;
  try {
    j = JSON.parse(text);
  } catch (e) {
    return { ok: false, errors: [`JSON không hợp lệ: ${(e as Error).message}`] };
  }
  const errors: string[] = [];
  const type = String(j.type ?? "");
  if (!TYPE_LABEL[type]) errors.push('Thiếu hoặc sai "type" (exercise / grammar / kanji / vocab)');
  if (!j.slug || !/^[a-z0-9-]+$/.test(String(j.slug))) errors.push('"slug" chỉ gồm chữ thường, số và dấu -');
  if (!j.title) errors.push('Thiếu "title"');
  let summary = "";
  if (type === "exercise") {
    const secs = (j.sections as { title?: string; questions?: { id?: string; options?: unknown[]; answer?: number; type?: string; accept?: unknown[] }[] }[]) ?? [];
    let n = 0;
    secs.forEach((s, si) =>
      (s.questions ?? []).forEach((q) => {
        n++;
        const where = `${s.title ?? `Phần ${si + 1}`} – câu ${q.id ?? "?"}`;
        if (q.type === "input") {
          if (!q.accept?.length) errors.push(`${where}: thiếu "accept"`);
        } else {
          const len = q.options?.length ?? 0;
          if (len < 2 || len > 4) errors.push(`${where}: "options" phải có 2–4 lựa chọn`);
          if (!q.answer || q.answer < 1 || q.answer > len) errors.push(`${where}: "answer" nằm ngoài số lựa chọn`);
        }
      }),
    );
    summary = `${secs.length} phần · ${n} câu`;
  } else if (type === "grammar") summary = `${(j.patterns as unknown[])?.length ?? 0} mẫu ngữ pháp`;
  else if (type === "kanji") summary = `${(j.kanji as unknown[])?.length ?? 0} chữ Kanji`;
  else if (type === "vocab") summary = `${(j.cards as unknown[])?.length ?? 0} từ`;
  if (errors.length) return { ok: false, errors };
  return { ok: true, type, title: String(j.title), slug: String(j.slug), summary };
}

export default function ImportPage() {
  const [text, setText] = useState("");
  const [res, setRes] = useState<Check | null>(null);
  const [saved, setSaved] = useState(false);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-1 text-xl font-bold">Thêm / cập nhật nội dung</h1>
      <p className="mb-4 text-sm text-ink-muted">
        Dán đoạn JSON Claude tạo vào đây. Loại nội dung được nhận biết từ <code>&quot;type&quot;</code>. Trùng <code>slug</code> thì ghi đè bản cũ.
      </p>
      <textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setRes(null);
          setSaved(false);
        }}
        placeholder='{ "type": "exercise", "slug": "...", ... }'
        className="h-72 w-full rounded-xl border border-line bg-paper p-3 font-mono text-sm"
        spellCheck={false}
      />
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <button onClick={() => setRes(check(text))} className="rounded-lg border border-accent bg-paper px-5 py-2.5 font-bold text-accent">
          Kiểm tra
        </button>
        <button
          disabled={!res?.ok}
          onClick={() => setSaved(true)}
          className="rounded-lg bg-accent px-5 py-2.5 font-bold text-white disabled:opacity-40"
        >
          Lưu
        </button>
      </div>

      {res && !res.ok && (
        <div className="mt-4 rounded-xl border border-ng bg-ng-soft p-4 text-sm">
          <p className="mb-1 font-bold text-ng">Có {res.errors.length} lỗi, chưa lưu được:</p>
          <ul className="list-disc pl-5">
            {res.errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      )}
      {res?.ok && (
        <div className="mt-4 rounded-xl border border-ok bg-ok-soft p-4 text-sm">
          <div className="mb-1 flex items-center gap-2">
            <Pill tone="kanji">{TYPE_LABEL[res.type]}</Pill>
            <span className="font-bold">{res.title}</span>
          </div>
          <p className="text-ink-muted">
            {res.slug} · {res.summary}
          </p>
          {saved && <p className="mt-2 font-bold text-ok">✓ Đã lưu (bản giao diện: chưa nối database)</p>}
        </div>
      )}
    </div>
  );
}
