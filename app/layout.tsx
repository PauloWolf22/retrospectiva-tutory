import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import "./globals.css";

/** Manrope: fonte oficial da Tutory 2.0 (variável, 200–800) */
const manrope = localFont({ src: "./fonts/Manrope.woff2", weight: "200 800", variable: "--font-manrope", display: "swap" });
/** Big Shoulders Display (OFL): títulos condensados do modelo 3 · Pôster */
/** Unbounded (OFL): números do modelo 2 · Deck */
const unbounded = localFont({ src: "./fonts/Unbounded.woff2", weight: "200 900", variable: "--font-unbounded", display: "swap" });
/** Permanent Marker (OFL): única fonte expressiva do modelo 3, só nos destaques */
const marker = localFont({ src: "./fonts/PermanentMarker.woff2", weight: "400", variable: "--font-marker", display: "swap" });
const cond = localFont({ src: "./fonts/BigShouldersDisplay.woff2", weight: "500 900", variable: "--font-cond", display: "swap" });

export const metadata: Metadata = {
  title: "Retrospectiva Tutory",
  description: "Seu ano de estudos na Tutory.",
};

export const viewport: Viewport = {
  themeColor: "#020308",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="dark">
      <body className={`${manrope.variable} ${cond.variable} ${unbounded.variable} ${marker.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
