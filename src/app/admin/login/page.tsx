import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export default async function Login() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="min-h-screen px-4 pt-10">
      <div className="mx-auto max-w-sm rounded-2xl border border-line bg-surface p-6">
        <h1 className="mb-4 text-xl font-bold">Đăng nhập quản trị</h1>
        <LoginForm />
      </div>
    </main>
  );
}
