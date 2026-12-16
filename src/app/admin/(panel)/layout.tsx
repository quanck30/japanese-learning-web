import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../actions";

const links = [
  { href: "/admin", label: "Nội dung" },
  { href: "/admin/import", label: "Thêm / cập nhật" },
  { href: "/admin/results", label: "Kết quả" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-20 border-b border-line bg-[#1f2a37] text-white">
        <div className="mx-auto flex max-w-6xl items-center gap-1 overflow-x-auto px-3 py-2">
          <span className="mr-3 whitespace-nowrap font-bold">管理 Admin</span>
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-200 hover:bg-white/10">
              {l.label}
            </Link>
          ))}
          <Link href="/" className="ml-auto whitespace-nowrap text-sm text-slate-300">
            Xem trang học sinh ›
          </Link>
          <form action={logout}>
            <button className="ml-3 whitespace-nowrap text-sm text-slate-300">Đăng xuất</button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-3 py-5 sm:px-4">{children}</main>
    </div>
  );
}
