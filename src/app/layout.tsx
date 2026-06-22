import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Lex AI Translator — Translate Anything, Instantly",
  description:
    "Fast, accurate AI-powered translations across 70+ languages. Built with Lex AI Translator for free, open-source machine translation.",
  keywords: [
    "translator",
    "AI translator",
    "language translation",
    "Lex AI Translator",
    "free translator",
    "machine translation",
  ],
  authors: [{ name: "Lex AI" }],
  openGraph: {
    title: "Lex AI Translator",
    description: "Translate Anything, Instantly. 70+ languages supported.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const theme = localStorage.getItem('lex-theme');
                if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.documentElement.classList.add('dark');
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
