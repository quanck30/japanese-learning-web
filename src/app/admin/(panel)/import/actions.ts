"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { CONTENT_TABLE, parseContent, type Content, type ContentType, type Parsed } from "@/lib/schema";
import { adminDb } from "@/lib/supabase";

export type CheckResult = { ok: true; content: Content; exists: boolean } | { ok: false; errors: string[] };
export type SaveResult = { ok: true } | { ok: false; errors: string[] };

// 編集中のコンテンツ。種類と slug は変えられない（変えると別のコンテンツになるため）
export type EditTarget = { type: ContentType; slug: string };

function parseFor(raw: string, target?: EditTarget): Parsed {
  const r = parseContent(String(raw));
  if (!r.ok || !target) return r;
  const errors: string[] = [];
  if (r.content.type !== target.type) errors.push(`"type": phải giữ nguyên là "${target.type}" khi sửa`);
  if (r.content.slug !== target.slug) errors.push(`"slug": phải giữ nguyên là "${target.slug}" khi sửa`);
  return errors.length ? { ok: false, errors } : r;
}

export async function checkContent(raw: string, target?: EditTarget): Promise<CheckResult> {
  await requireAdmin();
  const r = parseFor(raw, target);
  if (!r.ok) return r;
  const { data, error } = await adminDb().from(CONTENT_TABLE[r.content.type]).select("slug").eq("slug", r.content.slug).maybeSingle();
  if (error) return dbError(error);
  return { ok: true, content: r.content, exists: !!data };
}

export async function saveContent(raw: string, target?: EditTarget): Promise<SaveResult> {
  await requireAdmin();
  // 画面側のチェック結果は信用せず、保存前にもう一度検証する
  const r = parseFor(raw, target);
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
  const table = adminDb().from(CONTENT_TABLE[c.type]);
  if (target) {
    // 編集中に削除されていたら、作り直さずに知らせる
    const { data, error } = await table.update(row).eq("slug", c.slug).select("slug");
    if (error) return dbError(error);
    if (!data.length) return { ok: false, errors: ["Nội dung này đã bị xóa nên không lưu được."] };
  } else {
    const { error } = await table.upsert(row, { onConflict: "slug" });
    if (error) return dbError(error);
  }
  revalidatePath("/", "layout"); // 生徒側の作り置きも含めて全部作り直す
  return { ok: true };
}

function dbError(error: { code?: string; message: string }): { ok: false; errors: string[] } {
  console.error("import:", error.code, error.message);
  return { ok: false, errors: [`Lỗi database: ${error.message}`] };
}
