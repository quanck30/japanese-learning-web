import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { adminDb } from "./supabase";
import type { Exercise, GrammarPage, KanjiSet, VocabDeck } from "./types";

// 生徒側のデータ読み取り。公開中のものだけを返す。
// 注意：Exercise には正解が入っている。クライアントコンポーネントにそのまま渡さないこと。

// 生徒側のページは作り置きして速く出す（各 page.tsx の revalidate）。
// 管理画面で保存・公開切り替え・削除をすると、revalidatePath ですぐ作り直す。
// CI のように DB の設定が無いビルドでは、作り置きせずアクセス時に読む
async function needDb() {
  if (!process.env.SUPABASE_SECRET_KEY) await connection();
}

async function list<T>(table: string): Promise<T[]> {
  await needDb();
  const { data, error } = await adminDb()
    .from(table)
    .select("data")
    .eq("published", true)
    .order("lesson_date", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });
  if (error) throw new Error(`${table}: ${error.message}`);
  return data.map((r) => r.data as T);
}

async function one<T>(table: string, slug: string): Promise<T | null> {
  await needDb();
  const { data, error } = await adminDb().from(table).select("data").eq("slug", slug).eq("published", true).maybeSingle();
  if (error) throw new Error(`${table}: ${error.message}`);
  return data ? (data.data as T) : null;
}

const byTitle = (a: { title: string }, b: { title: string }) => a.title.localeCompare(b.title, "vi", { numeric: true });

export const listExercises = cache(() => list<Exercise>("exercises"));
export const listHomework = async () => (await listExercises()).filter((e) => e.kind === "homework");
export const listTests = async () => (await listExercises()).filter((e) => e.kind === "test").sort(byTitle);
export const listGrammar = cache(() => list<GrammarPage>("grammar_pages"));
export const listKanji = cache(() => list<KanjiSet>("kanji_sets"));
export const listVocab = async () => (await list<VocabDeck>("vocab_decks")).sort(byTitle);

export const getExercise = (slug: string) => one<Exercise>("exercises", slug);
export const getGrammar = (slug: string) => one<GrammarPage>("grammar_pages", slug);
export const getKanjiSet = (slug: string) => one<KanjiSet>("kanji_sets", slug);
export const getDeck = (slug: string) => one<VocabDeck>("vocab_decks", slug);

// 漢字 → 筆順（SVG パスの配列）。無い字は入らない。
// 筆順が読めなくても漢字ページは見られるように、エラーは投げない
export async function getStrokes(chars: string[]): Promise<Record<string, string[]>> {
  await needDb();
  const { data, error } = await adminDb().from("kanji_strokes").select("char,strokes").in("char", [...new Set(chars)]);
  if (error) {
    console.error("kanji_strokes:", error.code, error.message);
    return {};
  }
  return Object.fromEntries(data.map((r) => [r.char as string, r.strokes as string[]]));
}

// 授業ページに対応する宿題。homeworkSlug が無くても、宿題側の relatedSlug から見つける。
// 公開中の宿題だけを返すので、リンク切れにならない
export function homeworkOf(page: { slug: string; homeworkSlug?: string }, homework: Exercise[]) {
  return (homework.find((e) => e.slug === page.homeworkSlug) ?? homework.find((e) => e.relatedSlug === page.slug))?.slug;
}
