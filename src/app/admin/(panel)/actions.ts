"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { CONTENT_TABLE, type ContentType } from "@/lib/schema";
import { adminDb } from "@/lib/supabase";

export type ActionResult = { ok: true } | { ok: false; error: string };
// subs：削除すると一緒に消える提出の数
export type DeleteResult = { ok: true } | { ok: false; error: string } | { ok: false; subs: number };

const BAD: { ok: false; error: string } = { ok: false, error: "Dữ liệu không hợp lệ." };
const GONE = "Không tìm thấy nội dung này. Hãy tải lại trang.";

const valid = (type: unknown, slug: unknown) => typeof type === "string" && Object.hasOwn(CONTENT_TABLE, type) && typeof slug === "string" && slug !== "";

export async function setPublished(type: ContentType, slug: string, published: boolean): Promise<ActionResult> {
  await requireAdmin();
  if (!valid(type, slug) || typeof published !== "boolean") return BAD;
  const { data, error } = await adminDb().from(CONTENT_TABLE[type]).update({ published }).eq("slug", slug).select("slug");
  if (error) return dbError(error);
  revalidatePath("/", "layout"); // 生徒側の作り置きも含めて全部作り直す
  return data.length ? { ok: true } : { ok: false, error: GONE };
}

export async function countSubmissions(slug: string): Promise<{ ok: true; subs: number } | { ok: false; error: string }> {
  await requireAdmin();
  if (typeof slug !== "string" || !slug) return BAD;
  const { count, error } = await adminDb().from("submissions").select("id", { count: "exact", head: true }).eq("exercise_slug", slug);
  if (error || count === null) return dbError(error ?? { message: "count" });
  return { ok: true, subs: count };
}

// 宿題・模試を消すと、その提出も DB 側で一緒に消える（on delete cascade）。
// 確認画面で見せた数 confirmedSubs より増えていたら、消さずに確認し直してもらう
export async function deleteContent(type: ContentType, slug: string, confirmedSubs: number): Promise<DeleteResult> {
  await requireAdmin();
  if (!valid(type, slug) || typeof confirmedSubs !== "number") return BAD;
  if (type === "exercise") {
    const c = await countSubmissions(slug);
    if (!c.ok) return c;
    if (c.subs > confirmedSubs) return { ok: false, subs: c.subs };
  }
  const { data, error } = await adminDb().from(CONTENT_TABLE[type]).delete().eq("slug", slug).select("slug");
  if (error) return dbError(error);
  revalidatePath("/", "layout"); // 生徒側の作り置きも含めて全部作り直す
  return data.length ? { ok: true } : { ok: false, error: GONE };
}

function dbError(error: { code?: string; message: string }): { ok: false; error: string } {
  console.error("admin:", error.code, error.message);
  return { ok: false, error: `Lỗi database: ${error.message}` };
}
