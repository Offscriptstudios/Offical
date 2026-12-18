import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SITE_CONFIG, PROCESS_STEPS } from "@/lib/constants";
import {
  DEDICATED_SERVICE_PAGES,
  getServicePageBySlug,
} from "@/content/servicePages";
import Tag from "@/components/ui/Tag";
import Button from "@/components/ui/Button";
import JsonLd from "@/components/seo/JsonLd";
import { ArrowLeft, ArrowUpRight, Check, Layers, Terminal } from "lucide-react";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return DEDICATED_SERVICE_PAGES.map((service) => ({
    slug: service.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = getServicePageBySlug(slug);

  if (!service) {
    return { title: "Service Not Found" };
  }

  const canonicalUrl = `${SITE_CONFIG.url}/services/${service.slug}`;

  return {
    title: service.seoTitle,
    description: service.metaDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      url: canonicalUrl,
      title: `${service.seoTitle} | ${SITE_CONFIG.name}`,
      description: service.metaDescription,
      images: [
        {
          url: `${SITE_CONFIG.url}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: `${service.serviceName} — ${SITE_CONFIG.name}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${service.seoTitle} | ${SITE_CONFIG.name}`,
      description: service.metaDescription,
      images: [`${SITE_CONFIG.url}/opengraph-image`],
    },
  };
}

export default async function DedicatedServicePage({ params }: Props) {
  const { slug } = await params;
  const service = getServicePageBySlug(slug);

  if (!service) {
    notFound();
  }

  const canonicalUrl = `${SITE_CONFIG.url}/services/${service.slug}`;

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_CONFIG.url,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Services",
            item: `${SITE_CONFIG.url}/services`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: service.serviceName,
            item: canonicalUrl,
          },
        ],
      },
      {
        "@type": "Service",
        name: service.serviceName,
        serviceType: service.serviceName,
        description: service.metaDescription,
        url: canonicalUrl,
        provider: {
          "@type": "Organization",
          name: SITE_CONFIG.name,
          url: SITE_CONFIG.url,
          email: SITE_CONFIG.email,
        },
      },
    ],
  };

  const otherServices = DEDICATED_SERVICE_PAGES.filter(
    (item) => item.slug !== service.slug
  );

  return (
    <div className="w-full py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <JsonLd data={structuredData} />

      {/* Breadcrumb & Back Navigation */}
      <nav aria-label="Breadcrumb" className="mb-10 flex items-center gap-3 font-mono text-xs text-ivory-dim">
        <Link
          href="/services"
          className="inline-flex items-center gap-2 text-ivory-muted hover:text-acid transition-colors group"
        >
          <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
          <span>ALL SERVICES</span>
        </Link>
        <span>/</span>
        <span className="text-acid uppercase">{service.serviceName}</span>
      </nav>

      {/* Hero Header */}
      <header className="pb-12 border-b border-obsidian-border">
        <span className="font-mono text-xs uppercase tracking-widest text-acid block mb-4">
          {service.badge}
        </span>
        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-ivory max-w-4xl leading-[1.02]">
          {service.h1}
        </h1>
        <p className="mt-6 font-sans text-base sm:text-lg text-ivory-muted max-w-3xl leading-relaxed font-light">
          {service.intro}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Button href="/contact" variant="primary" size="lg" withArrow>
            START A PROJECT
          </Button>
          <Button
            href={service.recommendedPackage.href}
            variant="outline"
            size="lg"
            withArrow
          >
            VIEW {service.recommendedPackage.name.toUpperCase()}
          </Button>
        </div>
      </header>

      {/* Who It Serves & Problem Solved */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 py-12 border-b border-obsidian-border">
        <div className="p-8 border border-obsidian-border bg-obsidian-surface">
          <h2 className="font-mono text-xs uppercase tracking-widest text-acid mb-3">
            Who This Practice Serves
          </h2>
          <p className="font-sans text-sm sm:text-base text-ivory-muted leading-relaxed font-light">
            {service.whoItIsFor}
          </p>
        </div>

        <div className="p-8 border border-obsidian-border bg-obsidian-surface">
          <h2 className="font-mono text-xs uppercase tracking-widest text-ivory-dim mb-3">
            Bottlenecks We Eliminate
          </h2>
          <p className="font-sans text-sm sm:text-base text-ivory-muted leading-relaxed font-light">
            {service.problemSolved}
          </p>
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="py-16 border-b border-obsidian-border">
        <div className="mb-10">
          <span className="font-mono text-xs uppercase tracking-widest text-acid block mb-2">
            CAPABILITIES &amp; SCOPE
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-ivory tracking-tight">
            What We Engineer in {service.serviceName}.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {service.capabilities.map((cap) => (
            <article
              key={cap.title}
              className="p-7 border border-obsidian-border bg-obsidian-surface flex flex-col justify-between"
            >
              <div>
                <h3 className="font-display text-xl font-bold text-ivory mb-3 tracking-tight">
                  {cap.title}
                </h3>
                <p className="font-sans text-sm text-ivory-muted leading-relaxed font-light">
                  {cap.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Deliverables & Stack */}
      <section className="py-16 border-b border-obsidian-border grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 p-8 border border-obsidian-border bg-obsidian-surface">
          <h2 className="font-mono text-xs uppercase tracking-widest text-acid mb-6 flex items-center gap-2">
            <Layers className="w-4 h-4" />
            <span>Tangible Deliverables</span>
          </h2>
          <ul className="space-y-3 font-sans text-sm sm:text-base text-ivory-muted">
            {service.deliverables.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span className="w-4 h-4 bg-acid/10 border border-acid/40 flex items-center justify-center shrink-0 mt-1">
                  <Check className="w-2.5 h-2.5 text-acid" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5 p-8 border border-obsidian-border bg-obsidian-surface space-y-6">
          <div>
            <h2 className="font-mono text-xs uppercase tracking-widest text-ivory-dim mb-4 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-acid" />
              <span>Primary Engineering Stack</span>
            </h2>
            <div className="flex flex-wrap gap-2">
              {service.techStack.map((tech) => (
                <Tag key={tech} variant="default" size="md">
                  {tech}
                </Tag>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-obsidian-border">
            <h3 className="font-mono text-xs uppercase tracking-widest text-ivory-dim mb-3">
              Verified Portfolio Artifacts
            </h3>
            <div className="space-y-3">
              {service.relevantProjects.map((proj) => (
                <Link
                  key={proj.slug}
                  href={`/work/${proj.slug}`}
                  className="block p-3.5 border border-obsidian-border bg-obsidian hover:border-acid/50 transition-colors group"
                >
                  <div className="flex items-center justify-between font-mono text-xs text-ivory group-hover:text-acid font-semibold">
                    <span>{proj.title}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </div>
                  <p className="mt-1 font-sans text-xs text-ivory-dim">
                    {proj.summary}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Delivery Process */}
      <section className="py-16 border-b border-obsidian-border">
        <div className="mb-10">
          <span className="font-mono text-xs uppercase tracking-widest text-acid block mb-2">
            EXECUTION MODEL
          </span>
          <h2 className="font-display text-3xl font-bold text-ivory tracking-tight">
            How Every Engagement Ships.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {PROCESS_STEPS.map((step) => (
            <div
              key={step.step}
              className="p-5 border border-obsidian-border bg-obsidian-surface"
            >
              <span className="font-mono text-xs text-acid font-bold">
                {step.step}
              </span>
              <h3 className="font-display text-lg font-bold text-ivory mt-1 mb-2">
                {step.title}
              </h3>
              <p className="font-sans text-xs text-ivory-muted leading-relaxed font-light">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Related Services */}
      <section className="py-12 border-b border-obsidian-border">
        <h2 className="font-mono text-xs uppercase tracking-widest text-ivory-dim mb-6">
          Explore Other Practices
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {otherServices.map((other) => (
            <Link
              key={other.slug}
              href={`/services/${other.slug}`}
              className="p-5 border border-obsidian-border bg-obsidian-surface hover:border-acid/40 transition-colors group"
            >
              <div className="flex items-center justify-between font-display text-base font-bold text-ivory group-hover:text-acid">
                <span>{other.serviceName}</span>
                <ArrowUpRight className="w-4 h-4" />
              </div>
              <p className="mt-2 font-sans text-xs text-ivory-dim line-clamp-2">
                {other.metaDescription}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Conversion CTA */}
      <section className="mt-16 p-8 sm:p-14 border border-obsidian-border bg-obsidian-surface flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
        <div>
          <span className="font-mono text-xs text-acid uppercase tracking-widest block mb-2">
            DISCUSS YOUR SCOPE
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-ivory tracking-tight">
            Need {service.serviceName.toLowerCase()} engineered properly?
          </h2>
          <p className="mt-2 font-sans text-sm sm:text-base text-ivory-muted max-w-2xl font-light">
            Share your requirements or schedule a 30-minute discovery consultation. Direct email:{" "}
            <a
              href={`mailto:${SITE_CONFIG.email}`}
              className="text-acid underline underline-offset-4"
            >
              {SITE_CONFIG.email}
            </a>
            .
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <Button href="/contact" variant="primary" size="lg" withArrow>
            REQUEST A QUOTE
          </Button>
          <Button href="/packages" variant="outline" size="lg" withArrow>
            VIEW PACKAGES
          </Button>
        </div>
      </section>
    </div>
  );
}
