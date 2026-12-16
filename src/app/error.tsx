"use client";

export default function ErrorPage({ error }: { error: Error & { digest?: string } }) {
  return (
    <main className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="font-maru text-2xl font-bold">Không tải được trang</h1>
      <p className="mt-2 text-ink-2">Hãy kiểm tra mạng rồi thử lại. Nếu vẫn lỗi, báo cho thầy nhé.</p>
      <button onClick={() => window.location.reload()} className="mt-6 rounded-lg bg-ai px-6 py-3 font-semibold text-white hover:bg-ai-deep">
        Tải lại
      </button>
      {error.digest && <p className="mt-6 text-xs text-ink-2">Mã lỗi: {error.digest}</p>}
    </main>
  );
}
