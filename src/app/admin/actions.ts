"use server";

import { redirect } from "next/navigation";
import { adminEmail, endSession, startSession } from "@/lib/auth";
import { publicClient } from "@/lib/supabase";

export async function login(_prev: string, form: FormData): Promise<string> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!email || !password) return "Hãy nhập email và mật khẩu.";

  const wrong = "Email hoặc mật khẩu không đúng.";
  if (!adminEmail() || email !== adminEmail()) return wrong;

  const { data, error } = await publicClient().auth.signInWithPassword({ email, password });
  if (error) {
    if (error.code === "invalid_credentials") return wrong;
    console.error("admin login:", error.code, error.message);
    return error.status === 429 ? "Thử quá nhiều lần. Hãy đợi một lát." : "Không kết nối được hệ thống đăng nhập. Hãy thử lại.";
  }
  if (data.user?.email?.toLowerCase() !== adminEmail()) return wrong;

  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}
