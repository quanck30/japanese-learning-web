import { Page, Title, ListRow, DateBlock, Tag } from "@/components/ui";
import { DoneBadge } from "@/components/DoneBadge";
import { exercises } from "@/lib/mock";

export default function HomeworkList() {
  const list = exercises
    .filter((e) => e.kind === "homework")
    .sort((a, b) => (b.lessonDate ?? "").localeCompare(a.lessonDate ?? ""));
  return (
    <Page>
      <Title sub="Bài tập của từng buổi học. Bài đã nộp có dấu 済.">Bài tập về nhà</Title>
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
                {e.sections.reduce((n, s) => n + s.questions.length, 0)} câu
              </span>
            }
            right={<DoneBadge slug={e.slug} />}
          />
        ))}
      </div>
    </Page>
  );
}
