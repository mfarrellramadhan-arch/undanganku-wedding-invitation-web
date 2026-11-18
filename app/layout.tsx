import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Cormorant_Garamond, Noto_Naskh_Arabic, Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";

import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-cormorant",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const arabic = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  variable: "--font-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000"),
  title: {
    default: "Undangan Pernikahan Raka & Nadya",
    template: "%s",
  },
  description: "Dengan penuh sukacita, Raka & Nadya mengundang Anda hadir dan memberikan doa restu pada 12 Desember 2026.",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  icons: { icon: "/icon.svg", apple: "/apple-icon.svg" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="id" className={`${cormorant.variable} ${playfair.variable} ${jakarta.variable} ${arabic.variable}`}>
      <body>{children}</body>
    </html>
  );
}
