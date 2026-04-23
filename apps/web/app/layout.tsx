import type { Metadata } from "next";
import { Sora } from "next/font/google";
import "./globals.css";
import type { ReactNode } from "react";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap"
});

export const metadata: Metadata = {
  title: "Ranko | Admin + Web",
  description: "Tamil Nadu exam ecosystem for learning, testing, and creator monetization"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={sora.variable}>{children}</body>
    </html>
  );
}
