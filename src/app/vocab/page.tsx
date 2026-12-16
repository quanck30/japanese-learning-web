import Link from "next/link";
import { Page, Title } from "@/components/ui";
import { vocabDecks } from "@/lib/mock";

export default function VocabList() {
  return (
    <Page>
      <Title sub="Học bằng thẻ lật, xong thì làm bài kiểm tra nhanh.">Từ vựng</Title>
      <div className="grid gap-3 sm:grid-cols-2">
        {vocabDecks.map((d) => (
          <Link key={d.slug} href={`/vocab/${d.slug}`} className="group relative block h-40 hover:-translate-y-0.5">
            {/* 束になったカード */}
            <span className="absolute inset-x-3 top-2 h-full rounded-xl border border-rule bg-surface" />
            <span className="absolute inset-x-1.5 top-1 h-full rounded-xl border border-rule bg-surface" />
            <span className="relative flex h-full flex-col justify-between rounded-xl border border-rule bg-surface p-4 group-hover:border-ai">
              <span>
                <span className="font-semibold">{d.title}</span>
                <span className="block text-sm text-ink-2">{d.cards.length} từ — {d.level}</span>
              </span>
              <span className="font-jp text-lg text-ink-2" lang="ja">
                {d.cards.slice(0, 4).map((c) => c.word).join("・")}…
              </span>
            </span>
          </Link>
        ))}
      </div>
    </Page>
  );
}
