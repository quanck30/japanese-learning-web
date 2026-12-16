import Link from "next/link";
import { notFound } from "next/navigation";
import { Passage, Rich } from "@/components/Rich";
import { requireAdmin } from "@/lib/auth";
import { isCorrect, type Answer } from "@/lib/grade";
import { adminDb } from "@/lib/supabase";
import type { Exercise, Question } from "@/lib/types";

type Row = { id: number; exercise_slug: string; name: string; score: number; total: number; answers: Record<string, Answer>; created_at: string };
type State = "ok" | "ng" | "blank" | "new";

const fmt = (iso: string) =>
  new Date(iso).toLocaleString("vi-VN", { timeZone: "Asia/Tokyo", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

const BADGE: Record<State, { text: string; cls: string }> = {
  ok: { text: "○ Đúng", cls: "bg-ok-soft text-ok" },
  ng: { text: "× Sai", cls: "bg-ng-soft text-ng" },
  blank: { text: "Bỏ trống", cls: "bg-ng-soft text-ng" },
  new: { text: "Không có dữ liệu", cls: "bg-slate-100 text-ink-muted" },
};

export default async function ResultDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!/^\d{1,15}$/.test(id)) notFound();

  const db = adminDb();
  const sub = await db.from("submissions").select("id,exercise_slug,name,score,total,answers,created_at").eq("id", Number(id)).maybeSingle();
  if (sub.error) throw new Error(sub.error.message);
  if (!sub.data) notFound();
  const s = sub.data as Row;

  // 非公開の問題でも、結果は見られるようにする
  const exr = await db.from("exercises").select("data").eq("slug", s.exercise_slug).maybeSingle();
  if (exr.error) throw new Error(exr.error.message);
  if (!exr.data) notFound();
  const ex = exr.data.data as Exercise;

  // 提出後に追加された問題は、回答の記録が無い
  const stateOf = (q: Question): State => {
    if (!Object.hasOwn(s.answers, q.id)) return "new";
    const a = s.answers[q.id];
    return isCorrect(q, a) ? "ok" : a === null ? "blank" : "ng";
  };
  const questions = ex.sections.flatMap((x) => x.questions);
  const wrong = questions.filter((q) => ["ng", "blank"].includes(stateOf(q)));
  const sum = (qs: Question[]) => qs.reduce((n, q) => n + (q.points ?? 1), 0);
  // 提出後に問題が上書きされると、今の正解とは合わないことがある
  const changed = sum(questions) !== s.total || sum(questions.filter((q) => stateOf(q) === "ok")) !== s.score;

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/admin/results" className="text-sm font-semibold text-accent">‹ Kết quả</Link>
      <div className="mb-4 mt-2 flex items-start justify-between gap-4 rounded-xl border border-line bg-surface p-4">
        <div className="min-w-0">
          <h1 className="text-xl font-bold [overflow-wrap:anywhere]">{s.name}</h1>
          <p className="text-sm">{ex.title}</p>
          <p className="text-sm text-ink-muted">Nộp lúc {fmt(s.created_at)}</p>
        </div>
        <p className="whitespace-nowrap text-2xl font-bold">
          {s.score}/{s.total}
        </p>
      </div>

      {changed && (
        <p className="mb-4 rounded-xl border border-line bg-surface p-3 text-sm">
          Bài này đã được sửa sau khi học sinh nộp, nên đúng／sai bên dưới có thể khác với điểm lúc nộp.
        </p>
      )}

      <div className="mb-6 rounded-xl border border-line bg-surface p-4">
        {wrong.length === 0 ? (
          <p className="font-semibold text-ok">Không sai câu nào.</p>
        ) : (
          <>
            <p className="mb-2 font-semibold">Sai {wrong.length} câu (bấm để xem):</p>
            <div className="flex flex-wrap gap-2">
              {wrong.map((q) => (
                <a key={q.id} href={`#q-${encodeURIComponent(q.id)}`} className="min-w-10 rounded-lg bg-ng-soft px-3 py-1.5 text-center text-sm font-bold text-ng">
                  {q.id}
                </a>
              ))}
            </div>
          </>
        )}
      </div>

      {ex.sections.map((sec, si) => (
        <section key={si} className="mb-8">
          <h2 className="mb-3" lang="ja">
            <b className="mr-2">{sec.title}</b>
            <span className="text-sm text-ink-muted"><Rich text={sec.instruction} /></span>
          </h2>
          {sec.passage && (
            <details className="mb-3 rounded-xl border border-line bg-surface p-4">
              <summary className="cursor-pointer text-sm font-semibold text-accent">Xem bài đọc</summary>
              <div lang="ja"><Passage text={sec.passage} /></div>
            </details>
          )}
          <ol className="flex flex-col gap-3">
            {sec.questions.map((q) => (
              <QuestionRow key={q.id} q={q} a={s.answers[q.id]} state={stateOf(q)} />
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

function QuestionRow({ q, a, state }: { q: Question; a: Answer | undefined; state: State }) {
  const badge = BADGE[state];
  return (
    <li id={`q-${q.id}`} className={`scroll-mt-16 rounded-xl border bg-surface p-4 ${state === "ng" || state === "blank" ? "border-ng" : "border-line"}`}>
      <div className="mb-2 flex gap-2">
        <span className="font-bold text-accent">{q.id}.</span>
        <span className="min-w-0 flex-1 leading-loose" lang="ja"><Rich text={q.text} /></span>
        <span className={`h-fit whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold ${badge.cls}`}>{badge.text}</span>
      </div>
      {q.type === "input" ? (
        <div className="text-sm">
          {typeof a === "string" && (
            <p>
              Học sinh viết: <b lang="ja" className={`[overflow-wrap:anywhere] ${state === "ok" ? "text-ok" : "text-ng"}`}>{a}</b>
            </p>
          )}
          {state !== "ok" && <p>Đáp án: <b lang="ja" className="text-ok">{q.accept.join(" ／ ")}</b></p>}
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-1 text-sm sm:grid-cols-2">
          {q.options.map((o, i) => {
            const right = i + 1 === q.answer;
            const chosen = i + 1 === a;
            return (
              <li key={i} className={`rounded-lg px-2 py-1.5 ${right ? "bg-ok-soft text-ok" : chosen ? "bg-ng-soft text-ng" : ""}`}>
                <span lang="ja">{i + 1}. <Rich text={o} /></span>
                {(right || chosen) && <b className="ml-2 whitespace-nowrap text-xs">{[right && "✓ Đáp án", chosen && "Học sinh chọn"].filter(Boolean).join(" · ")}</b>}
              </li>
            );
          })}
        </ul>
      )}
      {q.explanation && state !== "ok" && <p className="mt-2 text-sm text-ink-muted"><Rich text={q.explanation} /></p>}
    </li>
  );
}
