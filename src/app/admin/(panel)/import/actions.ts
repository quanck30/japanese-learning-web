"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { parseContent, type Content } from "@/lib/schema";
import { adminDb } from "@/lib/supabase";

export type CheckResult = { ok: true; content: Content; exists: boolean } | { ok: false; errors: string[] };
export type SaveResult = { ok: true } | { ok: false; errors: string[] };

const TABLE = { exercise: "exercises", grammar: "grammar_pages", kanji: "kanji_sets", vocab: "vocab_decks" } as const;

export async function checkContent(raw: string): Promise<CheckResult> {
  await requireAdmin();
  const r = parseContent(String(raw));
  if (!r.ok) return r;
  const { data, error } = await adminDb().from(TABLE[r.content.type]).select("slug").eq("slug", r.content.slug).maybeSingle();
  if (error) return dbError(error);
  return { ok: true, content: r.content, exists: !!data };
}

export async function saveContent(raw: string): Promise<SaveResult> {
  await requireAdmin();
  // 画面側のチェック結果は信用せず、保存前にもう一度検証する
  const r = parseContent(String(raw));
  if (!r.ok) return r;
  const c = r.content;
  // published は渡さない：新規は DB の既定値、上書きでは今の状態のまま
  const row = {
    slug: c.slug,
    title: c.title,
    lesson_date: "lessonDate" in c ? (c.lessonDate ?? null) : null,
    data: c,
    updated_at: new Date().toISOString(),
    ...(c.type === "exercise" ? { kind: c.kind, category: c.category, related_slug: c.relatedSlug ?? null } : {}),
  };
  const { error } = await adminDb().from(TABLE[c.type]).upsert(row, { onConflict: "slug" });
  if (error) return dbError(error);
  revalidatePath("/admin");
  return { ok: true };
}

function dbError(error: { code?: string; message: string }): { ok: false; errors: string[] } {
  console.error("import:", error.code, error.message);
  return { ok: false, errors: [`Lỗi database: ${error.message}`] };
}
