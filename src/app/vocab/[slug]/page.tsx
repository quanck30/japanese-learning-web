import { notFound } from "next/navigation";
import { Page, Title } from "@/components/ui";
import { VocabStudy } from "@/components/VocabStudy";
import { getDeck } from "@/lib/data";

// 作り置きの期限（秒）。管理画面を通さず DB を直接変えたときも、これで反映される
export const revalidate = 300;
// ビルド時には作らず、最初に開かれたときに作って置いておく
export const generateStaticParams = () => [];

export default async function DeckPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const deck = await getDeck(slug);
  if (!deck) notFound();
  return (
    <Page>
      <Title eyebrow={["Từ vựng", deck.level].filter(Boolean).join(" · ")} sub={`${deck.cards.length} từ`}>
        {deck.title}
      </Title>
      <VocabStudy slug={deck.slug} title={deck.title} cards={deck.cards} />
    </Page>
  );
}
