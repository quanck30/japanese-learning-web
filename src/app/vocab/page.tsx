import Link from "next/link";
import { Page, Title, Empty } from "@/components/ui";
import { listVocab } from "@/lib/data";

// 作り置きの期限（秒）。管理画面を通さず DB を直接変えたときも、これで反映される
export const revalidate = 300;

export default async function VocabList() {
  const list = await listVocab();
  return (
    <Page>
      <Title sub="Học bằng thẻ lật, xong thì làm bài kiểm tra nhanh.">Từ vựng</Title>
      {list.length === 0 ? (
        <Empty>Chưa có bộ từ vựng nào.</Empty>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {list.map((d) => (
            <Link key={d.slug} href={`/vocab/${d.slug}`} className="group relative block h-40 hover:-translate-y-0.5">
              {/* 束になったカード */}
              <span className="absolute inset-x-3 top-2 h-full rounded-xl border border-rule bg-surface" />
              <span className="absolute inset-x-1.5 top-1 h-full rounded-xl border border-rule bg-surface" />
              <span className="relative flex h-full flex-col justify-between rounded-xl border border-rule bg-surface p-4 group-hover:border-ai">
                <span>
                  <span className="font-semibold">{d.title}</span>
                  <span className="block text-sm text-ink-2">{d.cards.length} từ{d.level ? ` — ${d.level}` : ""}</span>
                </span>
                <span className="font-jp text-lg text-ink-2" lang="ja">
                  {d.cards.slice(0, 4).map((c) => c.word).join("・")}…
                </span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </Page>
  );
}
