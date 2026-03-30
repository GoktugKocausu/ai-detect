import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-body",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin", "latin-ext"],
  variable: "--font-heading",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#2dd4bf",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_URL || "https://ai-detect.vercel.app"),
  title: "AI mi Gerçek mi? | Gözünü Test Et",
  description:
    "Görselin AI tarafından mı üretildiğini yoksa gerçek mi olduğunu tahmin et! 500+ görsel, günlük bulmaca, seri takibi.",
  keywords: ["AI", "yapay zeka", "görsel", "tahmin", "oyun", "quiz", "günlük bulmaca"],
  authors: [{ name: "AI Detect" }],
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "AI Detect",
  },
  openGraph: {
    title: "AI mi Gerçek mi? | Gözünü Test Et",
    description:
      "Görselin AI mi yoksa gerçek mi olduğunu tahmin edebilir misin? 500+ görsel, 7 saniye, her gün yeni bulmaca!",
    type: "website",
    locale: "tr_TR",
    siteName: "AI mi Gerçek mi?",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "AI mi Gerçek mi? - Gözünü test et",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI mi Gerçek mi?",
    description: "Görselin AI mi yoksa gerçek mi? 500+ görsel, 7 saniye süre. Sen de dene!",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
      </head>
      <body className="min-h-screen antialiased">
        <div className="animated-bg" />
        <div className="noise-overlay" />
        <div className="relative z-10 flex flex-col min-h-screen">{children}</div>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
