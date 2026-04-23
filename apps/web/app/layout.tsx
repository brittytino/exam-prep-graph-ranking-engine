import type { Metadata } from "next";
import { Outfit, Noto_Sans_Tamil } from "next/font/google";
import "./globals.css";
import type { ReactNode } from "react";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap"
});

const notoTamil = Noto_Sans_Tamil({
  subsets: ["tamil"],
  variable: "--font-noto-tamil",
  display: "swap",
  weight: ["400", "500", "600", "700"]
});

export const metadata: Metadata = {
  title: "Ranko — Tamil Nadu Exam Platform",
  description: "Master TNPSC, TNUSRB, TRB and more with structured learning, daily tests, and analytics. Tamil Nadu's premier exam ecosystem."
};


export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${notoTamil.variable}`}>
      <body>{children}</body>
    </html>
  );
}
