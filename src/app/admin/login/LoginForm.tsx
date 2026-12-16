"use client";

import { useActionState } from "react";
import { login } from "../actions";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, "");
  return (
    <form action={action} className="flex flex-col gap-3">
      <label className="text-sm font-semibold">
        Email
        <input type="email" name="email" required autoComplete="username" className="mt-1 w-full rounded-lg border border-line px-3 py-2.5 text-base font-normal" />
      </label>
      <label className="text-sm font-semibold">
        Mật khẩu
        <input type="password" name="password" required autoComplete="current-password" className="mt-1 w-full rounded-lg border border-line px-3 py-2.5 text-base font-normal" />
      </label>
      {error && <p role="alert" className="rounded-lg bg-ng-soft px-3 py-2 text-sm text-ng">{error}</p>}
      <button disabled={pending} className="rounded-lg bg-accent py-2.5 font-bold text-white disabled:opacity-50">
        {pending ? "Đang kiểm tra…" : "Đăng nhập"}
      </button>
    </form>
  );
}
