import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// 管理者は1人だけ。パスワードは Supabase Auth で確認し、
// ログイン状態は署名付き Cookie（期限.署名）で持つ。
const COOKIE = "nihongo_admin";
const MAX_AGE = 60 * 60 * 24 * 7; // 7日

export const adminEmail = () => (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();

function sign(exp: string) {
  const secret = process.env.SUPABASE_SECRET_KEY;
  const email = adminEmail();
  if (!secret || !email) throw new Error("SUPABASE_SECRET_KEY と ADMIN_EMAIL が必要です");
  return createHmac("sha256", secret).update(`nihongo-admin-session:${email}:${exp}`).digest();
}

export async function startSession() {
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp).toString("base64url")}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  const [exp, sig] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) * 1000 < Date.now()) return false;
  const given = Buffer.from(sig, "base64url");
  const want = sign(exp);
  return given.length === want.length && timingSafeEqual(given, want);
}

// layout だけでは守れないので、管理画面の各ページと各 Server Action の先頭で呼ぶ
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
