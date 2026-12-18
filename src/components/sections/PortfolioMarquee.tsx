import React from "react";
import Link from "next/link";
import { PROJECTS } from "@/content/projects";

interface MarqueeEntry {
  key: string;
  label: string;
  href: string;
}

const MARQUEE_ITEMS: MarqueeEntry[] = [
  ...PROJECTS.map((project) => ({
    key: project.slug,
    label: project.title,
    href: `/work/${project.slug}`,
  })),
  {
    key: "cuebase",
    label: "Cuebase",
    href: "/work",
  },
];

/**
 * Editorial Horizontal Portfolio Marquee.
 * Displays verified OFFSCRIPT projects + Cuebase in a seamless, never-ending loop.
 * Uses 2x items per half-track so it remains gap-free even on 4K/ultrawide displays,
 * pauses on hover/focus, hides cloned tracks from screen readers,
 * and falls back cleanly on mobile / reduced-motion.
 */
export default function PortfolioMarquee() {
  const renderTrackItems = (prefix: string, hidden = false) =>
    MARQUEE_ITEMS.map((item) => (
      <React.Fragment key={`${prefix}-${item.key}`}>
        <Link
          href={item.href}
          tabIndex={hidden ? -1 : undefined}
          className="font-display text-xl lg:text-2xl font-bold uppercase tracking-tight text-ivory-muted hover:text-acid transition-colors px-6 lg:px-10 whitespace-nowrap focus-visible:text-acid"
        >
          {item.label}
        </Link>
        <span
          aria-hidden="true"
          className="font-mono text-xs text-acid/60 select-none"
        >
          /
        </span>
      </React.Fragment>
    ));

  return (
    <section
      aria-label="Selected Portfolio Index"
      className="w-full bg-obsidian border-b border-obsidian-border py-5 sm:py-6 overflow-hidden"
    >
      {/* Mobile & Reduced-Motion Friendly Static Wrap (< sm) */}
      <div className="sm:hidden px-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
        {MARQUEE_ITEMS.map((item) => (
          <Link
            key={item.key}
            href={item.href}
            className="font-display text-sm font-bold uppercase tracking-wider text-ivory-muted hover:text-acid transition-colors"
          >
            {item.label}
          </Link>
        ))}
      </div>

      {/* Desktop / Tablet Seamless Never-Ending Horizontal Marquee (sm+) */}
      <div className="hidden sm:block marquee-container">
        <div className="animate-offscript-marquee items-center">
          {/* First Half (2x sequence so width always exceeds viewport; 1st copy accessible, 2nd hidden) */}
          <div className="flex items-center shrink-0">
            {renderTrackItems("a", false)}
          </div>
          <div className="flex items-center shrink-0" aria-hidden="true">
            {renderTrackItems("b", true)}
          </div>

          {/* Second Identical Half for Seamless -50% Loop (Hidden from Screen Readers) */}
          <div className="flex items-center shrink-0" aria-hidden="true">
            {renderTrackItems("c", true)}
          </div>
          <div className="flex items-center shrink-0" aria-hidden="true">
            {renderTrackItems("d", true)}
          </div>
        </div>
      </div>
    </section>
  );
}
