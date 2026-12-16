import { notFound } from "next/navigation";
import { Page, Title } from "@/components/ui";
import { VocabStudy } from "@/components/VocabStudy";
import { getDeck } from "@/lib/data";

export default async function DeckPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const deck = await getDeck(slug);
  if (!deck) notFound();
  return (
    <Page>
      <Title eyebrow={["Từ vựng", deck.level].filter(Boolean).join(" · ")} sub={`${deck.cards.length} từ`}>
        {deck.title}
      </Title>
      <VocabStudy cards={deck.cards} />
    </Page>
  );
}
