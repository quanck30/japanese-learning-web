import { Page, Title, ListRow } from "@/components/ui";
import { DoneBadge } from "@/components/DoneBadge";
import { exercises } from "@/lib/mock";

export default function TestList() {
  const list = exercises.filter((e) => e.kind === "test");
  return (
    <Page>
      <Title sub="Làm lúc rảnh, làm lại bao nhiêu lần cũng được.">Đề luyện thi</Title>
      <div className="rounded-xl border border-rule bg-surface px-3 md:px-4">
        {list.map((e) => (
          <ListRow
            key={e.slug}
            href={`/exercise/${e.slug}`}
            date={<span className="grid size-12 shrink-0 place-items-center rounded-lg bg-ai-soft font-maru text-xl font-bold text-ai">試</span>}
            title={e.title}
            meta={`${e.description ?? ""} — ${e.sections.reduce((n, s) => n + s.questions.length, 0)} câu`}
            right={<DoneBadge slug={e.slug} />}
          />
        ))}
      </div>
    </Page>
  );
}
