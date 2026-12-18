"use client";

import React from "react";
import ArchitectureFlow from "./ArchitectureFlow";

interface StarComputerArchitectureFlowProps {
  variant?: "compact" | "full";
  className?: string;
}

export default function StarComputerArchitectureFlow({
  variant = "compact",
  className,
}: StarComputerArchitectureFlowProps) {
  return (
    <ArchitectureFlow
      projectSlug="star-computer-center"
      variant={variant}
      className={className}
    />
  );
}
