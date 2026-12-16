import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { adminDb } from "@/lib/supabase";
import { ExerciseFilter } from "./ExerciseFilter";

const PER_PAGE = 100;

const fmt = (iso: string) =>
  new Date(iso).toLocaleString("vi-VN", { timeZone: "Asia/Tokyo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

type Row = { id: number; exercise_slug: string; name: string; score: number; total: number; created_at: string };

export default async function Results({ searchParams }: { searchParams: Promise<{ slug?: string; page?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const slug = typeof sp.slug === "string" ? sp.slug : "";
  const page = Math.max(1, Math.trunc(Number(sp.page)) || 1);

  const db = adminDb();
  let q = db.from("submissions").select("id,exercise_slug,name,score,total,created_at");
  let c = db.from("submissions").select("id", { count: "exact", head: true });
  if (slug) {
    q = q.eq("exercise_slug", slug);
    c = c.eq("exercise_slug", slug);
  }
  const [subs, count, exs] = await Promise.all([
    q.order("created_at", { ascending: false }).order("id", { ascending: false }).range((page - 1) * PER_PAGE, page * PER_PAGE - 1),
    c,
    db.from("exercises").select("slug,title").order("lesson_date", { ascending: false, nullsFirst: false }),
  ]);
  const error = subs.error ?? count.error ?? exs.error;
  if (error) throw new Error(error.message);

  const rows = (subs.data ?? []) as Row[];
  const exercises = (exs.data ?? []) as { slug: string; title: string }[];
  const titles = new Map(exercises.map((e) => [e.slug, e.title]));
  const title = (s: string) => titles.get(s) ?? s;
  const total = count.count ?? 0;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const href = (n: number) => `/admin/results?${new URLSearchParams({ ...(slug ? { slug } : {}), page: String(n) })}`;

  return (
    <div>
      <h1 className="mb-1 text-xl font-bold">Kết quả</h1>
      <p className="mb-4 text-sm text-ink-muted">Tất cả các lần nộp, mới nhất ở trên. Có {total} lượt. Bấm vào tên để xem sai câu nào.</p>
      <ExerciseFilter exercises={exercises} value={slug} />
      {rows.length === 0 ? (
        <p className="rounded-xl border border-line bg-paper p-6 text-center text-ink-muted">Chưa có bài nộp nào.</p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-line bg-paper">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 text-left text-ink-muted">
              <tr>
                <th className="px-3 py-2">Thời gian</th>
                <th className="px-3 py-2">Tên</th>
                <th className="hidden px-3 py-2 sm:table-cell">Bài</th>
                <th className="px-3 py-2 text-right">Điểm</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((s) => (
                <tr key={s.id}>
                  <td className="whitespace-nowrap px-3 py-2.5 text-ink-muted">{fmt(s.created_at)}</td>
                  <td className="px-3 py-2.5">
                    <Link href={`/admin/results/${s.id}`} className="font-semibold text-accent underline-offset-4 [overflow-wrap:anywhere] hover:underline">{s.name}</Link>
                    <div className="text-xs text-ink-muted sm:hidden">{title(s.exercise_slug)}</div>
                  </td>
                  <td className="hidden px-3 py-2.5 sm:table-cell">{title(s.exercise_slug)}</td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right font-bold">
                    {s.score}/{s.total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-4 text-sm">
          {page > 1 && <Link href={href(page - 1)} className="font-semibold text-accent">‹ Mới hơn</Link>}
          <span>{page} / {pages}</span>
          {page < pages && <Link href={href(page + 1)} className="font-semibold text-accent">Cũ hơn ›</Link>}
        </div>
      )}
    </div>
  );
}
