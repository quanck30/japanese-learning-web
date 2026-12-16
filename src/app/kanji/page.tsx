import Link from "next/link";
import { Page, Title, Empty } from "@/components/ui";
import { listKanji } from "@/lib/data";
import { fmtDate } from "@/lib/format";

// 作り置きの期限（秒）。管理画面を通さず DB を直接変えたときも、これで反映される
export const revalidate = 300;

export default async function KanjiList() {
  const list = await listKanji();
  return (
    <Page>
      <Title sub="Kanji của từng buổi học. Bấm vào buổi để xem thẻ và cách viết.">Kanji</Title>
      {list.length === 0 ? (
        <Empty>Chưa có bài Kanji nào.</Empty>
      ) : (
        <div className="flex flex-col gap-3">
          {list.map((k) => (
            <Link key={k.slug} href={`/kanji/${k.slug}`} className="rounded-xl border border-rule bg-surface p-4 hover:border-ok md:p-5">
              <div className="mb-3 flex items-baseline justify-between">
                <span className="font-semibold">{k.title}</span>
                <span className="text-sm text-ink-2">Buổi {fmtDate(k.lessonDate)} — {k.kanji.length} chữ</span>
              </div>
              <div className="flex flex-wrap gap-1.5" lang="ja">
                {k.kanji.map((c) => (
                  <span key={c.char} className="denjikaku grid size-12 place-items-center border border-shu/30 bg-surface font-serif text-2xl md:size-14 md:text-3xl">
                    {c.char}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      )}
    </Page>
  );
}
