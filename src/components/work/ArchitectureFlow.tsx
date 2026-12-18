"use client";

import React, { useId, useState } from "react";
import { useReducedMotion } from "motion/react";
import {
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  Cpu,
  Database,
  FileText,
  Layers,
  Send,
  ShieldCheck,
  Terminal,
  Webhook,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ArchitectureIconKey,
  ArchitectureStage,
  ProjectArchitectureBlueprint,
} from "./architecture/architectureTypes";
import { getProjectArchitecture } from "./architecture/architectureData";

interface ArchitectureFlowProps {
  projectSlug: string;
  blueprint?: ProjectArchitectureBlueprint;
  variant?: "compact" | "full";
  className?: string;
}

function renderStageIcon(icon: ArchitectureIconKey) {
  switch (icon) {
    case "terminal":
      return <Terminal className="w-3.5 h-3.5 shrink-0" />;
    case "shield":
      return <ShieldCheck className="w-3.5 h-3.5 shrink-0" />;
    case "webhook":
      return <Webhook className="w-3.5 h-3.5 shrink-0" />;
    case "database":
      return <Database className="w-3.5 h-3.5 shrink-0" />;
    case "document":
      return <FileText className="w-3.5 h-3.5 shrink-0" />;
    case "layers":
      return <Layers className="w-3.5 h-3.5 shrink-0" />;
    case "cpu":
      return <Cpu className="w-3.5 h-3.5 shrink-0" />;
    case "check":
      return <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />;
    case "calendar":
      return <Calendar className="w-3.5 h-3.5 shrink-0" />;
    case "send":
      return <Send className="w-3.5 h-3.5 shrink-0" />;
    case "book":
      return <BookOpen className="w-3.5 h-3.5 shrink-0" />;
    case "chart":
      return <BarChart3 className="w-3.5 h-3.5 shrink-0" />;
  }
}

export default function ArchitectureFlow({
  projectSlug,
  blueprint: providedBlueprint,
  variant = "compact",
  className,
}: ArchitectureFlowProps) {
  const blueprint = providedBlueprint ?? getProjectArchitecture(projectSlug);
  const [activeId, setActiveId] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const uid = useId().replace(/:/g, "");

  if (!blueprint || blueprint.stages.length === 0) {
    return null;
  }

  const stages = blueprint.stages;
  const activeStage: ArchitectureStage =
    stages.find((s) => s.id === activeId) ?? stages[0];

  const isConnectorHighlighted = (fromIdx: number) => {
    if (!activeId) return false;
    const activeIdx = stages.findIndex((s) => s.id === activeId);
    return activeIdx === fromIdx || activeIdx === fromIdx + 1;
  };

  const renderNodeButton = (
    node: ArchitectureStage,
    isFinal: boolean,
    compactMode: boolean
  ) => {
    const isSelected = activeId === node.id;

    return (
      <button
        type="button"
        onMouseEnter={() => setActiveId(node.id)}
        onMouseLeave={() => setActiveId(null)}
        onFocus={() => setActiveId(node.id)}
        onBlur={() => setActiveId(null)}
        onClick={() =>
          setActiveId((prev) => (prev === node.id ? null : node.id))
        }
        aria-pressed={isSelected}
        aria-label={`${node.title} (${node.tech}): ${node.responsibility}`}
        className={cn(
          "text-left border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-acid min-w-0",
          compactMode ? "p-2" : "p-3.5 min-h-[112px] flex flex-col justify-between",
          isSelected
            ? "border-acid bg-acid/10 shadow-[0_0_20px_rgba(214,255,53,0.08)]"
            : isFinal
              ? "border-acid/45 bg-acid/5 hover:border-acid"
              : "border-obsidian-border bg-obsidian-surface/95 hover:border-ivory/40"
        )}
      >
        <div
          className={cn(
            "flex items-center justify-between gap-1 font-mono",
            compactMode ? "text-[9px]" : "text-[10px]"
          )}
        >
          <span
            className={cn(
              "font-bold",
              isSelected || isFinal ? "text-acid" : "text-ivory-dim"
            )}
          >
            {node.stage}
          </span>
          {compactMode ? (
            <span
              className={cn(
                "truncate transition-colors",
                isSelected || isFinal ? "text-acid" : "text-ivory-dim"
              )}
            >
              {node.tech}
            </span>
          ) : (
            <span
              className={cn(
                "transition-colors",
                isSelected ? "text-acid" : "text-ivory-muted"
              )}
            >
              {renderStageIcon(node.icon)}
            </span>
          )}
        </div>

        {compactMode ? (
          <div className="font-mono text-[10px] text-ivory font-semibold truncate mt-0.5 flex items-center gap-1">
            <span className="text-acid">{renderStageIcon(node.icon)}</span>
            <span className="truncate">{node.shortTitle}</span>
          </div>
        ) : (
          <>
            <div className="my-2">
              <div className="font-mono text-[11px] font-bold text-ivory leading-snug">
                {node.shortTitle}
              </div>
            </div>
            <div
              className={cn(
                "font-mono text-[10px] truncate transition-colors",
                isSelected ? "text-acid font-semibold" : "text-ivory-dim"
              )}
            >
              {node.tech}
            </div>
          </>
        )}
      </button>
    );
  };

  const renderHorizontalConnector = (
    idx: number,
    label: string | undefined,
    compactMode: boolean
  ) => {
    const connActive = isConnectorHighlighted(idx);
    const pathId = `${uid}-h-${idx}`;

    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center shrink-0",
          compactMode ? "px-0.5" : "px-1 min-w-[56px] lg:min-w-[74px]"
        )}
      >
        <span
          className={cn(
            "font-mono text-center leading-none whitespace-nowrap transition-colors",
            compactMode ? "text-[8px] mb-1" : "text-[9px] mb-1.5",
            connActive ? "text-acid" : "text-ivory-dim"
          )}
        >
          {label}
        </span>
        <svg
          viewBox={compactMode ? "0 0 36 12" : "0 0 76 16"}
          className={cn(
            "overflow-visible",
            compactMode ? "w-8 h-3" : "w-full h-4"
          )}
          aria-hidden="true"
        >
          <defs>
            <path
              id={pathId}
              d={compactMode ? "M 1 6 L 32 6" : "M 2 8 L 70 8"}
            />
          </defs>
          <line
            x1={compactMode ? "1" : "2"}
            y1={compactMode ? "6" : "8"}
            x2={compactMode ? "30" : "68"}
            y2={compactMode ? "6" : "8"}
            stroke={connActive ? "#D6FF35" : "#404045"}
            strokeWidth={connActive ? "1.6" : "1.2"}
            strokeDasharray={compactMode ? "2.5 2.5" : "3 3"}
            className="transition-colors duration-300"
          />
          <polygon
            points={compactMode ? "29,3 35,6 29,9" : "66,4.5 74,8 66,11.5"}
            fill={connActive ? "#D6FF35" : "#71717a"}
            className="transition-colors duration-300"
          />
          {!shouldReduceMotion && (
            <circle r={compactMode ? "2" : "2.5"} fill="#D6FF35">
              <animateMotion
                dur={compactMode ? "2.4s" : "2.8s"}
                begin={`${idx * 0.75}s`}
                repeatCount="indefinite"
              >
                <mpath href={`#${pathId}`} />
              </animateMotion>
            </circle>
          )}
        </svg>
      </div>
    );
  };

  const renderVerticalConnector = (
    idx: number,
    label: string | undefined,
    compactMode: boolean
  ) => {
    const connActive = isConnectorHighlighted(idx);
    const pathId = `${uid}-v-${idx}`;

    return (
      <div
        className={cn(
          "flex items-center justify-center gap-2",
          compactMode ? "py-1" : "py-1.5"
        )}
      >
        <svg
          viewBox={compactMode ? "0 0 16 18" : "0 0 16 28"}
          className={cn(
            "overflow-visible",
            compactMode ? "w-4 h-4" : "w-4 h-7"
          )}
          aria-hidden="true"
        >
          <defs>
            <path
              id={pathId}
              d={compactMode ? "M 8 1 L 8 15" : "M 8 2 L 8 24"}
            />
          </defs>
          <line
            x1="8"
            y1={compactMode ? "1" : "2"}
            x2="8"
            y2={compactMode ? "13" : "22"}
            stroke={connActive ? "#D6FF35" : "#404045"}
            strokeWidth="1.2"
            strokeDasharray={compactMode ? "2.5 2.5" : "3 3"}
            className="transition-colors duration-300"
          />
          <polygon
            points={compactMode ? "5,12 8,17 11,12" : "5,20 8,26 11,20"}
            fill={connActive ? "#D6FF35" : "#71717a"}
            className="transition-colors duration-300"
          />
          {!shouldReduceMotion && (
            <circle r="2" fill="#D6FF35">
              <animateMotion
                dur={compactMode ? "2.4s" : "2.6s"}
                begin={`${idx * 0.75}s`}
                repeatCount="indefinite"
              >
                <mpath href={`#${pathId}`} />
              </animateMotion>
            </circle>
          )}
        </svg>
        {label && (
          <span
            className={cn(
              "font-mono transition-colors",
              compactMode ? "text-[9px]" : "text-[10px]",
              connActive ? "text-acid" : "text-ivory-dim"
            )}
          >
            {label}
          </span>
        )}
      </div>
    );
  };

  // =========================================================================
  // FULL VARIANT (Case Study Page /work/[slug])
  // =========================================================================
  if (variant === "full") {
    return (
      <div
        className={cn(
          "border border-obsidian-border bg-obsidian relative overflow-hidden p-6 sm:p-8",
          className
        )}
      >
        <div className="absolute inset-0 bg-grid-pattern opacity-20 pointer-events-none" />

        {/* Blueprint Header */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-4 mb-6 border-b border-obsidian-border font-mono text-[11px]">
          <div className="flex items-center gap-2">
            <span className="text-ivory font-semibold uppercase tracking-wider">
              {blueprint.projectTitle}
            </span>
            <span className="text-ivory-dim">/</span>
            <span className="text-acid uppercase tracking-wider">
              {blueprint.flowTitle}
            </span>
          </div>
          <span className="text-ivory-dim text-[10px] uppercase tracking-wider">
            HOVER OR SELECT NODE TO INSPECT
          </span>
        </div>

        {/* Desktop Horizontal Connected Flow (md+) */}
        <div className="relative z-10 hidden md:flex items-center justify-between gap-1">
          {stages.map((node, idx) => {
            const isLast = idx === stages.length - 1;
            return (
              <React.Fragment key={node.id}>
                <div className="flex-1 min-w-0">
                  {renderNodeButton(node, isLast, false)}
                </div>
                {!isLast &&
                  renderHorizontalConnector(idx, node.outgoingLabel, false)}
              </React.Fragment>
            );
          })}
        </div>

        {/* Mobile Vertical Connected Flow (< md) */}
        <div className="relative z-10 md:hidden flex flex-col items-stretch">
          {stages.map((node, idx) => {
            const isSelected = activeId === node.id;
            const isLast = idx === stages.length - 1;

            return (
              <React.Fragment key={node.id}>
                <button
                  type="button"
                  onClick={() =>
                    setActiveId((prev) => (prev === node.id ? null : node.id))
                  }
                  aria-pressed={isSelected}
                  className={cn(
                    "w-full text-left p-3.5 border transition-colors flex items-center justify-between gap-3 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-acid",
                    isSelected
                      ? "border-acid bg-acid/10"
                      : isLast
                        ? "border-acid/45 bg-acid/5"
                        : "border-obsidian-border bg-obsidian-surface/95"
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-[10px] text-acid font-bold">
                      {node.stage}
                    </span>
                    <span className="text-acid">
                      {renderStageIcon(node.icon)}
                    </span>
                    <span className="font-mono text-xs text-ivory font-semibold truncate">
                      {node.title}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-acid shrink-0">
                    {node.tech}
                  </span>
                </button>

                {!isLast &&
                  renderVerticalConnector(idx, node.outgoingLabel, false)}
              </React.Fragment>
            );
          })}
        </div>

        {/* Fixed-Height Responsibility Readout Bar (Zero Layout Shift) */}
        <div className="relative z-10 mt-6 pt-4 border-t border-obsidian-border flex flex-col sm:flex-row sm:items-center justify-between gap-2 min-h-[44px] font-mono text-xs">
          <div className="flex flex-wrap items-center gap-2 text-ivory">
            <span className="text-acid font-bold uppercase">
              [{activeStage.stage} · {activeStage.title}]
            </span>
            <span className="text-ivory-muted font-sans text-xs">
              {activeStage.responsibility}
            </span>
          </div>
          <span className="text-[10px] text-acid uppercase tracking-wider shrink-0">
            {activeStage.tech}
          </span>
        </div>
      </div>
    );
  }

  // =========================================================================
  // COMPACT VARIANT (Portfolio Card Schematic Window)
  // Supports 4-stage (2x2) and 5-stage (2x2 + final stage bar) cleanly
  // =========================================================================
  const hasFifthStage = stages.length >= 5;

  return (
    <div
      className={cn(
        "w-full border border-obsidian-border bg-obsidian relative overflow-hidden flex flex-col justify-between p-3.5 sm:p-4",
        className
      )}
    >
      <div className="absolute inset-0 bg-grid-pattern opacity-25 pointer-events-none" />

      {/* Header */}
      <div className="flex justify-between items-center font-mono text-[10px] text-ivory-dim border-b border-obsidian-border pb-2 z-10">
        <span className="text-ivory font-medium uppercase truncate pr-2">
          {blueprint.projectTitle}
        </span>
        <span className="text-acid uppercase shrink-0">LIVE FLOW SPEC</span>
      </div>

      {/* Interactive Connected Blueprint */}
      <div className="relative z-10 flex-1 flex flex-col justify-center py-2">
        {/* Row 1: Stage 01 -> Stage 02 */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1">
          {renderNodeButton(stages[0], false, true)}
          {renderHorizontalConnector(0, stages[0].outgoingLabel, true)}
          {renderNodeButton(stages[1], false, true)}
        </div>

        {/* Connector: Stage 02 -> Stage 03 */}
        {stages.length > 2 &&
          renderVerticalConnector(1, stages[1].outgoingLabel, true)}

        {/* Row 2: Stage 03 -> Stage 04 */}
        {stages.length >= 4 && (
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1">
            {renderNodeButton(stages[2], false, true)}
            {renderHorizontalConnector(2, stages[2].outgoingLabel, true)}
            {renderNodeButton(stages[3], !hasFifthStage, true)}
          </div>
        )}

        {/* Optional 5th Stage (e.g., Auto Care On Wheels Admin Dispatch Portal) */}
        {hasFifthStage && (
          <>
            {renderVerticalConnector(3, stages[3].outgoingLabel, true)}
            <div className="w-full">
              {renderNodeButton(stages[4], true, true)}
            </div>
          </>
        )}

        {/* Fixed-Height Micro Readout */}
        <div className="mt-2.5 px-2 py-1.5 bg-obsidian-surface/80 border border-obsidian-border/80 font-mono text-[9.5px] text-ivory-muted truncate">
          <span className="text-acid font-semibold mr-1.5">
            {activeStage.stage}:
          </span>
          <span>{activeStage.responsibility}</span>
        </div>
      </div>

      {/* Footer Info */}
      <div className="flex justify-between items-center font-mono text-[9px] text-ivory-dim border-t border-obsidian-border pt-2 z-10">
        <span>HOVER NODE TO INSPECT</span>
        <span className="text-ivory">{blueprint.verificationLabel}</span>
      </div>
    </div>
  );
}
