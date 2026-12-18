"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { PROJECTS, CATEGORIES } from "@/content/projects";
import Tag from "@/components/ui/Tag";
import Button from "@/components/ui/Button";
import MotionWrapper from "@/components/motion/MotionWrapper";
import ArchitectureFlow from "@/components/work/ArchitectureFlow";
import {
  ArrowUpRight,
  ShieldCheck,
  Terminal,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function WorkIndex() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const filteredProjects = useMemo(() => {
    if (selectedCategory === "All") return PROJECTS;
    return PROJECTS.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <div className="space-y-12">
      {/* Category Filter Bar */}
      <div className="flex flex-wrap items-center gap-2 pb-6 border-b border-obsidian-border font-mono text-xs">
        <span className="text-ivory-dim uppercase tracking-wider mr-2 text-[11px]">
          Filter Discipline:
        </span>
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "px-3 py-1.5 uppercase tracking-wider text-[11px] transition-all duration-200 cursor-pointer border",
                isSelected
                  ? "bg-acid text-obsidian border-acid font-semibold"
                  : "bg-obsidian-surface text-ivory-muted hover:text-ivory border-obsidian-border hover:border-ivory/30"
              )}
            >
              {cat}
              <span className="ml-1.5 opacity-60 text-[10px]">
                ({cat === "All" ? PROJECTS.length : PROJECTS.filter((p) => p.category === cat).length})
              </span>
            </button>
          );
        })}
      </div>

      {/* Projects Showcase Stream */}
      <div className="space-y-12">
        {filteredProjects.map((project, idx) => (
          <MotionWrapper
            key={project.slug}
            delay={idx * 0.06}
            className="group relative border border-obsidian-border bg-obsidian-surface p-6 sm:p-10 transition-all duration-300 hover:border-ivory/40"
          >
            {/* Top Metadata Ribbon */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-obsidian-border font-mono text-xs">
              <div className="flex items-center gap-3">
                <span className="text-acid uppercase tracking-wider font-semibold">
                  {project.category}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Tag variant="acid" size="sm">
                  {project.status}
                </Tag>
              </div>
            </div>

            {/* Main Content Split: Editorial Info Left, Distinctive Diagram Right */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-8 items-start">
              {/* Left Column */}
              <div className="lg:col-span-7 flex flex-col justify-between">
                <div>
                  <Link href={`/work/${project.slug}`} className="group/link block">
                    <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ivory group-hover/link:text-acid transition-colors">
                      {project.title}
                    </h2>
                  </Link>

                  <p className="font-mono text-xs text-acid tracking-wide mt-1.5 mb-4 uppercase">
                    {project.tagline}
                  </p>
                  <p className="font-sans text-sm sm:text-base text-ivory-muted leading-relaxed font-light mb-6">
                    {project.description}
                  </p>
                </div>

                {/* Architecture Summary Box */}
                <div className="p-4 bg-obsidian border border-obsidian-border mb-6">
                  <div className="flex items-center gap-2 font-mono text-[10px] text-ivory-dim uppercase tracking-widest mb-1">
                    <Terminal className="w-3.5 h-3.5 text-acid" />
                    <span>Architecture Blueprint</span>
                  </div>
                  <p className="font-mono text-xs text-ivory-muted leading-relaxed">
                    {project.architectureSummary}
                  </p>
                </div>

                {/* Tech Badges */}
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <Tag key={tech} variant="default" size="sm">
                      {tech}
                    </Tag>
                  ))}
                </div>
              </div>

              {/* Right Column: Interactive 2D System Flow Blueprint */}
              <div className="lg:col-span-5 flex flex-col h-full">
                <ArchitectureFlow
                  projectSlug={project.slug}
                  variant="compact"
                  className="min-h-[16rem] sm:min-h-[18rem]"
                />

                {/* Case Study & Live Site Action Bar */}
                <div className="mt-4 flex items-center justify-between gap-4">
                  {project.demoUrl ? (
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-xs text-acid hover:text-ivory flex items-center gap-1.5 transition-colors uppercase tracking-wider font-semibold"
                    >
                      <span>Visit Live Site</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="font-mono text-[11px] text-ivory-dim uppercase tracking-wider">
                      Internal System
                    </span>
                  )}

                  <Link
                    href={`/work/${project.slug}`}
                    className="font-mono text-xs text-ivory hover:text-acid flex items-center gap-1.5 transition-colors uppercase tracking-wider font-semibold group/btn"
                  >
                    <span>Read Case Study</span>
                    <ArrowUpRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                  </Link>
                </div>
              </div>
            </div>
          </MotionWrapper>
        ))}
      </div>

      {/* Verification Notice */}
      <div className="p-6 border border-obsidian-border bg-obsidian flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-xs text-ivory-dim">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-acid shrink-0" />
          <span>
            PROVENANCE NOTICE: All portfolio projects represent authentic, verified commercial systems and engineering architecture.
          </span>
        </div>
        <Button href="/contact" variant="acid" size="sm" withArrow>
          COMMISSION ENGAGEMENT
        </Button>
      </div>
    </div>
  );
}
