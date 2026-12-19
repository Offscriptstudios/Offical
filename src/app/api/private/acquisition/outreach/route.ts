import { NextResponse } from "next/server";
import { getPrivateSession } from "@/lib/auth/session";
import { getSupabaseServerClient, isSupabaseConfigured } from "@/lib/db/supabase";
import {
  outreachActionSchema,
  outreachGenerateSchema,
} from "@/lib/validations/acquisition";
import {
  generatePersonalizedOutreach,
  OutreachTemplateType,
} from "@/lib/acquisition/templates";
import { computeNextFollowUpDate } from "@/lib/acquisition/scoring";
import { validateOrigin } from "@/lib/security";

export async function GET(request: Request) {
  try {
    const session = await getPrivateSession();
    if (!session.authenticated) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }
    if (!isSupabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured on server" }, { status: 503 });
    }

    const { searchParams } = new URL(request.url);
    const prospectId = searchParams.get("prospect_id")?.trim() || "";
    const status = searchParams.get("status")?.trim() || "";

    const supabase = getSupabaseServerClient();
    let query = supabase
      .from("acquisition_outreach")
      .select("*, acquisition_prospects(id, business_name, email, country, opted_out)")
      .order("created_at", { ascending: false });

    if (prospectId) {
      query = query.eq("prospect_id", prospectId);
    }
    if (status && status !== "all") {
      query = query.eq("status", status as "draft" | "approved" | "sent" | "cancelled");
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ outreach: data || [] });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const originCheck = validateOrigin(request);
    if (!originCheck.valid) {
      return NextResponse.json(
        { error: originCheck.reason || "Cross-origin request rejected." },
        { status: 403 }
      );
    }

    const session = await getPrivateSession();
    if (!session.authenticated) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }
    if (!isSupabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured on server" }, { status: 503 });
    }

    const body = await request.json().catch(() => ({}));
    const parsed = outreachGenerateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const supabase = getSupabaseServerClient();

    const { data: prospect, error: pErr } = await supabase
      .from("acquisition_prospects")
      .select("*")
      .eq("id", input.prospect_id)
      .single();

    if (pErr || !prospect) {
      return NextResponse.json({ error: "Prospect not found" }, { status: 404 });
    }

    if (prospect.opted_out || prospect.stage === "opted_out") {
      return NextResponse.json(
        { error: "Prospect has opted out. Outreach is blocked." },
        { status: 400 }
      );
    }

    const generated = generatePersonalizedOutreach({
      prospect,
      channel: input.channel,
      templateType: input.template_type as OutreachTemplateType,
      cadenceDay: input.cadence_day,
    });

    const subject = input.custom_subject ?? generated.subject;
    const messageBody = input.custom_body ?? generated.body;

    // Always starts as 'draft' requiring human review & approval
    const { data: created, error: insertErr } = await supabase
      .from("acquisition_outreach")
      .insert({
        prospect_id: prospect.id,
        channel: input.channel,
        template_type: input.template_type,
        cadence_day: input.cadence_day,
        subject,
        body: messageBody,
        status: "draft",
      })
      .select()
      .single();

    if (insertErr || !created) {
      return NextResponse.json(
        { error: insertErr?.message || "Failed to create outreach draft" },
        { status: 500 }
      );
    }

    await supabase.from("acquisition_activities").insert({
      prospect_id: prospect.id,
      event_type: "outreach_drafted",
      description: `Drafted Day ${input.cadence_day} ${input.channel} outreach for ${prospect.business_name}`,
    });

    return NextResponse.json({ outreach: created }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const originCheck = validateOrigin(request);
    if (!originCheck.valid) {
      return NextResponse.json(
        { error: originCheck.reason || "Cross-origin request rejected." },
        { status: 403 }
      );
    }

    const session = await getPrivateSession();
    if (!session.authenticated) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }
    if (!isSupabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured on server" }, { status: 503 });
    }

    const body = await request.json().catch(() => ({}));
    const parsed = outreachActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { id, action, subject, body: editedBody } = parsed.data;
    const supabase = getSupabaseServerClient();

    const { data: outreach, error: fetchErr } = await supabase
      .from("acquisition_outreach")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchErr || !outreach) {
      return NextResponse.json({ error: "Outreach record not found" }, { status: 404 });
    }

    const { data: prospect } = await supabase
      .from("acquisition_prospects")
      .select("*")
      .eq("id", outreach.prospect_id)
      .single();

    if (!prospect) {
      return NextResponse.json({ error: "Associated prospect not found" }, { status: 404 });
    }

    if (
      (action === "approve" || action === "mark_sent" || action === "send_email") &&
      (prospect.opted_out || prospect.stage === "opted_out")
    ) {
      return NextResponse.json(
        { error: "Prospect has opted out. Cannot approve or send outreach." },
        { status: 400 }
      );
    }

    const nowIso = new Date().toISOString();

    if (action === "edit") {
      const { data: updated, error } = await supabase
        .from("acquisition_outreach")
        .update({
          subject: subject !== undefined ? subject : outreach.subject,
          body: editedBody !== undefined ? editedBody : outreach.body,
          status: "draft",
        })
        .eq("id", id)
        .select()
        .single();

      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ outreach: updated });
    }

    if (action === "approve") {
      const { data: updated, error } = await supabase
        .from("acquisition_outreach")
        .update({
          status: "approved",
          approved_by: session.adminId || "Admin",
          approved_at: nowIso,
        })
        .eq("id", id)
        .select()
        .single();

      if (error) return NextResponse.json({ error: error.message }, { status: 500 });

      await supabase.from("acquisition_activities").insert({
        prospect_id: prospect.id,
        event_type: "outreach_approved",
        description: `Approved Day ${outreach.cadence_day} ${outreach.channel} message for ${prospect.business_name}`,
      });

      return NextResponse.json({ outreach: updated });
    }

    if (action === "cancel") {
      const { data: updated, error } = await supabase
        .from("acquisition_outreach")
        .update({ status: "cancelled" })
        .eq("id", id)
        .select()
        .single();

      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ outreach: updated });
    }

    if (action === "mark_replied") {
      const { data: updated, error } = await supabase
        .from("acquisition_outreach")
        .update({ replied_at: nowIso })
        .eq("id", id)
        .select()
        .single();

      if (error) return NextResponse.json({ error: error.message }, { status: 500 });

      await supabase
        .from("acquisition_prospects")
        .update({
          stage: "replied",
          next_follow_up_at: null,
        })
        .eq("id", prospect.id);

      await supabase.from("acquisition_activities").insert({
        prospect_id: prospect.id,
        event_type: "prospect_replied",
        description: `${prospect.business_name} replied to ${outreach.channel} outreach`,
      });

      return NextResponse.json({ outreach: updated });
    }

    // For mark_sent or send_email, require prior human approval
    if (outreach.status !== "approved" && outreach.status !== "sent") {
      return NextResponse.json(
        { error: "Human approval is required before sending or marking sent." },
        { status: 400 }
      );
    }

    if (action === "send_email") {
      if (outreach.channel !== "email") {
        return NextResponse.json(
          { error: "Direct dispatch only supports email channel." },
          { status: 400 }
        );
      }
      if (!prospect.email) {
        return NextResponse.json(
          { error: "Prospect has no email address recorded." },
          { status: 400 }
        );
      }

      const apiKey = process.env.RESEND_API_KEY?.trim();
      const fromEmail = process.env.RESEND_FROM_EMAIL?.trim();
      if (!apiKey || !fromEmail) {
        return NextResponse.json(
          {
            error:
              "Resend email dispatch is not configured (RESEND_API_KEY / RESEND_FROM_EMAIL missing). Copy the approved message and send from your email client, then click 'Mark Sent'.",
          },
          { status: 503 }
        );
      }

      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [prospect.email],
          subject: outreach.subject || `Quick note for ${prospect.business_name}`,
          text: outreach.body,
          reply_to: process.env.CONTACT_EMAIL?.trim() || "offscript@param20h.me",
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        return NextResponse.json(
          { error: `Resend API error (${res.status}): ${errText}` },
          { status: 502 }
        );
      }
    }

    // Mark sent & advance cadence
    const { data: updatedOutreach, error: sentErr } = await supabase
      .from("acquisition_outreach")
      .update({ status: "sent", sent_at: nowIso })
      .eq("id", id)
      .select()
      .single();

    if (sentErr) return NextResponse.json({ error: sentErr.message }, { status: 500 });

    const nextFollowUp = computeNextFollowUpDate(outreach.cadence_day);
    const nextStage =
      prospect.stage === "new" || prospect.stage === "audited"
        ? "contacted"
        : prospect.stage;

    await supabase
      .from("acquisition_prospects")
      .update({
        stage: nextStage,
        cadence_step: outreach.cadence_day,
        last_contacted_at: nowIso,
        next_follow_up_at: nextFollowUp,
      })
      .eq("id", prospect.id);

    await supabase.from("acquisition_activities").insert({
      prospect_id: prospect.id,
      event_type: "outreach_sent",
      description: `Sent Day ${outreach.cadence_day} ${outreach.channel} outreach to ${prospect.business_name}`,
    });

    return NextResponse.json({ outreach: updatedOutreach });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
