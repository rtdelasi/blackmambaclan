import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter, JetBrains_Mono } from "next/font/google";
import { AmbientBackground } from "@/components/ui/AmbientBackground";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://blackmambaclan.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "BLACK MAMBA CLAN | Competitive eFootball Mobile",
    template: "%s | BLACK MAMBA CLAN",
  },
  description:
    "BLACK MAMBA CLAN — Venomously Dominant. Official headquarters for our competitive eFootball Mobile roster, leadership, Hall of Fame, and recruitment.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon.png", type: "image/png", sizes: "64x64" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    siteName: "BLACK MAMBA CLAN",
    title: "BLACK MAMBA CLAN | Competitive eFootball Mobile",
    description:
      "Venomously Dominant. Official eFootball Mobile esports clan headquarters.",
    images: [
      {
        url: "/brand/og-image.png",
        width: 1200,
        height: 630,
        alt: "BLACK MAMBA CLAN official crest",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "BLACK MAMBA CLAN | Competitive eFootball Mobile",
    description:
      "Venomously Dominant. Official eFootball Mobile esports clan headquarters.",
    images: ["/brand/og-image.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#050506",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${barlowCondensed.variable} ${inter.variable} ${jetbrainsMono.variable} h-full`}
    >
      <body className="relative min-h-full bg-bg text-white antialiased">
        <AmbientBackground />
        <ToastProvider>
          <div className="relative z-10 flex min-h-screen flex-col">
            {children}
          </div>
        </ToastProvider>
      </body>
    </html>
  );
}
