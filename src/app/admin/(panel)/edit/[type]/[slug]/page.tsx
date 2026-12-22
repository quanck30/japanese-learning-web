import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { CONTENT_TABLE, parseContent, type ContentType } from "@/lib/schema";
import { adminDb } from "@/lib/supabase";
import { ImportForm } from "../../../import/ImportForm";

export default async function EditPage({ params }: { params: Promise<{ type: string; slug: string }> }) {
  await requireAdmin();
  const { type, slug } = await params;
  if (!Object.hasOwn(CONTENT_TABLE, type)) notFound();
  const t = type as ContentType;

  const { data, error } = await adminDb().from(CONTENT_TABLE[t]).select("title,data").eq("slug", slug).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) notFound();

  // jsonb はキーの順番を保たないので、検証を通してスキーマの順に並べ直す
  const r = parseContent(JSON.stringify(data.data));
  const json = JSON.stringify(r.ok ? r.content : data.data, null, 2);
  return <ImportForm key={`${t}:${slug}`} edit={{ type: t, slug, title: data.title, json }} />;
}
