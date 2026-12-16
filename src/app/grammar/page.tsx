import { Page, Title, ListRow, DateBlock } from "@/components/ui";
import { grammarPages } from "@/lib/mock";

export default function GrammarList() {
  const list = [...grammarPages].sort((a, b) => b.lessonDate.localeCompare(a.lessonDate));
  return (
    <Page>
      <Title sub="Ôn lại ngữ pháp đã học trên lớp, theo từng buổi.">Ngữ pháp</Title>
      <div className="rounded-xl border border-rule bg-surface px-3 md:px-4">
        {list.map((g) => (
          <ListRow
            key={g.slug}
            href={`/grammar/${g.slug}`}
            date={<DateBlock date={g.lessonDate} />}
            title={g.title}
            meta={<span lang="ja" className="font-jp">{g.patterns.map((p) => p.name).join("　")}</span>}
            right={<span className="text-sm text-ink-2">{g.patterns.length} mẫu</span>}
          />
        ))}
      </div>
    </Page>
  );
}
