import { Page, Title, ListRow, Empty } from "@/components/ui";
import { DoneBadge } from "@/components/DoneBadge";
import { listTests } from "@/lib/data";
import { countQuestions } from "@/lib/format";

// 作り置きの期限（秒）。管理画面を通さず DB を直接変えたときも、これで反映される
export const revalidate = 300;

export default async function TestList() {
  const list = await listTests();
  return (
    <Page>
      <Title sub="Làm lúc rảnh, làm lại bao nhiêu lần cũng được.">Đề luyện thi</Title>
      {list.length === 0 ? (
        <Empty>Chưa có đề nào.</Empty>
      ) : (
        <div className="rounded-xl border border-rule bg-surface px-3 md:px-4">
          {list.map((e) => (
            <ListRow
              key={e.slug}
              href={`/exercise/${e.slug}`}
              date={<span className="grid size-12 shrink-0 place-items-center rounded-lg bg-ai-soft font-maru text-xl font-bold text-ai">試</span>}
              title={e.title}
              meta={[e.description, `${countQuestions(e)} câu`].filter(Boolean).join(" — ")}
              right={<DoneBadge slug={e.slug} />}
            />
          ))}
        </div>
      )}
    </Page>
  );
}
