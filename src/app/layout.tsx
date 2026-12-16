import type { Metadata, Viewport } from "next";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/zen-kaku-gothic-new/400.css";
import "@fontsource/zen-kaku-gothic-new/500.css";
import "@fontsource/zen-kaku-gothic-new/700.css";
import "@fontsource/zen-old-mincho/400.css";
import "@fontsource/zen-old-mincho/700.css";
import "./globals.css";
import { Sidebar, MobileBar } from "@/components/Nav";

export const metadata: Metadata = {
  title: "日本語クラス",
  description: "Bài tập, ngữ pháp, Kanji và từ vựng cho lớp tiếng Nhật",
  appleWebApp: { capable: true, title: "日本語", statusBarStyle: "default" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#142076" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      
      <body className="min-h-screen">
        <div className="md:flex">
          <Sidebar />
          <div className="min-w-0 flex-1 overflow-x-clip pb-[calc(7rem+env(safe-area-inset-bottom))] md:pb-0">
            <MobileBar />
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}
