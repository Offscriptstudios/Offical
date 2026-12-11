"use client";

import React, { useRef } from "react";
import dynamic from "next/dynamic";
import { SITE_CONFIG } from "@/lib/constants";
import Button from "@/components/ui/Button";
import CanvasFallback from "@/components/three/CanvasFallback";
import CornerColorFlow from "@/components/ui/CornerColorFlow";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from "motion/react";

// Dynamically load the HeroLottie visual to isolate SSR and keep client hydration snappy
const HeroLottie = dynamic(
  () => import("@/components/ui/HeroLottie"),
  {
    ssr: false,
    loading: () => <CanvasFallback />,
  }
);

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  // Scroll-linked exit blur and depth when advancing to the next section
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const heroOpacity = useTransform(scrollYProgress, [0, 0.65, 1], [1, 0.85, 0.25]);
  const heroBlur = useTransform(
    scrollYProgress,
    [0, 0.45, 1],
    ["blur(0px)", "blur(2px)", "blur(10px)"]
  );
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.96]);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.05,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.65,
        ease: [0.16, 1, 0.3, 1],
      },
    },
  };

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-[calc(100vh-5rem)] flex flex-col justify-between pt-4 pb-12 lg:pt-6 lg:pb-16 overflow-hidden border-b border-obsidian-border bg-obsidian"
    >
      {/* Background Subtle Architectural Grid */}
      <div className="absolute inset-0 bg-grid-pattern opacity-25 pointer-events-none" />

      {/* 2D Fluid Kinetic Color Flow: Originates in top-right, sweeps to left corner on scroll */}
      <CornerColorFlow scrollYProgress={scrollYProgress} />

      <motion.div
        style={
          shouldReduceMotion
            ? undefined
            : {
                opacity: heroOpacity,
                filter: heroBlur,
                scale: heroScale,
              }
        }
        className="w-full flex-1 flex flex-col justify-between"
      >
        {/* Top Editorial Ribbon: Studio Positioning */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full mb-6 lg:mb-10">
        <div className="flex flex-wrap items-center justify-between gap-3 py-3 border-b border-obsidian-border font-mono text-xs text-ivory-dim tracking-wider">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-acid inline-block" />
            <span className="text-ivory font-medium uppercase">{SITE_CONFIG.positioning}</span>
          </div>
          <div className="text-acid font-medium tracking-widest text-[11px] uppercase">
            {SITE_CONFIG.tagline}
          </div>
        </div>
      </div>

      {/* Main Hero Stage: Balanced Split between Headline & 3D Sculpture */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Oversized Typographic Anchor */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-7 flex flex-col justify-center z-10"
          >
            {/* Oversized Headline with Calibrated Breakpoint Scaling */}
            <motion.h1
              variants={itemVariants}
              className="font-display text-[2.5rem] xs:text-5xl sm:text-6xl md:text-7xl lg:text-[4.25rem] xl:text-[5.25rem] 2xl:text-[5.75rem] font-bold tracking-tight text-ivory leading-[0.93] uppercase"
            >
              <span className="block">{SITE_CONFIG.headline.line1}</span>
              <span className="block text-ivory">{SITE_CONFIG.headline.line2}</span>
              <span className="block text-acid relative inline-block">
                {SITE_CONFIG.headline.line3}
              </span>
            </motion.h1>

            {/* Supporting Statement */}
            <motion.p
              variants={itemVariants}
              className="mt-6 sm:mt-7 font-sans text-base sm:text-lg md:text-xl text-ivory-muted max-w-xl leading-relaxed font-light"
            >
              {SITE_CONFIG.statement}
            </motion.p>

            {/* CTAs */}
            <motion.div
              variants={itemVariants}
              className="mt-8 sm:mt-9 flex flex-wrap items-center gap-4"
            >
              <Button
                href="/work"
                variant="primary"
                size="lg"
                withArrow
                aria-label="Explore our work"
              >
                EXPLORE OUR WORK
              </Button>
              <Button
                href="/contact"
                variant="outline"
                size="lg"
                withArrow
                aria-label="Start a project inquiry"
              >
                START A PROJECT
              </Button>
            </motion.div>
          </motion.div>

          {/* Right Column: Hero Visual (Lottie Animation) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 relative w-full h-[380px] sm:h-[460px] lg:h-[540px] flex items-center justify-center"
          >
            <div className="w-full h-full relative">
              <HeroLottie />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Editorial Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full mt-10 pt-4 border-t border-obsidian-border">
        <div className="flex flex-wrap items-center justify-between text-xs font-mono text-ivory-dim gap-4">
          <div className="flex items-center gap-2">
            <span className="uppercase tracking-wider text-ivory">
              OFFSCRIPT DIGITAL STUDIO
            </span>
          </div>
          <div>
            <a
              href="#statement"
              className="tracking-wider text-acid hover:text-ivory transition-colors flex items-center gap-1.5"
            >
              <span>EXPLORE STUDIO</span>
              <span>↓</span>
            </a>
          </div>
        </div>
      </div>
      </motion.div>
    </section>
  );
}
