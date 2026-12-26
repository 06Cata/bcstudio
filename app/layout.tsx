import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BC Studio",
  description: "BC Studio — 創意視覺、網站與 AI 流程設計導入，也接手照顧已經在跑的系統。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant">
      <body>{children}</body>
    </html>
  );
}
