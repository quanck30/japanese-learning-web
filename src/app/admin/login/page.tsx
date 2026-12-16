export default function Login() {
  return (
    <div className="mx-auto mt-10 max-w-sm rounded-2xl border border-line bg-paper p-6">
      <h1 className="mb-4 text-xl font-bold">Đăng nhập quản trị</h1>
      <form className="flex flex-col gap-3">
        <input type="email" placeholder="Email" className="rounded-lg border border-line px-3 py-2.5" />
        <input type="password" placeholder="Mật khẩu" className="rounded-lg border border-line px-3 py-2.5" />
        <button type="button" className="rounded-lg bg-accent py-2.5 font-bold text-white">Đăng nhập</button>
      </form>
    </div>
  );
}
