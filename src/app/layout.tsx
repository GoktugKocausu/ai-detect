import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { JsonLd } from "@/components/JsonLd";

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
  metadataBase: new URL("https://aimigercekmi.com"),
  title: {
    default: "AI mi Gerçek mi? | Yapay Zeka Görsel Testi",
    template: "%s | AI mi Gerçek mi?",
  },
  description:
    "Görselin AI tarafından mı üretildiğini yoksa gerçek mi olduğunu tahmin et! 350+ görsel, 5 kategori, günlük bulmaca ve seri takibi ile gözünü test et.",
  keywords: [
    "AI mi gerçek mi",
    "yapay zeka testi",
    "AI görsel testi",
    "gerçek mi sahte mi",
    "yapay zeka oyunu",
    "AI quiz",
    "günlük bulmaca",
    "görsel tahmin oyunu",
    "AI dedektörü",
    "yapay zeka görselleri",
  ],
  authors: [{ name: "aimigercekmi.com" }],
  creator: "aimigercekmi.com",
  publisher: "aimigercekmi.com",
  manifest: "/manifest.json",
  verification: {
    google: "weITaF6lEjUaWLFzl7pjQdkQqjQbuSCuDR7BpMS8n_k",
  },
  alternates: {
    canonical: "https://aimigercekmi.com",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "AI mi Gerçek mi?",
  },
  openGraph: {
    title: "AI mi Gerçek mi? | Yapay Zeka Görsel Testi",
    description:
      "Görselin AI mi yoksa gerçek mi olduğunu tahmin edebilir misin? 350+ görsel, 5 kategori, 7 saniye süre. Sen de dene!",
    url: "https://aimigercekmi.com",
    type: "website",
    locale: "tr_TR",
    siteName: "AI mi Gerçek mi?",
    images: [
      {
        url: "https://aimigercekmi.com/og-image.png",
        width: 1200,
        height: 630,
        alt: "AI mi Gerçek mi? - Yapay zeka görsel testi",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI mi Gerçek mi? | Gözünü Test Et",
    description: "Görselin AI mi yoksa gerçek mi? 350+ görsel, 7 saniye süre. Sen de dene!",
    images: ["https://aimigercekmi.com/og-image.png"],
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
        <JsonLd />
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
