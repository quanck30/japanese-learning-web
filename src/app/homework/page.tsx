import { Page, Title, ListRow, DateBlock, Tag, Empty } from "@/components/ui";
import { DoneBadge } from "@/components/DoneBadge";
import { listHomework } from "@/lib/data";
import { countQuestions } from "@/lib/format";

// 作り置きの期限（秒）。管理画面を通さず DB を直接変えたときも、これで反映される
export const revalidate = 300;

export default async function HomeworkList() {
  const list = await listHomework();
  return (
    <Page>
      <Title sub="Bài tập của từng buổi học. Bài đã nộp có dấu 済.">Bài tập về nhà</Title>
      {list.length === 0 ? (
        <Empty>Chưa có bài tập nào.</Empty>
      ) : (
        <div className="rounded-xl border border-rule bg-surface px-3 md:px-4">
          {list.map((e) => (
            <ListRow
              key={e.slug}
              href={`/exercise/${e.slug}`}
              date={<DateBlock date={e.lessonDate} />}
              title={e.title}
              meta={
                <span className="flex items-center gap-2">
                  <Tag tone={e.category === "kanji" ? "kanji" : "ai"}>{e.category === "kanji" ? "Kanji" : "Ngữ pháp"}</Tag>
                  {countQuestions(e)} câu
                </span>
              }
              right={<DoneBadge slug={e.slug} />}
            />
          ))}
        </div>
      )}
    </Page>
  );
}
