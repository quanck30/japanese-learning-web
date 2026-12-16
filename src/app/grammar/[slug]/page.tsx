import { notFound } from "next/navigation";
import Link from "next/link";
import { Page, Title, Button } from "@/components/ui";
import { Rich } from "@/components/Rich";
import { getGrammar, homeworkOf, listHomework } from "@/lib/data";
import { fmtDate } from "@/lib/format";
import type { GrammarPattern } from "@/lib/types";

const anchor = (i: number) => `mau-${i + 1}`;

function PatternCard({ p, id }: { p: GrammarPattern; id: string }) {
  return (
    <section id={id} className="scroll-mt-20 rounded-xl border border-rule bg-surface p-5 md:p-7">
      <h2 className="font-jp text-2xl font-bold text-ai-deep md:text-[1.7rem]" lang="ja">
        {p.name}
      </h2>
      <p className="mt-2 text-lg">
        <Rich text={p.meaning} />
      </p>
      <p className="mt-4 rounded-lg bg-ai-soft px-4 py-2.5 font-jp text-[0.95rem]" lang="ja">
        <span className="mr-2 font-bold text-ai">接続</span>
        <Rich text={p.form} />
      </p>
      <ul className="mt-5 flex flex-col gap-4">
        {p.examples.map((ex, i) => (
          <li key={i} className="border-l-2 border-rule pl-4">
            <p className="font-serif text-[1.15rem] leading-loose" lang="ja">
              <Rich text={ex.ja} />
            </p>
            <p className="text-ink-2"><Rich text={ex.vi} /></p>
          </li>
        ))}
      </ul>
      {p.tip && (
        <p className="mt-5 border-t border-dashed border-rule pt-4 text-[0.95rem]">
          <span className="mr-1 font-semibold text-shu">Lưu ý:</span>
          <Rich text={p.tip} />
        </p>
      )}
    </section>
  );
}

// 作り置きの期限（秒）。管理画面を通さず DB を直接変えたときも、これで反映される
export const revalidate = 300;
// ビルド時には作らず、最初に開かれたときに作って置いておく
export const generateStaticParams = () => [];

export default async function GrammarPageView({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = await getGrammar(slug);
  if (!g) notFound();
  const hw = homeworkOf(g, await listHomework());

  // group が同じ文型は横並び（狭い画面では縦）
  const blocks: { p: GrammarPattern; i: number }[][] = [];
  g.patterns.forEach((p, i) => {
    const prev = blocks.at(-1);
    if (p.group && prev && prev[0].p.group === p.group) prev.push({ p, i });
    else blocks.push([{ p, i }]);
  });

  return (
    <Page wide>
      <Title eyebrow={<Link href="/grammar">Ngữ pháp</Link>} sub={[`Buổi ${fmtDate(g.lessonDate)}`, g.intro].filter(Boolean).join(" — ")}>
        <span lang="ja">{g.title}</span>
      </Title>

      <div className="lg:grid lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-10">
        {/* PC：目次 */}
        <nav className="sticky top-8 hidden self-start lg:block" aria-label="Các mẫu trong bài">
          <p className="mb-2 text-sm text-ink-2">Trong bài này</p>
          <ul className="flex flex-col border-l border-rule font-jp text-[0.95rem]" lang="ja">
            {g.patterns.map((p, i) => (
              <li key={p.name}>
                <a href={`#${anchor(i)}`} className="-ml-px block border-l-2 border-transparent py-1.5 pl-3 hover:border-ai hover:text-ai-deep">
                  {p.name}
                </a>
              </li>
            ))}
          </ul>
          {hw && (
            <Link href={`/exercise/${hw}`} className="mt-6 block rounded-lg bg-ai px-3 py-2.5 text-center text-sm font-semibold text-white hover:bg-ai-deep">
              Làm bài tập về nhà
            </Link>
          )}
        </nav>

        <div className="flex flex-col gap-5">
          {blocks.map((b, bi) =>
            b.length > 1 ? (
              <div key={bi} className="grid gap-5 xl:grid-cols-2">
                {b.map(({ p, i }) => (
                  <PatternCard key={p.name} p={p} id={anchor(i)} />
                ))}
              </div>
            ) : (
              <PatternCard key={bi} p={b[0].p} id={anchor(b[0].i)} />
            ),
          )}
          {hw && (
            <div className="mt-3 flex flex-col items-center gap-3 rounded-xl bg-ai-soft p-5 text-center sm:flex-row sm:justify-between sm:text-left">
              <p className="font-semibold text-ai-deep">Ôn xong rồi thì làm bài tập về nhà của buổi này.</p>
              <Button href={`/exercise/${hw}`}>Làm bài tập về nhà</Button>
            </div>
          )}
        </div>
      </div>
    </Page>
  );
}
