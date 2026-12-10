import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "bootstrap/dist/css/bootstrap.min.css";
import "@/styles/admina.css";
import "@/styles/app.css";

const inter = Inter({ subsets: ["latin", "cyrillic"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "Stenik SEO", template: "%s · Stenik SEO" },
  description: "Одити за видимост в Google и в AI търсачките",
  robots: { index: false, follow: false },
  icons: { icon: "/favicon.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bg" data-theme="light">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
