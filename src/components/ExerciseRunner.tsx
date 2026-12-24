"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Rich, Passage } from "./Rich";
import { getName, setName, markDone } from "@/lib/student";
import { gradeExercise, type GradeResult } from "@/app/exercise/[slug]/actions";

export type PublicQuestion =
  | { id: string; type: "choice"; text: string; options: string[] }
  | { id: string; type: "input"; text: string };

export type PublicExercise = {
  slug: string;
  title: string;
  sections: { title: string; instruction: string; passage?: string; audio?: string; questions: PublicQuestion[] }[];
};

const MARKS = ["①", "②", "③", "④"];

export function ExerciseRunner({ ex }: { ex: PublicExercise }) {
  const [name, setNameValue] = useState("");
  const [answers, setAnswers] = useState<Record<string, number | string>>({});
  const [missing, setMissing] = useState<string[]>([]);
  const [result, setResult] = useState<GradeResult | null>(null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => setNameValue(getName()), []);

  const all = ex.sections.flatMap((s) => s.questions);
  // 読解（本文あり）があるときは全体を広く、ないときは中央の1列
  const box = ex.sections.some((s) => s.passage) ? "" : "mx-auto max-w-3xl";
  const byId = result ? Object.fromEntries(result.results.map((r) => [r.id, r])) : {};

  const submit = () => {
    setError("");
    if (!name.trim()) {
      setError("Hãy nhập tên trước khi nộp bài.");
      document.getElementById("student-name")?.focus();
      return;
    }
    const miss = all.filter((q) => answers[q.id] === undefined || answers[q.id] === "").map((q) => q.id);
    setMissing(miss);
    if (miss.length && !confirm(`Còn ${miss.length} câu chưa làm (câu ${miss.join(", ")}). Vẫn nộp bài?`)) {
      document.getElementById(`q-${miss[0]}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    start(async () => {
      try {
        const r = await gradeExercise(ex.slug, name, answers);
        if (!r.ok) {
          setError(r.error);
          return;
        }
        setName(name);
        markDone(ex.slug, r.score, r.total);
        setResult(r);
        setTimeout(() => topRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
      } catch {
        setError("Không gửi được, hãy kiểm tra mạng rồi bấm nộp lại.");
      }
    });
  };

  const retry = () => {
    setAnswers({});
    setResult(null);
    setMissing([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div ref={topRef}>
      {result && (
        <div className={`${box} mb-8 flex flex-col items-center gap-5 rounded-xl border border-rule bg-surface p-5 sm:flex-row sm:p-6`}>
          <span className="hanko hanko-press shrink-0 leading-none" style={{ width: 104, height: 104, borderWidth: 3 }}>
            <span className="text-center">
              <span className="block text-[2rem]">{result.score}</span>
              <span className="block border-t-2 border-shu px-2 pt-0.5 text-base">{result.total}</span>
            </span>
          </span>
          <div className="flex-1 text-center sm:text-left">
            <p className="font-maru text-xl font-bold">
              {result.score === result.total ? "Đúng hết! Giỏi lắm." : `Đúng ${result.results.filter((r) => r.ok).length}/${result.results.length} câu.`}
            </p>
            <p className="mt-1 text-ink-2">Đáp án đúng tô xanh, câu bạn chọn sai tô đỏ. Kéo xuống để xem từng câu.</p>
          </div>
          <button onClick={retry} className="w-full rounded-lg border border-rule px-5 py-2.5 font-semibold text-ai-deep hover:border-ai sm:w-auto">
            Làm lại
          </button>
        </div>
      )}

      <div className={`${box} mb-4`}>
        <label htmlFor="student-name" className="mb-1 block text-sm font-semibold">
          Tên
        </label>
        <input
          id="student-name"
          value={name}
          disabled={!!result}
          onChange={(e) => setNameValue(e.target.value)}
          placeholder="Nhập họ tên"
          maxLength={60}
          className="w-full rounded-lg border border-rule bg-surface px-3 py-2.5 sm:max-w-xs"
        />
      </div>

      {ex.sections.map((s, si) => {
        const questions = (
          <div className="flex flex-col gap-3">
            {s.questions.map((q) => {
              const r = byId[q.id];
              const miss = !result && missing.includes(q.id) && (answers[q.id] === undefined || answers[q.id] === "");
              return (
                <div
                  key={q.id}
                  id={`q-${q.id}`}
                  className={`rounded-xl border bg-surface p-4 md:p-5 ${miss ? "border-ng ring-2 ring-ng-soft" : "border-rule"}`}
                >
                  <div className="mb-2 flex gap-2 font-semibold">
                    <span className="min-w-[2em] font-maru text-ai">{q.id}.</span>
                    <span className="flex-1 font-jp text-[1.05rem] leading-loose" lang="ja">
                      <Rich text={q.text} />
                    </span>
                    {r && (
                      <span
                        className={`h-fit whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          r.ok ? "bg-ok-soft text-ok" : "bg-ng-soft text-ng"
                        }`}
                      >
                        {r.ok ? `○ ${r.points}đ` : "× 0đ"}
                      </span>
                    )}
                  </div>

                  {q.type === "choice" ? (
                    <div className="flex flex-col gap-1">
                      {q.options.map((o, oi) => {
                        const v = oi + 1;
                        const chosen = answers[q.id] === v;
                        const cls = r
                          ? v === r.correct
                            ? "border-ok bg-ok-soft"
                            : chosen
                              ? "border-ng bg-ng-soft"
                              : "border-transparent"
                          : chosen
                            ? "border-accent bg-accent-soft"
                            : "border-transparent hover:bg-accent-soft";
                        return (
                          <label key={oi} className={`flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-2.5 ${cls}`}>
                            <input
                              type="radio"
                              name={`q${q.id}`}
                              className="mt-1.5 size-5 shrink-0 accent-accent"
                              checked={chosen}
                              disabled={!!result}
                              onChange={() => setAnswers((a) => ({ ...a, [q.id]: v }))}
                            />
                            <span className="text-ink-muted">{MARKS[oi]}</span>
                            <span lang="ja" className="font-jp">
                              <Rich text={o} />
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  ) : (
                    <div>
                      <input
                        value={(answers[q.id] as string) ?? ""}
                        disabled={!!result}
                        onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                        placeholder="Gõ bằng hiragana"
                        lang="ja"
                        className={`w-full rounded-lg border px-3 py-2.5 text-lg ${
                          r ? (r.ok ? "border-ok bg-ok-soft" : "border-ng bg-ng-soft") : "border-line"
                        }`}
                      />
                      {r && !r.ok && (
                        <p className="mt-1.5 text-sm">
                          Đáp án: <b lang="ja">{r.correct}</b>
                        </p>
                      )}
                    </div>
                  )}

                  {r?.explanation && <p className="mt-2 rounded-lg bg-bg px-3 py-2 text-sm">💡 <Rich text={r.explanation} /></p>}
                </div>
              );
            })}
          </div>
        );

        return (
          <section key={si} className="mb-8">
            <h2 className={`${box} mb-3 font-jp`} lang="ja">
              <span className="mr-2 rounded-md bg-ai px-2 py-0.5 text-sm font-bold text-white">{s.title}</span>
              <span className="font-semibold"><Rich text={s.instruction} /></span>
            </h2>
            {s.audio && (
              <div className={`${box} mb-3`}>
                <audio controls src={s.audio} className="w-full" />
              </div>
            )}
            {s.passage ? (
              <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr] lg:items-start">
                <div className="min-w-0 rounded-xl border border-rule bg-surface p-5 lg:sticky lg:top-16 lg:max-h-[calc(100vh-5rem)] lg:overflow-auto" lang="ja">
                  <Passage text={s.passage} />
                </div>
                {questions}
              </div>
            ) : (
              <div className="mx-auto max-w-3xl">{questions}</div>
            )}
          </section>
        );
      })}

      {!result && (
        <div className={`${box} pb-6 text-center`}>
          <button
            onClick={submit}
            disabled={pending}
            className="w-full rounded-lg bg-ai py-3.5 text-lg font-semibold text-white hover:bg-ai-deep disabled:opacity-60 sm:w-auto sm:px-14"
          >
            {pending ? "Đang chấm…" : "Nộp bài"}
          </button>
          {error && <p className="mt-2 text-ng">{error}</p>}
        </div>
      )}
    </div>
  );
}
