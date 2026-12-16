import Link from "next/link";
import { NameBox } from "@/components/NameBox";
import { TodoList } from "@/components/TodoList";
import { Page, Tag, DateBlock, ListRow, Panel, Empty } from "@/components/ui";
import { homeworkOf, listGrammar, listHomework, listKanji, listTests, listVocab } from "@/lib/data";
import { fmtDate } from "@/lib/format";

// 作り置きの期限（秒）。管理画面を通さず DB を直接変えたときも、これで反映される
export const revalidate = 300;

export default async function Home() {
  const [grammarPages, kanjiSets, hwList, tests, vocabDecks] = await Promise.all([listGrammar(), listKanji(), listHomework(), listTests(), listVocab()]);

  // 授業（文法の日・漢字の日）を新しい順に
  const lessons = [
    ...grammarPages.map((g) => ({
      date: g.lessonDate, kanji: false, title: g.title, href: `/grammar/${g.slug}`, hw: homeworkOf(g, hwList),
      preview: g.patterns.map((p) => p.name).join("　"),
    })),
    ...kanjiSets.map((k) => ({
      date: k.lessonDate, kanji: true, title: k.title, href: `/kanji/${k.slug}`, hw: homeworkOf(k, hwList),
      preview: k.kanji.map((c) => c.char).join(" "),
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));
  const [latest, ...older] = lessons;

  // クライアントに渡すので、正解を含まない項目だけ
  const homework = hwList.map((e) => ({ slug: e.slug, title: e.title, date: e.lessonDate, kanji: e.category === "kanji" }));

  return (
    <Page wide>
      <div className="mb-8">
        <NameBox />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-10">
        <section>
          <h2 className="mb-3 font-semibold text-ink-2">Buổi học gần nhất</h2>
          {!latest && <Empty>Chưa có buổi học nào.</Empty>}
          {latest && (
            <Panel className="overflow-hidden">
              <div className={`flex items-center gap-3 px-5 py-3 text-white ${latest.kanji ? "bg-ok" : "bg-ai"}`}>
                <span className="font-maru text-lg font-bold">{latest.kanji ? "漢字" : "文法"}</span>
                <span className="text-sm opacity-90">Buổi {fmtDate(latest.date)}</span>
              </div>
              <div className="p-5 md:p-6">
                <h3 className="font-maru text-xl font-bold md:text-2xl">{latest.title}</h3>
                <p
                  className={`mt-2 text-ink-2 ${latest.kanji ? "font-serif text-2xl tracking-[0.15em] text-ink md:text-3xl md:tracking-[0.3em]" : "font-jp"}`}
                  lang="ja"
                >
                  {latest.preview}
                </p>
                <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                  <Link href={latest.href} className="rounded-lg border border-rule px-5 py-2.5 text-center font-semibold text-ai-deep hover:border-ai">
                    Xem lại bài học
                  </Link>
                  {latest.hw && (
                    <Link href={`/exercise/${latest.hw}`} className="rounded-lg bg-ai px-5 py-2.5 text-center font-semibold text-white hover:bg-ai-deep">
                      Làm bài tập về nhà
                    </Link>
                  )}
                </div>
              </div>
            </Panel>
          )}

          {older.length > 0 && (
            <>
              <h2 className="mb-1 mt-8 font-semibold text-ink-2">Các buổi trước</h2>
              <div>
                {older.map((l) => (
                  <ListRow
                    key={l.href}
                    href={l.href}
                    date={<DateBlock date={l.date} />}
                    title={l.title}
                    meta={<span lang="ja">{l.preview}</span>}
                    right={<Tag tone={l.kanji ? "kanji" : "ai"}>{l.kanji ? "Kanji" : "Ngữ pháp"}</Tag>}
                  />
                ))}
              </div>
            </>
          )}
        </section>

        <aside className="flex flex-col gap-8">
          <section>
            <h2 className="mb-3 font-semibold text-ink-2">Bài tập về nhà</h2>
            <TodoList items={homework} />
          </section>
          <section>
            <h2 className="mb-3 font-semibold text-ink-2">Tự luyện lúc rảnh</h2>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/vocab" className="rounded-xl border border-rule bg-surface p-4 hover:border-ai">
                <span className="font-maru text-3xl font-bold text-kin">語</span>
                <span className="mt-2 block font-semibold">Từ vựng</span>
                <span className="text-sm text-ink-2">{vocabDecks.length} bộ thẻ</span>
              </Link>
              <Link href="/tests" className="rounded-xl border border-rule bg-surface p-4 hover:border-ai">
                <span className="font-maru text-3xl font-bold text-ai">試</span>
                <span className="mt-2 block font-semibold">Đề luyện thi</span>
                <span className="text-sm text-ink-2">{tests.length} đề</span>
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </Page>
  );
}
