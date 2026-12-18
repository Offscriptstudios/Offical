import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAndRetrieveProposalByToken } from "@/lib/proposals/tokens";
import { getSupabaseServerClient, isSupabaseConfigured } from "@/lib/db/supabase";
import { getClientIpHash } from "@/lib/rate-limit";
import { validateOrigin } from "@/lib/security";

export const dynamic = "force-dynamic";

const acceptSchema = z.object({
  signerName: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters).")
    .max(100, "Signer name must not exceed 100 characters."),
  signerTitle: z
    .string()
    .trim()
    .max(100, "Title/Role must not exceed 100 characters.")
    .optional()
    .default(""),
  signatureDataUrl: z
    .string()
    .max(180_000, "Signature image is too large.")
    .regex(
      /^data:image\/png;base64,[A-Za-z0-9+/=]+$/,
      "Signature must be a valid PNG drawing."
    )
    .optional()
    .nullable(),
  agreedToTerms: z.literal(true, {
    message: "You must confirm acceptance of the proposal scope and terms.",
  }),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const originCheck = validateOrigin(request);
    if (!originCheck.valid) {
      return NextResponse.json(
        { error: originCheck.reason || "Invalid request origin." },
        { status: 403 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Database service unavailable." },
        { status: 503 }
      );
    }

    const { token } = await params;

    // 1. Authoritative token verification
    const access = await verifyAndRetrieveProposalByToken(token);
    if (!access.valid) {
      if (access.reason === "expired") {
        return NextResponse.json(
          {
            error:
              "This proposal link has expired. Please contact hello@offscriptstudios.tech to request a revised link.",
          },
          { status: 410 }
        );
      }
      if (access.reason === "revoked") {
        return NextResponse.json(
          { error: "This proposal access link has been revoked." },
          { status: 403 }
        );
      }
      return NextResponse.json(
        { error: "Invalid or nonexistent proposal access link." },
        { status: 404 }
      );
    }

    const { proposal, client } = access;

    // 2. Check lifecycle status
    if (proposal.status === "accepted") {
      return NextResponse.json(
        { error: "This proposal has already been accepted and signed." },
        { status: 409 }
      );
    }

    if (["rejected", "expired", "withdrawn"].includes(proposal.status)) {
      return NextResponse.json(
        {
          error: `This proposal is marked as '${proposal.status}' and can no longer be accepted.`,
        },
        { status: 400 }
      );
    }

    // 3. Parse and validate acceptance payload
    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return NextResponse.json(
        { error: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const parsed = acceptSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || "Validation failed.";
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    const { signerName, signerTitle, signatureDataUrl } = parsed.data;
    const nowIso = new Date().toISOString();
    const { ipHash } = getClientIpHash(request);
    const userAgent = (request.headers.get("user-agent") || "unknown").slice(0, 250);

    const existingMetadata =
      proposal.metadata && typeof proposal.metadata === "object"
        ? proposal.metadata
        : {};

    const clientAcceptance = {
      signerName,
      signerTitle: signerTitle || null,
      signatureDataUrl: signatureDataUrl || null,
      acceptedAt: nowIso,
      ipHash,
      userAgent,
    };

    const supabase = getSupabaseServerClient();

    // 4. Persist digital acceptance atomically
    const { error: updateErr } = await supabase
      .from("proposals")
      .update({
        status: "accepted",
        accepted_at: nowIso,
        metadata: {
          ...existingMetadata,
          client_acceptance: clientAcceptance,
        },
      })
      .eq("id", proposal.id);

    if (updateErr) {
      console.error("[PROPOSAL_ACCEPT_UPDATE_ERROR]", updateErr);
      return NextResponse.json(
        { error: "Failed to record proposal acceptance." },
        { status: 500 }
      );
    }

    // 5. Append audit activity log
    try {
      await supabase.from("proposal_activity").insert({
        proposal_id: proposal.id,
        event_type: "client_accepted",
        actor: signerName,
        description: `Proposal digitally accepted and signed by ${signerName}${
          signerTitle ? ` (${signerTitle})` : ""
        }`,
        metadata: {
          accepted_at: nowIso,
          ip_hash: ipHash,
          has_drawn_signature: Boolean(signatureDataUrl),
        },
      });
    } catch {
      // Non-fatal audit log failure
    }

    // 6. Optional studio notification via Resend (best-effort)
    try {
      const apiKey = process.env.RESEND_API_KEY?.trim();
      const fromEmail =
        process.env.RESEND_FROM_EMAIL?.trim() ||
        "OFFSCRIPT Studio <inquiries@offscriptstudios.tech>";
      const toEmail = process.env.CONTACT_NOTIFICATION_EMAIL?.trim();

      if (apiKey && toEmail) {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [toEmail],
            subject: `[Proposal Accepted] ${proposal.proposal_number} signed by ${signerName}`,
            text: `Proposal ${proposal.proposal_number} (${proposal.title}) for ${
              client.company_name || client.name
            } has been digitally accepted and signed by ${signerName}${
              signerTitle ? ` (${signerTitle})` : ""
            } at ${nowIso}.`,
          }),
        });
      }
    } catch {
      // Non-fatal notification failure
    }

    return NextResponse.json(
      {
        success: true,
        acceptance: {
          signerName,
          signerTitle: signerTitle || null,
          acceptedAt: nowIso,
        },
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("[PROPOSAL_ACCEPT_ERROR]", err);
    return NextResponse.json(
      { error: "An unexpected error occurred while signing the proposal." },
      { status: 500 }
    );
  }
}
