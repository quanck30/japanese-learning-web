import Link from "next/link";
import { Pill } from "@/components/ui";
import { exercises, grammarPages, kanjiSets, vocabDecks, fmtDate } from "@/lib/mock";

type Row = { slug: string; title: string; type: string; date?: string; size: string; href: string };

export default function AdminHome() {
  const rows: Row[] = [
    ...exercises.map((e) => ({
      slug: e.slug,
      title: e.title,
      type: e.kind === "homework" ? (e.category === "kanji" ? "BT Kanji" : "BTVN") : "Đề",
      date: e.lessonDate,
      size: `${e.sections.reduce((n, s) => n + s.questions.length, 0)} câu`,
      href: `/exercise/${e.slug}`,
    })),
    ...grammarPages.map((g) => ({ slug: g.slug, title: g.title, type: "Ngữ pháp", date: g.lessonDate, size: `${g.patterns.length} mẫu`, href: `/grammar/${g.slug}` })),
    ...kanjiSets.map((k) => ({ slug: k.slug, title: k.title, type: "Kanji", date: k.lessonDate, size: `${k.kanji.length} chữ`, href: `/kanji/${k.slug}` })),
    ...vocabDecks.map((d): Row => ({ slug: d.slug, title: d.title, type: "Từ vựng", size: `${d.cards.length} từ`, href: `/vocab/${d.slug}` })),
  ].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));

  const types = ["Tất cả", "BTVN", "BT Kanji", "Đề", "Ngữ pháp", "Kanji", "Từ vựng"];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">Nội dung</h1>
        <Link href="/admin/import" className="rounded-lg bg-accent px-4 py-2 text-sm font-bold text-white">
          ＋ Thêm bằng JSON
        </Link>
      </div>
      <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1">
        {types.map((t, i) => (
          <span key={t} className={`whitespace-nowrap rounded-full border px-3 py-1 text-sm ${i === 0 ? "border-accent bg-accent text-white" : "border-line bg-paper"}`}>
            {t}
          </span>
        ))}
      </div>

      {/* PC：表 */}
      <div className="hidden overflow-hidden rounded-xl border border-line bg-paper md:block">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left text-ink-muted">
            <tr>
              <th className="px-3 py-2">Loại</th>
              <th className="px-3 py-2">Tiêu đề</th>
              <th className="px-3 py-2">Buổi</th>
              <th className="px-3 py-2">Quy mô</th>
              <th className="px-3 py-2">Công khai</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.slug}>
                <td className="px-3 py-2.5"><Pill>{r.type}</Pill></td>
                <td className="px-3 py-2.5">
                  <div className="font-semibold">{r.title}</div>
                  <div className="text-xs text-ink-muted">{r.slug}</div>
                </td>
                <td className="px-3 py-2.5">{fmtDate(r.date) || "—"}</td>
                <td className="px-3 py-2.5">{r.size}</td>
                <td className="px-3 py-2.5"><Toggle on /></td>
                <td className="whitespace-nowrap px-3 py-2.5 text-right">
                  <Link href={r.href} className="mr-3 font-semibold text-accent">Xem</Link>
                  <button className="font-semibold text-ng">Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* スマホ：カード */}
      <div className="flex flex-col gap-2 md:hidden">
        {rows.map((r) => (
          <div key={r.slug} className="rounded-xl border border-line bg-paper p-3">
            <div className="mb-1 flex items-center justify-between">
              <Pill>{r.type}</Pill>
              <Toggle on />
            </div>
            <p className="font-semibold">{r.title}</p>
            <p className="text-xs text-ink-muted">
              {r.date ? `Buổi ${fmtDate(r.date)} · ` : ""}
              {r.size}
            </p>
            <div className="mt-2 flex gap-4 text-sm">
              <Link href={r.href} className="font-semibold text-accent">Xem</Link>
              <button className="font-semibold text-ng">Xóa</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Toggle({ on }: { on: boolean }) {
  return (
    <span className={`inline-flex h-6 w-11 items-center rounded-full p-0.5 ${on ? "bg-ok" : "bg-slate-300"}`} title={on ? "Đang công khai" : "Đang ẩn"}>
      <span className={`size-5 rounded-full bg-white transition ${on ? "translate-x-5" : ""}`} />
    </span>
  );
}
