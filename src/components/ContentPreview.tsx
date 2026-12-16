import { Passage, Rich } from "./Rich";
import { Pill } from "./ui";
import type { Exercise, GrammarPage, KanjiSet, VocabDeck } from "@/lib/types";

const TYPE_LABEL = { exercise: "Bài tập / Đề", grammar: "Ngữ pháp", kanji: "Kanji", vocab: "Từ vựng" };

// 管理画面用のプレビュー。正解も表示するので、生徒側では使わない
export function ContentPreview({ c }: { c: Exercise | GrammarPage | KanjiSet | VocabDeck }) {
  return (
    <section className="mt-4 rounded-xl border border-line bg-surface p-4">
      <div className="mb-3 border-b border-line pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <Pill tone="kanji">{TYPE_LABEL[c.type]}</Pill>
          <span className="font-bold">{c.title}</span>
        </div>
        <p className="break-all text-sm text-ink-muted">
          {c.slug}
          {"lessonDate" in c && c.lessonDate ? ` · ${c.lessonDate}` : ""}
        </p>
      </div>
      <Body c={c} />
    </section>
  );
}

function Body({ c }: { c: Exercise | GrammarPage | KanjiSet | VocabDeck }) {
  switch (c.type) {
    case "exercise":
      return c.sections.map((s, si) => (
        <div key={si} className="mb-6 last:mb-0">
          <h2 className="font-bold">{s.title}</h2>
          <p className="mb-2 text-sm text-ink-muted"><Rich text={s.instruction} /></p>
          {s.audio && <p className="mb-2 break-all text-sm">Audio: {s.audio}</p>}
          {s.passage && <div className="mb-3 rounded-lg bg-paper p-3"><Passage text={s.passage} /></div>}
          <ol className="flex flex-col gap-4">
            {s.questions.map((q) => (
              <li key={q.id}>
                <p><span className="mr-2 font-bold text-accent">{q.id}.</span><Rich text={q.text} /></p>
                {q.type === "input" ? (
                  <p className="mt-1 text-sm">Đáp án: <b className="text-ok">{q.accept.join(" ／ ")}</b></p>
                ) : (
                  <ul className="mt-1 grid gap-1 text-sm sm:grid-cols-2">
                    {q.options.map((o, i) => (
                      <li key={i} className={`rounded px-2 py-1 ${i + 1 === q.answer ? "bg-ok-soft font-bold text-ok" : ""}`}>
                        {i + 1}. <Rich text={o} />{i + 1 === q.answer ? " ✓" : ""}
                      </li>
                    ))}
                  </ul>
                )}
                {q.explanation && <p className="mt-1 text-sm text-ink-muted"><Rich text={q.explanation} /></p>}
              </li>
            ))}
          </ol>
        </div>
      ));
    case "grammar":
      return c.patterns.map((p, i) => (
        <div key={i} className="mb-5 last:mb-0">
          <h2 className="font-bold">{i + 1}. <Rich text={p.name} /></h2>
          <p><Rich text={p.meaning} /></p>
          <p className="text-sm text-ink-muted"><Rich text={p.form} /></p>
          <ul className="mt-1 list-disc pl-5">
            {p.examples.map((e, ei) => (
              <li key={ei}><Rich text={e.ja} /><div className="text-sm text-ink-muted"><Rich text={e.vi} /></div></li>
            ))}
          </ul>
          {p.tip && <p className="mt-1 text-sm">Lưu ý: <Rich text={p.tip} /></p>}
        </div>
      ));
    case "kanji":
      return (
        <ul className="divide-y divide-line">
          {c.kanji.map((k, i) => (
            <li key={i} className="flex gap-4 py-3">
              <span className="font-serif text-4xl leading-none">{k.char}</span>
              <div className="min-w-0 text-sm">
                <p><b>{k.hanviet}</b> — {k.meaning}</p>
                <p className="text-ink-muted">音 {k.on.join("・") || "—"} ／ 訓 {k.kun.join("・") || "—"}</p>
                <p>{k.words.map((w) => `${w.word}（${w.reading}）${w.meaning}`).join("、 ")}</p>
              </div>
            </li>
          ))}
        </ul>
      );
    case "vocab":
      return (
        <ul className="divide-y divide-line">
          {c.cards.map((w, i) => (
            <li key={i} className="py-2">
              <b>{w.word}</b> <span className="text-sm text-ink-muted">{w.reading}</span> — {w.meaning}
              {w.example && <div className="text-sm"><Rich text={w.example} /> <span className="text-ink-muted">{w.exampleVi}</span></div>}
            </li>
          ))}
        </ul>
      );
  }
}
