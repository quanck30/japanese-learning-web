import "server-only";
import { createClient } from "@supabase/supabase-js";

function env(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`環境変数 ${name} がありません（.env.local を確認）`);
  return v;
}

const auth = { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false };

// RLS を通り抜けるサーバー専用クライアント。管理画面では必ず requireAdmin() の後に使う
export const adminDb = () => createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("SUPABASE_SECRET_KEY"), { auth });

// パスワード確認用（公開キー）
export const publicClient = () =>
  createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"), { auth });
