import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "FLORA — The Language of Flowers",
  description:
    "An immersive digital botanical sanctuary where flowers speak in hidden emotions, memories, and poetic silence. Every bloom has a story. Every petal holds a secret.",
  icons: {
    icon: "/favicon.ico",
  },
  keywords: [
    "FLORA",
    "Language of Flowers",
    "Floriography",
    "Interactive 3D Botanical Experience",
    "Digital Storytelling",
  ],
  openGraph: {
    title: "FLORA — The Language of Flowers",
    description:
      "Every bloom has a story. Every petal holds a secret. Enter an interactive 3D botanical sanctuary.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#080B09",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${manrope.variable} bg-[#080B09] text-[#D6C6A9] antialiased`}
    >
      <body className="min-h-screen bg-[#080B09] text-[#D6C6A9] font-sans selection:bg-[#A85F67]/40">
        {children}
      </body>
    </html>
  );
}
