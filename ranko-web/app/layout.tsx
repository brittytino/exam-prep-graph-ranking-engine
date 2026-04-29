import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ranko — Tamil Nadu's Premier Exam Preparation Ecosystem",
  description: "The most advanced platform for TNPSC, TNUSRB, TET, and more. Personalized daily tests, syllabus-mapped materials, and real-time analytics.",
  keywords: ["TNPSC", "TNUSRB", "TET", "Tamil Nadu Exams", "Exam Prep", "Group 4", "Group 2"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ta-IN">
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
