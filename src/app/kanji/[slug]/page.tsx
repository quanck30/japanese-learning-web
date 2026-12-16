import { notFound } from "next/navigation";
import Link from "next/link";
import { Page, Title, Button } from "@/components/ui";
import { KanjiBoard } from "@/components/KanjiBoard";
import { getKanjiSet, getStrokes, homeworkOf, listHomework } from "@/lib/data";
import { fmtDate } from "@/lib/format";

// 作り置きの期限（秒）。管理画面を通さず DB を直接変えたときも、これで反映される
export const revalidate = 300;
// ビルド時には作らず、最初に開かれたときに作って置いておく
export const generateStaticParams = () => [];

export default async function KanjiSetPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const set = await getKanjiSet(slug);
  if (!set) notFound();
  const [homework, strokes] = await Promise.all([listHomework(), getStrokes(set.kanji.map((k) => k.char))]);
  const hw = homeworkOf(set, homework);
  return (
    <Page wide>
      <Title
        eyebrow={<Link href="/kanji">Kanji</Link>}
        sub={`Buổi ${fmtDate(set.lessonDate)} — bấm vào chữ để xem cách đọc, từ ghép và cách viết.`}
        side={hw ? <Button href={`/exercise/${hw}`}>Làm bài tập Kanji</Button> : undefined}
      >
        {set.title}
      </Title>
      <KanjiBoard kanji={set.kanji} strokes={strokes} />
      <p className="mt-10 text-xs text-ink-2">Dữ liệu thứ tự nét: KanjiVG © Ulrich Apel (CC BY-SA 3.0)</p>
    </Page>
  );
}
