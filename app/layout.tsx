import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import "./globals.css";

/** Manrope: fonte oficial da Tutory 2.0 (variável, 200–800) */
const manrope = localFont({ src: "./fonts/Manrope.woff2", weight: "200 800", variable: "--font-manrope", display: "swap" });
/** Anton (OFL): títulos condensados do modelo 3 · Pôster */
/** Montserrat (OFL): títulos do modelo 2 · Deck */
const montserrat = localFont({ src: "./fonts/Montserrat.woff", weight: "100 900", variable: "--font-montserrat", display: "swap" });
/** Unbounded (OFL): títulos do modelo 2 · Deck */
const unbounded = localFont({ src: "./fonts/Unbounded.woff2", weight: "200 900", variable: "--font-unbounded", display: "swap" });
/** Permanent Marker e Rubik Wet Paint (OFL): capa de rua do modelo 3 */
const marker = localFont({ src: "./fonts/PermanentMarker.woff2", weight: "400", variable: "--font-marker", display: "swap" });
const wet = localFont({ src: "./fonts/RubikWetPaint.woff2", weight: "400", variable: "--font-wet", display: "swap" });
const anton = localFont({ src: "./fonts/Anton.woff", weight: "400", variable: "--font-anton", display: "swap" });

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
      <body className={`${manrope.variable} ${anton.variable} ${montserrat.variable} ${unbounded.variable} ${marker.variable} ${wet.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
