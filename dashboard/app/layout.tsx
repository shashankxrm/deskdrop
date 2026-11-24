import type { Metadata } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import { SiteFooter, SiteHeader } from "@/components/Shell";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "deskdrop",
  description: "Share a URL from your phone. A paired laptop opens it.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${geist.variable} ${geistMono.variable}`}>
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 bg-[radial-gradient(900px_500px_at_15%_-10%,rgba(232,168,124,0.12),transparent_55%),radial-gradient(700px_400px_at_90%_0%,rgba(243,236,228,0.05),transparent_50%)]"
        />
        <div className="relative flex min-h-dvh flex-col">
          <SiteHeader />
          {children}
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
