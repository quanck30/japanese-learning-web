import type { MetadataRoute } from "next";

// スマホのホーム画面に追加したとき、アプリのように開くための設定（/manifest.webmanifest として配信される）
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "日本語クラス",
    short_name: "日本語",
    description: "Bài tập, ngữ pháp, Kanji và từ vựng cho lớp tiếng Nhật",
    start_url: "/",
    scope: "/",
    display: "standalone",
    lang: "vi",
    background_color: "#fbfbf8",
    theme_color: "#142076",
    icons: [
      { src: "/image/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/image/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/image/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
