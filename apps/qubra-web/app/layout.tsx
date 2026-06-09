import type { Metadata } from "next";
import { Montserrat } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '../providers/AuthProvider';
import QueryProvider from '../providers/QueryProvider';

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: "Qubra — Tamil Nadu's Premier Exam Preparation Ecosystem",
  description: "The most advanced platform for TNPSC, TNUSRB, TET, and more. Personalized daily tests, syllabus-mapped materials, and real-time analytics.",
  keywords: ["TNPSC", "TNUSRB", "TET", "Tamil Nadu Exams", "Exam Prep", "Group 4", "Group 2"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ta-IN" className={montserrat.className}>
      <body>
        <QueryProvider>
          <AuthProvider>
            <main>{children}</main>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
