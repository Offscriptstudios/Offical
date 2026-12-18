import React from "react";
import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/constants";
import Hero from "@/components/sections/Hero";
import PortfolioMarquee from "@/components/sections/PortfolioMarquee";
import StudioStatement from "@/components/sections/StudioStatement";
import SelectedWork from "@/components/sections/SelectedWork";
import ServicesPreview from "@/components/sections/ServicesPreview";
import Process from "@/components/sections/Process";
import ContactCTA from "@/components/sections/ContactCTA";

export const metadata: Metadata = {
  title: {
    absolute: "OFFSCRIPT Studio | Software Development & AI Solutions",
  },
  description:
    "OFFSCRIPT Studio builds modern websites, custom software, AI-powered applications and intelligent business automation solutions.",
  alternates: {
    canonical: SITE_CONFIG.url,
  },
  openGraph: {
    type: "website",
    url: SITE_CONFIG.url,
    title: "OFFSCRIPT Studio | Software Development & AI Solutions",
    description:
      "OFFSCRIPT Studio builds modern websites, custom software, AI-powered applications and intelligent business automation solutions.",
    images: [
      {
        url: `${SITE_CONFIG.url}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "OFFSCRIPT Studio | Software Development & AI Solutions",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "OFFSCRIPT Studio | Software Development & AI Solutions",
    description:
      "OFFSCRIPT Studio builds modern websites, custom software, AI-powered applications and intelligent business automation solutions.",
    images: [`${SITE_CONFIG.url}/opengraph-image`],
  },
};

export default function HomePage() {
  return (
    <div className="w-full">
      <Hero />
      <PortfolioMarquee />
      <StudioStatement />
      <SelectedWork />
      <ServicesPreview />
      <Process />
      <ContactCTA />
    </div>
  );
}
