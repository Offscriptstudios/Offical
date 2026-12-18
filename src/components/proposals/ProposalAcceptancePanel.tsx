"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, PenTool, RotateCcw, Loader2, X } from "lucide-react";

interface ClientAcceptanceSummary {
  signerName: string;
  signerTitle?: string | null;
  acceptedAt: string;
}

interface ProposalAcceptancePanelProps {
  token: string;
  initialStatus: string;
  proposalNumber: string;
  defaultSignerName: string;
  initialAcceptance?: ClientAcceptanceSummary | null;
}

export default function ProposalAcceptancePanel({
  token,
  initialStatus,
  proposalNumber,
  defaultSignerName,
  initialAcceptance,
}: ProposalAcceptancePanelProps) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [acceptance, setAcceptance] = useState<ClientAcceptanceSummary | null>(
    initialAcceptance || null
  );
  const [isOpen, setIsOpen] = useState(false);

  const [signerName, setSignerName] = useState(defaultSignerName);
  const [signerTitle, setSignerTitle] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);

  const getPointerCoords = (
    e: React.PointerEvent<HTMLCanvasElement>,
    canvas: HTMLCanvasElement
  ) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;

    const { x, y } = getPointerCoords(e, canvas);
    ctx.strokeStyle = "#171717";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { x, y } = getPointerCoords(e, canvas);
    ctx.lineTo(x, y);
    ctx.stroke();
    if (!hasDrawn) setHasDrawn(true);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const canvas = canvasRef.current;
    if (canvas && canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const signatureDataUrl =
        hasDrawn && canvasRef.current
          ? canvasRef.current.toDataURL("image/png")
          : null;

      const res = await fetch(
        `/api/client/proposals/${encodeURIComponent(token)}/accept`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            signerName,
            signerTitle,
            signatureDataUrl,
            agreedToTerms,
          }),
        }
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrorMessage(
          data.error || "Unable to record proposal acceptance. Please try again."
        );
        return;
      }

      setStatus("accepted");
      setAcceptance(data.acceptance);
      setIsOpen(false);
      router.refresh();
    } catch {
      setErrorMessage("Network error while submitting signature. Please retry.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === "accepted") {
    const signedDate = acceptance?.acceptedAt
      ? new Date(acceptance.acceptedAt).toLocaleString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : null;

    return (
      <div className="bg-acid/10 border border-acid/40 rounded-sm p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-acid shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <div className="text-xs font-mono uppercase tracking-wider text-acid font-bold">
              Proposal Digitally Accepted
            </div>
            <p className="text-xs text-ivory/80 font-mono">
              {acceptance?.signerName
                ? `Signed by ${acceptance.signerName}${
                    acceptance.signerTitle ? ` (${acceptance.signerTitle})` : ""
                  }`
                : "Scope and commercial terms accepted"}
              {signedDate ? ` • ${signedDate}` : ""}
            </p>
          </div>
        </div>

        <span className="text-[11px] font-mono text-ivory/60 uppercase tracking-wider shrink-0">
          {proposalNumber} · Approved
        </span>
      </div>
    );
  }

  if (["rejected", "expired", "withdrawn"].includes(status)) {
    return null;
  }

  return (
    <div className="bg-[#161616] border border-ivory/15 rounded-sm overflow-hidden">
      {!isOpen ? (
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-mono uppercase tracking-wider text-acid font-semibold">
              Ready to Proceed?
            </div>
            <p className="text-xs text-ivory/70">
              Review the scope and milestone schedule below, then sign digitally to approve {proposalNumber}.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-acid text-obsidian text-xs font-mono font-bold uppercase tracking-wider rounded-sm hover:bg-acid/90 transition-colors cursor-pointer shrink-0"
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>Accept &amp; Sign Proposal</span>
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-ivory/10 pb-3">
            <div>
              <h2 className="font-display text-base font-bold text-ivory">
                Digital Proposal Acceptance
              </h2>
              <p className="text-[11px] font-mono text-ivory/50">
                Your approval will be timestamped and embedded into the official {proposalNumber} PDF.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1.5 text-ivory/50 hover:text-ivory transition-colors cursor-pointer"
              aria-label="Close acceptance panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {errorMessage && (
            <div className="p-3 bg-red-500/10 border border-red-500/40 text-red-200 text-xs font-mono rounded-sm">
              {errorMessage}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="signerName"
                className="block font-mono text-[11px] text-ivory/80 uppercase tracking-wider mb-1.5"
              >
                Full Name *
              </label>
              <input
                id="signerName"
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={signerName}
                onChange={(e) => setSignerName(e.target.value)}
                placeholder="Authorized Signatory Name"
                className="w-full px-3.5 py-2.5 bg-[#111111] border border-ivory/15 text-ivory text-sm rounded-sm focus:outline-none focus:border-acid"
              />
            </div>

            <div>
              <label
                htmlFor="signerTitle"
                className="block font-mono text-[11px] text-ivory/80 uppercase tracking-wider mb-1.5"
              >
                Title / Role (Optional)
              </label>
              <input
                id="signerTitle"
                type="text"
                maxLength={100}
                value={signerTitle}
                onChange={(e) => setSignerTitle(e.target.value)}
                placeholder="e.g., Founder, CTO, Director"
                className="w-full px-3.5 py-2.5 bg-[#111111] border border-ivory/15 text-ivory text-sm rounded-sm focus:outline-none focus:border-acid"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-mono text-[11px] text-ivory/80 uppercase tracking-wider">
                Draw Signature (Optional)
              </label>
              <button
                type="button"
                onClick={clearSignature}
                className="inline-flex items-center gap-1 text-[11px] font-mono text-ivory/50 hover:text-acid transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Clear</span>
              </button>
            </div>
            <div className="bg-[#F0EDE5] border border-ivory/20 rounded-sm overflow-hidden">
              <canvas
                ref={canvasRef}
                width={640}
                height={160}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="w-full h-32 touch-none cursor-crosshair block"
              />
            </div>
            <p className="mt-1 text-[10px] font-mono text-ivory/40">
              Sign above using your mouse or touchscreen, or leave blank for typed digital acceptance.
            </p>
          </div>

          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              required
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
              className="mt-0.5 accent-[#D6FF35] w-4 h-4 shrink-0"
            />
            <span className="text-xs text-ivory/75 leading-relaxed">
              I confirm that I am authorized to accept this proposal on behalf of the client and agree to the scope, milestone schedule, and terms outlined in{" "}
              <span className="font-mono text-ivory">{proposalNumber}</span>.
            </span>
          </label>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-ivory/10">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              disabled={isSubmitting}
              className="px-4 py-2 border border-ivory/15 text-ivory/70 hover:text-ivory text-xs font-mono uppercase tracking-wider rounded-sm transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-acid text-obsidian text-xs font-mono font-bold uppercase tracking-wider rounded-sm hover:bg-acid/90 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Signing...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Confirm &amp; Sign Proposal</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
