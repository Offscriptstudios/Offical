import React from "react";
import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/constants";
import SectionHeader from "@/components/ui/SectionHeader";
import WorkIndex from "@/components/work/WorkIndex";
import JsonLd from "@/components/seo/JsonLd";

export const metadata: Metadata = {
  title: "Work — Verified Engineering Systems & Portfolio",
  description:
    "Explore OFFSCRIPT's portfolio of verified engineering systems, autonomous AI agents, developer tooling, and production platforms.",
  alternates: {
    canonical: `${SITE_CONFIG.url}/work`,
  },
  openGraph: {
    title: "Work — Verified Engineering Systems | OFFSCRIPT",
    description:
      "Explore OFFSCRIPT's portfolio of verified engineering systems, autonomous AI agents, developer tooling, and production platforms.",
    url: `${SITE_CONFIG.url}/work`,
  },
};

export default function WorkPage() {
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_CONFIG.url },
      { "@type": "ListItem", position: 2, name: "Work", item: `${SITE_CONFIG.url}/work` },
    ],
  };

  return (
    <div className="w-full py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <JsonLd data={breadcrumbJsonLd} />
      <SectionHeader
        badge="ENGINEERING REPOSITORIES"
        title="VERIFIED SYSTEMS."
        subtitle="Autonomous agents, developer tooling, and production platforms built with technical rigor."
        description="Every system featured here is an authentic engineering artifact. We do not fabricate clients, vanity metrics, or speculative impact claims."
      />

      <WorkIndex />
    </div>
  );
}
