import { notFound } from "next/navigation";
import Link from "next/link";
import { Page } from "@/components/ui";
import { ExerciseRunner, type PublicExercise } from "@/components/ExerciseRunner";
import { getExercise, getGrammar, getKanjiSet } from "@/lib/data";
import { countQuestions, fmtDate } from "@/lib/format";

// 作り置きの期限（秒）。管理画面を通さず DB を直接変えたときも、これで反映される
export const revalidate = 300;
// ビルド時には作らず、最初に開かれたときに作って置いておく
export const generateStaticParams = () => [];

export default async function ExercisePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ex = await getExercise(slug);
  if (!ex) notFound();

  // 正解と解説はブラウザに渡さない
  const pub: PublicExercise = {
    slug: ex.slug,
    title: ex.title,
    sections: ex.sections.map((s) => ({
      title: s.title,
      instruction: s.instruction,
      passage: s.passage,
      audio: s.audio,
      questions: s.questions.map((q) =>
        q.type === "input" ? { id: q.id, type: "input", text: q.text } : { id: q.id, type: "choice", text: q.text, options: q.options },
      ),
    })),
  };

  const related = ex.relatedSlug
    ? (await getGrammar(ex.relatedSlug))
      ? { href: `/grammar/${ex.relatedSlug}`, label: "Xem lại ngữ pháp" }
      : (await getKanjiSet(ex.relatedSlug))
        ? { href: `/kanji/${ex.relatedSlug}`, label: "Xem lại Kanji" }
        : null
    : null;

  const count = countQuestions(ex);
  const label = ex.kind === "homework" ? (ex.category === "kanji" ? "Bài tập Kanji" : "Bài tập về nhà") : "Đề";

  return (
    <Page wide>
      <div className={`mb-5 ${ex.sections.some((s) => s.passage) ? "" : "mx-auto max-w-3xl"}`}>
        <p className="mb-1 text-sm text-ai">
          {label}
          {ex.lessonDate ? ` · Buổi ${fmtDate(ex.lessonDate)}` : ""}
        </p>
        <h1 className="font-maru text-2xl font-bold leading-snug md:text-[2rem]">{ex.title}</h1>
        <div className="mt-1 flex flex-wrap items-center gap-x-4 text-sm text-ink-muted">
          <span>{count} câu, chấm ngay khi nộp</span>
          {related && (
            <Link href={related.href} className="font-semibold text-accent">
              {related.label}
            </Link>
          )}
        </div>
      </div>
      <ExerciseRunner ex={pub} />
    </Page>
  );
}
