import type { Metadata } from "next";
import { Fraunces, Noto_Serif_JP, Geist_Mono } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const notoSerifJp = Noto_Serif_JP({
  weight: ["400", "500", "600", "700"],
  variable: "--font-serif-jp",
  preload: false,
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AI ライティング — A Literary Companion",
  description:
    "Claude を用いた、要約・往復文・編輯のための小さな書斎。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className={`${fraunces.variable} ${notoSerifJp.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
