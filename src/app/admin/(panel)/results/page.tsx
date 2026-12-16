import { submissions, exercises } from "@/lib/mock";
import { requireAdmin } from "@/lib/auth";

const fmt = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleString("vi-VN", { timeZone: "Asia/Tokyo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
};

export default async function Results() {
  await requireAdmin();
  const title = (slug: string) => exercises.find((e) => e.slug === slug)?.title ?? slug;
  return (
    <div>
      <h1 className="mb-1 text-xl font-bold">Kết quả</h1>
      <p className="mb-4 text-sm text-ink-muted">Tất cả các lần nộp, mới nhất ở trên.</p>
      <select className="mb-3 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm sm:w-80">
        <option>Tất cả bài</option>
        {exercises.map((e) => (
          <option key={e.slug}>{e.title}</option>
        ))}
      </select>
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
            {submissions.map((s) => (
              <tr key={s.id}>
                <td className="whitespace-nowrap px-3 py-2.5 text-ink-muted">{fmt(s.createdAt)}</td>
                <td className="px-3 py-2.5">
                  <div className="font-semibold">{s.studentName}</div>
                  <div className="text-xs text-ink-muted sm:hidden">{title(s.exerciseSlug)}</div>
                </td>
                <td className="hidden px-3 py-2.5 sm:table-cell">{title(s.exerciseSlug)}</td>
                <td className="whitespace-nowrap px-3 py-2.5 text-right font-bold">
                  {s.score}/{s.total}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
