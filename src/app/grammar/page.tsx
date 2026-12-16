import { Page, Title, ListRow, DateBlock, Empty } from "@/components/ui";
import { listGrammar } from "@/lib/data";

// 作り置きの期限（秒）。管理画面を通さず DB を直接変えたときも、これで反映される
export const revalidate = 300;

export default async function GrammarList() {
  const list = await listGrammar();
  return (
    <Page>
      <Title sub="Ôn lại ngữ pháp đã học trên lớp, theo từng buổi.">Ngữ pháp</Title>
      {list.length === 0 ? (
        <Empty>Chưa có bài ngữ pháp nào.</Empty>
      ) : (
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
      )}
    </Page>
  );
}
