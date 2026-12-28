import type { Metadata, Viewport } from "next";
import { SITE_CONFIG } from "@/core/config/site";
import { LocaleProvider } from "@/core/i18n/locale-context";
import "./globals.css";

const description =
  "Native Linux file manager in Rust + Tauri v2: Dolphin-style tabs and Split View, folder weight distribution by file type, Dev Bloat cleaner and BLAKE3 duplicate finder.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.siteUrl),
  title: {
    default: "Ferrum Files: Rust file manager and disk cleaner for Linux",
    template: "%s | Ferrum Files",
  },
  description,
  applicationName: SITE_CONFIG.name,
  authors: [{ name: SITE_CONFIG.authorName, url: SITE_CONFIG.authorUrl }],
  keywords: [
    "Linux file manager",
    "Rust",
    "Tauri",
    "Dolphin alternative",
    "disk usage analyzer",
    "duplicate finder",
    "KDE Plasma",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE_CONFIG.name,
    title: "Ferrum Files: Rust file manager and disk cleaner for Linux",
    description,
    locale: "en_US",
    alternateLocale: ["es_ES"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ferrum Files: Rust file manager and disk cleaner for Linux",
    description,
    creator: "@arangurendev",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0b0e" },
  ],
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: SITE_CONFIG.name,
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Linux",
  softwareVersion: SITE_CONFIG.version,
  description,
  url: SITE_CONFIG.siteUrl,
  downloadUrl: SITE_CONFIG.githubReleases,
  license: "https://opensource.org/licenses/MIT",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  author: { "@type": "Person", name: SITE_CONFIG.authorName, url: SITE_CONFIG.authorUrl },
  codeRepository: SITE_CONFIG.githubRepo,
};

const COLOR_SCHEME_SCRIPT = `try{document.querySelector('meta[name="color-scheme"]').content=localStorage.getItem("color-scheme")??"light dark"}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: COLOR_SCHEME_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        <LocaleProvider>{children}</LocaleProvider>
      </body>
    </html>
  );
}
