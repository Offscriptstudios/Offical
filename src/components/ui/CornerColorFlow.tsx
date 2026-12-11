"use client";

import React, { useEffect, useRef } from "react";
import { MotionValue, useReducedMotion } from "motion/react";

interface CornerColorFlowProps {
  /**
   * Optional external MotionValue tracking scroll progress (0 at top, 1 at bottom of section)
   */
  scrollYProgress?: MotionValue<number>;
  className?: string;
}

interface Streamline {
  offsetY: number;
  phase: number;
  speed: number;
  width: number;
  alpha: number;
  color: string;
}

interface FlowParticle {
  progress: number;
  speed: number;
  size: number;
  streamIndex: number;
  alpha: number;
}

function cubicBezier(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const mt = 1 - t;
  return mt * mt * mt * p0 + 3 * mt * mt * t * p1 + 3 * mt * t * t * p2 + t * t * t * p3;
}

function lerp(start: number, end: number, factor: number): number {
  return start + (end - start) * factor;
}

/**
 * 2D Fluid Kinetic Color Flow.
 * Originates in the top-right corner and dynamically sweeps across toward
 * the left corner as the user scrolls, rendered via hardware-accelerated 2D canvas.
 */
export default function CornerColorFlow({
  scrollYProgress,
  className = "",
}: CornerColorFlowProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  // Internal scroll tracker if no MotionValue is supplied
  const internalProgressRef = useRef<number>(0);
  const lastScrollYRef = useRef<number>(0);
  const scrollVelocityRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = container.clientWidth);
    let height = (canvas.height = container.clientHeight);
    let dpr = window.devicePixelRatio || 1;

    const handleResize = () => {
      if (!container || !canvas) return;
      width = container.clientWidth;
      height = container.clientHeight;
      dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
    };

    handleResize();
    window.addEventListener("resize", handleResize, { passive: true });

    // Streamline definitions: purely delicate, light, luminous vector lines (no dark outer ray)
    const streamlines: Streamline[] = [
      { offsetY: -28, phase: 0.0, speed: 1.05, width: 1.1, alpha: 0.55, color: "rgba(225, 255, 100, 0.65)" },
      { offsetY: -20, phase: 0.4, speed: 0.95, width: 1.2, alpha: 0.7, color: "rgba(214, 255, 53, 0.8)" },
      { offsetY: -12, phase: 0.8, speed: 1.2, width: 1.4, alpha: 0.85, color: "rgba(235, 255, 120, 0.9)" },
      { offsetY: -4, phase: 1.2, speed: 1.0, width: 1.6, alpha: 0.95, color: "rgba(255, 255, 255, 0.95)" }, // Luminous White Core
      { offsetY: 4, phase: 1.7, speed: 1.15, width: 1.6, alpha: 0.95, color: "rgba(245, 243, 238, 0.92)" }, // Warm Ivory Core
      { offsetY: 12, phase: 2.2, speed: 0.9, width: 1.4, alpha: 0.85, color: "rgba(235, 255, 120, 0.9)" },
      { offsetY: 20, phase: 2.7, speed: 1.25, width: 1.2, alpha: 0.7, color: "rgba(214, 255, 53, 0.8)" },
      { offsetY: 28, phase: 3.1, speed: 1.0, width: 1.1, alpha: 0.55, color: "rgba(225, 255, 100, 0.65)" },
    ];

    // Kinetic energy light pulses flowing along the ribbons
    const particles: FlowParticle[] = Array.from({ length: 18 }).map((_, i) => ({
      progress: (i / 18) + Math.random() * 0.04,
      speed: 0.0016 + Math.random() * 0.0012,
      size: 1.6 + Math.random() * 1.4,
      streamIndex: i % streamlines.length,
      alpha: 0.7 + Math.random() * 0.3,
    }));

    let time = 0;
    let smoothedProgress = 0;

    // Direct scroll velocity observer for interactive tactile response
    const handleScroll = () => {
      if (!scrollYProgress) {
        const rect = container.getBoundingClientRect();
        const windowHeight = window.innerHeight;
        const totalDist = windowHeight + rect.height;
        const currentPos = windowHeight - rect.top;
        const rawProgress = Math.max(0, Math.min(1, currentPos / totalDist));
        internalProgressRef.current = rawProgress;
      }

      const currentScrollY = window.scrollY;
      const delta = Math.abs(currentScrollY - lastScrollYRef.current);
      scrollVelocityRef.current = Math.min(delta * 0.05, 3.0);
      lastScrollYRef.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    // Render loop
    const render = () => {
      // Decay scroll velocity smoothly
      scrollVelocityRef.current *= 0.92;

      // Extract scroll progress (from MotionValue or window scroll)
      let targetProgress = 0;
      if (scrollYProgress) {
        targetProgress = scrollYProgress.get();
      } else {
        targetProgress = internalProgressRef.current;
      }

      // Smooth lag interpolation for organic liquid feel
      smoothedProgress += (targetProgress - smoothedProgress) * 0.08;
      const p = Math.max(0, Math.min(1, smoothedProgress));

      time += 0.014 * (1 + scrollVelocityRef.current * 0.8);

      ctx.clearRect(0, 0, width, height);

      // =========================================================================
      // DYNAMIC TRAJECTORY GEOMETRY (CONTINUOUS END-TO-END RAY)
      // Both ends remain off-screen at all times, creating an unbroken diagonal beam.
      // Originates in top-right corner; sweeps dynamically to left corner on scroll.
      // =========================================================================

      // Origin Anchor (Comfortably off-screen past the Top-Right Corner)
      const p0x = width + 140;
      const p0y = lerp(-80, -30, p);

      // Destination Anchor (Comfortably off-screen past the Bottom/Left Edge)
      // At p = 0: exits off the bottom-left boundary (height + 120)
      // At p = 1: sweeps across and exits off the left corner boundary (-140)
      const p3x = lerp(width * 0.18, -140, p);
      const p3y = lerp(height + 140, height * 0.72, p);

      // Control Point 1 (Near origin, curving the stream through the upper sector)
      const cp1x = lerp(width * 0.85, width * 0.45, p) + Math.sin(time * 0.8) * 30;
      const cp1y = lerp(height * 0.18, height * 0.28, p) + Math.cos(time * 0.6) * 20;

      // Control Point 2 (Near destination, shaping the sweep across to the left corner)
      const cp2x = lerp(width * 0.52, width * 0.12, p) + Math.cos(time * 0.7) * 30;
      const cp2y = lerp(height * 0.78, height * 0.62, p) + Math.sin(time * 0.9) * 20;

      // Helper function to sample point on master curve at parametric u
      const getPointOnMaster = (u: number, offsetDistance = 0) => {
        const x = cubicBezier(p0x, cp1x, cp2x, p3x, u);
        const y = cubicBezier(p0y, cp1y, cp2y, p3y, u);

        if (offsetDistance === 0) return { x, y };

        // Compute tangent vector for normal extrusion
        const delta = 0.005;
        const uPrev = Math.max(0, u - delta);
        const uNext = Math.min(1, u + delta);
        const dx = cubicBezier(p0x, cp1x, cp2x, p3x, uNext) - cubicBezier(p0x, cp1x, cp2x, p3x, uPrev);
        const dy = cubicBezier(p0y, cp1y, cp2y, p3y, uNext) - cubicBezier(p0y, cp1y, cp2y, p3y, uPrev);
        const len = Math.hypot(dx, dy) || 1;

        // Normal perpendicular vector (-dy, dx)
        const nx = -dy / len;
        const ny = dx / len;

        return {
          x: x + nx * offsetDistance,
          y: y + ny * offsetDistance,
        };
      };

      // =========================================================================
      // 1. KINETIC HARMONIC STREAMLINES (Delicate, Light, Architectural Vector Lines)
      // Pure flowing vector lines only — no heavy or dark outer background ray.
      // =========================================================================
      streamlines.forEach((stream) => {
        ctx.save();
        ctx.globalCompositeOperation = "screen";

        const streamGradient = ctx.createLinearGradient(p0x, p0y, p3x, p3y);
        streamGradient.addColorStop(0.0, stream.color);
        streamGradient.addColorStop(0.3, "rgba(255, 255, 255, 0.92)"); // Bright Light White/Ivory accent
        streamGradient.addColorStop(0.65, "rgba(235, 255, 120, 0.85)"); // Radiant Light Lime
        streamGradient.addColorStop(1.0, stream.color);

        ctx.strokeStyle = streamGradient;
        ctx.lineWidth = stream.width;
        ctx.shadowColor = "rgba(214, 255, 53, 0.45)";
        ctx.shadowBlur = 5;

        ctx.beginPath();
        const steps = 64;
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          // Harmonic wave oscillation along the streamline
          const wave = Math.sin(u * 10 + time * stream.speed + stream.phase) * (8 + p * 6);
          const totalOffset = stream.offsetY + wave;
          const pt = getPointOnMaster(u, totalOffset);

          if (i === 0) {
            ctx.moveTo(pt.x, pt.y);
          } else {
            ctx.lineTo(pt.x, pt.y);
          }
        }
        ctx.stroke();
        ctx.restore();
      });

      // =========================================================================
      // 2. FLOWING LIGHT PULSES (Light kinetic nodes traveling along the lines)
      // =========================================================================
      ctx.save();
      ctx.globalCompositeOperation = "screen";

      particles.forEach((part) => {
        // Advance progress along the stream curve
        part.progress += part.speed * (1 + scrollVelocityRef.current * 1.5);
        if (part.progress > 1) {
          part.progress = 0;
        }

        const stream = streamlines[part.streamIndex];
        const u = part.progress;
        const wave = Math.sin(u * 10 + time * stream.speed + stream.phase) * (8 + p * 6);
        const pt = getPointOnMaster(u, stream.offsetY + wave);

        // Pulse glow bead (Bright, light, sparkling)
        const pulseAlpha = Math.sin(u * Math.PI) * part.alpha;
        if (pulseAlpha <= 0.01) return;

        const radGrad = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, part.size * 3.0);
        radGrad.addColorStop(0.0, `rgba(255, 255, 255, ${pulseAlpha * 0.98})`);
        radGrad.addColorStop(0.35, `rgba(235, 255, 120, ${pulseAlpha * 0.8})`);
        radGrad.addColorStop(1.0, "rgba(214, 255, 53, 0)");

        ctx.fillStyle = radGrad;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, part.size * 3.0, 0, Math.PI * 2);
        ctx.fill();

        // Delicate trail tail behind pulse
        const tailU = Math.max(0, u - 0.03);
        const tailPt = getPointOnMaster(tailU, stream.offsetY + wave);
        ctx.beginPath();
        ctx.moveTo(tailPt.x, tailPt.y);
        ctx.lineTo(pt.x, pt.y);
        ctx.strokeStyle = `rgba(240, 255, 160, ${pulseAlpha * 0.6})`;
        ctx.lineWidth = part.size * 0.75;
        ctx.stroke();
      });

      ctx.restore();

      if (!shouldReduceMotion) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    // Initial render
    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll);
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [scrollYProgress, shouldReduceMotion]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`absolute inset-0 pointer-events-none overflow-hidden select-none z-0 ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block opacity-90 transition-opacity duration-300"
      />
    </div>
  );
}
