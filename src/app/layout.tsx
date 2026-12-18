import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SITE_CONFIG } from "@/lib/constants";
import PublicLayoutWrapper from "@/components/layout/PublicLayoutWrapper";
import { Analytics } from "@vercel/analytics/react";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#171717",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description:
    "OFFSCRIPT is an independent digital engineering studio building digital products, AI systems, web experiences and custom software.",
  keywords: [
    "Digital Engineering Studio",
    "Independent Engineering Studio",
    "Creative Development",
    "AI Agents",
    "Software Architecture",
    "Next.js Development",
    "Machine Intelligence",
    "OFFSCRIPT",
  ],
  authors: [{ name: SITE_CONFIG.name, url: SITE_CONFIG.url }],
  creator: SITE_CONFIG.name,
  alternates: {
    canonical: SITE_CONFIG.url,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.name,
    title: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    description:
      "OFFSCRIPT is an independent digital engineering studio building digital products, AI systems, web experiences and custom software.",
    images: [
      {
        url: `${SITE_CONFIG.url}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    description:
      "OFFSCRIPT is an independent digital engineering studio building digital products, AI systems, web experiences and custom software.",
    images: [`${SITE_CONFIG.url}/opengraph-image`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_CONFIG.url}/#organization`,
      name: SITE_CONFIG.name,
      legalName: SITE_CONFIG.legalName,
      url: SITE_CONFIG.url,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_CONFIG.url}/icon.svg`,
      },
      email: SITE_CONFIG.email,
      contactPoint: [
        {
          "@type": "ContactPoint",
          email: SITE_CONFIG.email,
          contactType: "customer service",
          availableLanguage: ["English", "Hindi", "Punjabi"],
        },
        {
          "@type": "ContactPoint",
          email: "inquiries@offscriptstudios.tech",
          contactType: "sales",
          availableLanguage: ["English"],
        },
      ],
      sameAs: ["https://github.com/Offscriptstudios/Offical"],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_CONFIG.url}/#website`,
      url: SITE_CONFIG.url,
      name: SITE_CONFIG.name,
      description:
        "OFFSCRIPT Studio builds modern websites, custom software, AI-powered applications and intelligent business automation solutions.",
      publisher: {
        "@id": `${SITE_CONFIG.url}/#organization`,
      },
    },
    {
      "@type": "ProfessionalService",
      "@id": `${SITE_CONFIG.url}/#service`,
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
      image: `${SITE_CONFIG.url}/opengraph-image`,
      email: SITE_CONFIG.email,
      description:
        "Independent digital engineering studio building modern websites, custom software, AI-powered applications, and intelligent business automation solutions.",
      serviceType: [
        "Website Development",
        "Custom Software Development",
        "AI Application Development",
        "Business Process Automation",
        "Backend & Cloud Engineering",
        "SaaS Development",
      ],
      provider: {
        "@id": `${SITE_CONFIG.url}/#organization`,
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${geistSans.variable} ${geistMono.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-obsidian text-ivory antialiased selection:bg-acid selection:text-obsidian min-h-screen flex flex-col font-sans">
        <PublicLayoutWrapper>{children}</PublicLayoutWrapper>
        <Analytics />
      </body>
    </html>
  );
}
