import { notFound } from "next/navigation";
import Link from "next/link";
import { Page, Title, Button } from "@/components/ui";
import { KanjiBoard } from "@/components/KanjiBoard";
import { getKanjiSet, fmtDate } from "@/lib/mock";

export default async function KanjiSetPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const set = getKanjiSet(slug);
  if (!set) notFound();
  return (
    <Page wide>
      <Title
        eyebrow={<Link href="/kanji">Kanji</Link>}
        sub={`Buổi ${fmtDate(set.lessonDate)} — bấm vào chữ để xem cách đọc, từ ghép và cách viết.`}
        side={set.homeworkSlug ? <Button href={`/exercise/${set.homeworkSlug}`}>Làm bài tập Kanji</Button> : undefined}
      >
        {set.title}
      </Title>
      <KanjiBoard kanji={set.kanji} />
      <p className="mt-10 text-xs text-ink-2">Dữ liệu thứ tự nét: KanjiVG © Ulrich Apel (CC BY-SA 3.0)</p>
    </Page>
  );
}
