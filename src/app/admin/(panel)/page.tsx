import Link from "next/link";
import { Pill } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { fmtDate } from "@/lib/format";
import { CONTENT_TABLE, summarize, type Content } from "@/lib/schema";
import { adminDb } from "@/lib/supabase";
import { RowActions } from "./RowActions";

type DbRow = { slug: string; title: string; lesson_date: string | null; published: boolean; data: Content };

const PATH = { exercise: "/exercise", grammar: "/grammar", kanji: "/kanji", vocab: "/vocab" };
const TYPES = ["BTVN", "BT Kanji", "Đề", "Ngữ pháp", "Kanji", "Từ vựng"];

function typeLabel(c: Content) {
  if (c.type === "grammar") return "Ngữ pháp";
  if (c.type === "kanji") return "Kanji";
  if (c.type === "vocab") return "Từ vựng";
  if (c.kind === "test") return "Đề";
  return c.category === "kanji" ? "BT Kanji" : "BTVN";
}

async function loadRows() {
  const db = adminDb();
  const lists = await Promise.all(
    Object.values(CONTENT_TABLE).map(async (t) => {
      const { data, error } = await db.from(t).select("slug,title,lesson_date,published,data");
      if (error) throw new Error(`${t}: ${error.message}`);
      return data as DbRow[];
    }),
  );
  return lists
    .flat()
    .map((r) => ({ slug: r.slug, title: r.title, date: r.lesson_date ?? undefined, published: r.published, contentType: r.data.type, type: typeLabel(r.data), href: `${PATH[r.data.type]}/${r.slug}`, size: summarize(r.data) }))
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
}

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  await requireAdmin();
  const { type } = await searchParams;
  const all = await loadRows();
  const rows = type ? all.filter((r) => r.type === type) : all;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">Nội dung</h1>
        <Link href="/admin/import" className="rounded-lg bg-accent px-4 py-2 text-sm font-bold text-white">
          ＋ Thêm bằng JSON
        </Link>
      </div>
      <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1">
        {["", ...TYPES].map((t) => (
          <Link
            key={t}
            href={t ? `/admin?type=${encodeURIComponent(t)}` : "/admin"}
            className={`whitespace-nowrap rounded-full border px-3 py-1 text-sm ${t === (type ?? "") ? "border-accent bg-accent text-white" : "border-line bg-paper"}`}
          >
            {t || "Tất cả"}
          </Link>
        ))}
      </div>

      {rows.length === 0 && (
        <p className="rounded-xl border border-line bg-paper p-6 text-center text-ink-muted">Chưa có nội dung nào. Bấm “Thêm bằng JSON” để bắt đầu.</p>
      )}

      {/* PC：表 */}
      {rows.length > 0 && (
        <div className="hidden overflow-hidden rounded-xl border border-line bg-paper md:block">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 text-left text-ink-muted">
              <tr>
                <th className="px-3 py-2">Loại</th>
                <th className="px-3 py-2">Tiêu đề</th>
                <th className="px-3 py-2">Buổi</th>
                <th className="px-3 py-2">Quy mô</th>
                <th className="px-3 py-2">Trạng thái</th>
                <th className="px-3 py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={`${r.type}:${r.slug}`}>
                  <td className="px-3 py-2.5"><Pill>{r.type}</Pill></td>
                  <td className="px-3 py-2.5">
                    <div className="font-semibold">{r.title}</div>
                    <div className="text-xs text-ink-muted">{r.slug}</div>
                  </td>
                  <td className="px-3 py-2.5">{fmtDate(r.date) || "—"}</td>
                  <td className="px-3 py-2.5">{r.size}</td>
                  <td className="px-3 py-2.5"><Status on={r.published} /></td>
                  <td className="px-3 py-2.5">
                    <RowActions type={r.contentType} slug={r.slug} title={r.title} published={r.published} href={r.href} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* スマホ：カード */}
      <div className="flex flex-col gap-2 md:hidden">
        {rows.map((r) => (
          <div key={`${r.type}:${r.slug}`} className="rounded-xl border border-line bg-paper p-3">
            <div className="mb-1 flex items-center justify-between">
              <Pill>{r.type}</Pill>
              <Status on={r.published} />
            </div>
            <p className="font-semibold">{r.title}</p>
            <p className="text-xs text-ink-muted">
              {r.date ? `Buổi ${fmtDate(r.date)} · ` : ""}
              {r.size}
            </p>
            <div className="mt-2">
              <RowActions type={r.contentType} slug={r.slug} title={r.title} published={r.published} href={r.href} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Status({ on }: { on: boolean }) {
  return <span className={`text-sm font-semibold ${on ? "text-ok" : "text-ink-muted"}`}>{on ? "Công khai" : "Đang ẩn"}</span>;
}
