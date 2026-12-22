"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ContentPreview } from "@/components/ContentPreview";
import { checkContent, saveContent, type CheckResult, type EditTarget } from "./actions";

type Edit = EditTarget & { title: string; json: string };

function parseObject(text: string): Record<string, unknown> | null {
  try {
    const v: unknown = JSON.parse(text);
    return typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

const str = (v: unknown) => (typeof v === "string" ? v : "");
const FIELD = "mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-base font-normal disabled:opacity-50";

// edit があれば、保存済みのコンテンツの編集画面になる
export function ImportForm({ edit }: { edit?: Edit }) {
  const [text, setText] = useState(edit?.json ?? "");
  const [savedText, setSavedText] = useState(edit?.json ?? "");
  const [copied, setCopied] = useState("");
  const [res, setRes] = useState<CheckResult | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();

  const target = edit && { type: edit.type, slug: edit.slug };
  const obj = edit ? parseObject(text) : null;

  const change = (next: string) => {
    setText(next);
    setRes(null);
    setSaved(false);
    setCopied("");
  };

  // タイトルと日付の欄は、JSON の中身を直接書き換える（データの元は JSON だけ）
  const setField = (key: "title" | "lessonDate", value: string) => {
    if (!obj) return;
    const next = { ...obj, [key]: value };
    if (key === "lessonDate") {
      delete next.lesson_date; // 別名と両方残ると食い違う
      if (!value && edit?.type === "exercise") delete next.lessonDate;
    }
    change(JSON.stringify(next, null, 2));
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied("Đã copy ✓");
    } catch {
      setCopied("Không copy được, hãy chọn và copy trong ô JSON.");
    }
  };

  const run = (job: () => Promise<void>) =>
    start(async () => {
      try {
        await job();
      } catch {
        setRes({ ok: false, errors: ["Không kết nối được máy chủ. Hãy thử lại."] });
      }
    });

  const check = () =>
    run(async () => {
      setSaved(false);
      setRes(await checkContent(text, target));
    });

  const save = () =>
    run(async () => {
      const r = await saveContent(text, target);
      if (r.ok) {
        setSaved(true);
        setSavedText(text);
      } else setRes(r);
    });

  return (
    <div className="mx-auto max-w-3xl">
      {edit ? (
        <>
          <Link href="/admin" className="text-sm font-semibold text-accent">‹ Nội dung</Link>
          <h1 className="mt-2 text-xl font-bold [overflow-wrap:anywhere]">Sửa: {edit.title}</h1>
          <p className="mb-4 text-xs text-ink-muted">{edit.slug}</p>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row">
            <label className="flex-1 text-sm font-semibold">
              Tiêu đề
              <input value={str(obj?.title)} onChange={(e) => setField("title", e.target.value)} disabled={pending || !obj} className={FIELD} />
            </label>
            {edit.type !== "vocab" && (
              <label className="text-sm font-semibold sm:w-48">
                Ngày học
                <input type="date" value={str(obj?.lessonDate ?? obj?.lesson_date)} onChange={(e) => setField("lessonDate", e.target.value)} disabled={pending || !obj} className={FIELD} />
              </label>
            )}
          </div>
          {!obj && <p className="mb-4 text-sm text-ng">JSON bên dưới đang sai cú pháp. Sửa lại thì mới dùng được các ô này.</p>}
          {edit.type !== "vocab" && (
            <p className="mb-4 text-sm text-ink-muted">Ngày được lưu riêng ở từng bài: trang ngữ pháp / Kanji và BTVN của cùng buổi phải đổi ở từng cái.</p>
          )}
          <div className="mb-2 flex flex-wrap items-center gap-3">
            <h2 className="text-sm font-semibold">Toàn bộ nội dung (JSON)</h2>
            <button type="button" onClick={copy} className="rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-semibold text-accent">
              Copy JSON
            </button>
            <span role="status" className="text-sm text-ink-muted">{copied}</span>
          </div>
          {edit.type === "exercise" && (
            <p className="mb-2 text-sm text-ink-muted">
              Giữ nguyên <code>id</code> của các câu hỏi, vì bài học sinh đã nộp được đối chiếu theo <code>id</code>.
            </p>
          )}
        </>
      ) : (
        <>
          <h1 className="mb-1 text-xl font-bold">Thêm / cập nhật nội dung</h1>
          <p className="mb-4 text-sm text-ink-muted">
            Dán đoạn JSON Claude tạo vào đây. Loại nội dung được nhận biết từ <code>&quot;type&quot;</code>. Trùng <code>slug</code> thì ghi đè bản cũ.
          </p>
        </>
      )}
      <textarea
        value={text}
        onChange={(e) => change(e.target.value)}
        disabled={pending}
        aria-label="JSON"
        placeholder='{ "type": "exercise", "slug": "...", ... }'
        className="h-72 w-full rounded-xl border border-line bg-surface p-3 font-mono text-base md:text-sm"
        spellCheck={false}
      />
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <button onClick={check} disabled={pending || !text.trim()} className="rounded-lg border border-accent bg-surface px-5 py-2.5 font-bold text-accent disabled:opacity-40">
          Kiểm tra
        </button>
        <button onClick={save} disabled={pending || (edit ? text === savedText || res?.ok === false : !res?.ok || saved)} className="rounded-lg bg-accent px-5 py-2.5 font-bold text-white disabled:opacity-40">
          {edit ? "Lưu thay đổi" : res?.ok && res.exists ? "Lưu (ghi đè)" : "Lưu"}
        </button>
        {pending && <span className="self-center text-sm text-ink-muted">Đang xử lý…</span>}
      </div>

      <div aria-live="polite">
        {res && !res.ok && (
          <div className="mt-4 rounded-xl border border-ng bg-ng-soft p-4 text-sm">
            <p className="mb-1 font-bold text-ng">Có {res.errors.length} lỗi, chưa lưu được:</p>
            <ul className="list-disc pl-5">
              {res.errors.map((e, i) => (
                <li key={i} className="break-words">{e}</li>
              ))}
            </ul>
          </div>
        )}
        {saved && (
          <p className="mt-4 rounded-xl border border-ok bg-ok-soft p-4 text-sm font-bold text-ok">
            ✓ Đã lưu vào database.{" "}
            <Link href="/admin" className="underline">Xem danh sách</Link>
          </p>
        )}
        {!edit && res?.ok && !saved && res.exists && (
          <p className="mt-4 rounded-xl border border-kin p-4 text-sm">
            Đã có nội dung với slug <code className="font-bold">{res.content.slug}</code>. Nếu lưu, bản cũ sẽ bị ghi đè.
          </p>
        )}
      </div>
      {res?.ok && <ContentPreview c={res.content} />}
    </div>
  );
}
