import type { Metadata } from "next";
import './globals.css'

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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
