import { NextResponse } from "next/server";
import { getPrivateSession } from "@/lib/auth/session";
import {
  getSupabaseServerClient,
  isSupabaseConfigured,
  AcquisitionProspectUpdate,
} from "@/lib/db/supabase";
import { prospectUpdateSchema } from "@/lib/validations/acquisition";
import { calculatePriorityScore, normalizeDomain } from "@/lib/acquisition/scoring";
import { validateOrigin } from "@/lib/security";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getPrivateSession();
    if (!session.authenticated) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }
    if (!isSupabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured on server" }, { status: 503 });
    }

    const { id } = await params;
    const supabase = getSupabaseServerClient();

    const [prospectRes, outreachRes, activitiesRes] = await Promise.all([
      supabase.from("acquisition_prospects").select("*").eq("id", id).single(),
      supabase
        .from("acquisition_outreach")
        .select("*")
        .eq("prospect_id", id)
        .order("created_at", { ascending: false }),
      supabase
        .from("acquisition_activities")
        .select("*")
        .eq("prospect_id", id)
        .order("created_at", { ascending: false }),
    ]);

    if (prospectRes.error || !prospectRes.data) {
      return NextResponse.json({ error: "Prospect not found" }, { status: 404 });
    }

    return NextResponse.json({
      prospect: prospectRes.data,
      outreach: outreachRes.data || [],
      activities: activitiesRes.data || [],
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const parsed = prospectUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const supabase = getSupabaseServerClient();
    const { data: existing, error: fetchErr } = await supabase
      .from("acquisition_prospects")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchErr || !existing) {
      return NextResponse.json({ error: "Prospect not found" }, { status: 404 });
    }

    const input = parsed.data;

    // Handle one-click promotion to core CRM `clients` table
    if (input.promote_to_client) {
      if (existing.converted_client_id) {
        return NextResponse.json({
          prospect: existing,
          client_id: existing.converted_client_id,
        });
      }

      const clientEmail =
        existing.email ||
        `lead-${existing.id.slice(0, 8)}@${existing.normalized_domain || "offscript-prospect.local"}`;

      const { data: newClient, error: clientErr } = await supabase
        .from("clients")
        .insert({
          name: existing.contact_person || existing.business_name,
          company_name: existing.business_name,
          email: clientEmail,
          phone: existing.phone,
          website: existing.website,
          industry: existing.industry,
          company_size: existing.business_size,
          address: [existing.city, existing.country].filter(Boolean).join(", ") || null,
          client_type: existing.is_agency_partner ? "agency" : "small_business",
          source: `acquisition:${existing.contact_source}`,
          status: existing.stage === "won" ? "active" : "prospect",
          notes: existing.identified_opportunity,
          created_by: session.adminId || "Admin",
          metadata: {
            acquisition_prospect_id: existing.id,
            market: existing.market,
            suggested_service: existing.suggested_service,
          },
        })
        .select()
        .single();

      if (clientErr || !newClient) {
        return NextResponse.json(
          { error: clientErr?.message || "Failed to promote prospect to CRM client" },
          { status: 500 }
        );
      }

      const { data: updatedProspect } = await supabase
        .from("acquisition_prospects")
        .update({ converted_client_id: newClient.id })
        .eq("id", id)
        .select()
        .single();

      await supabase.from("acquisition_activities").insert({
        prospect_id: id,
        event_type: "promoted_to_client",
        description: `Promoted ${existing.business_name} to CRM Client (${newClient.id})`,
      });

      return NextResponse.json({
        prospect: updatedProspect || existing,
        client_id: newClient.id,
      });
    }

    const updatePayload: AcquisitionProspectUpdate = {};
    if (input.business_name !== undefined) updatePayload.business_name = input.business_name;
    if (input.website !== undefined) {
      updatePayload.website = input.website;
      updatePayload.normalized_domain = normalizeDomain(input.website);
    }
    if (input.country !== undefined) updatePayload.country = input.country;
    if (input.city !== undefined) updatePayload.city = input.city;
    if (input.industry !== undefined) updatePayload.industry = input.industry;
    if (input.contact_person !== undefined) updatePayload.contact_person = input.contact_person;
    if (input.email !== undefined) updatePayload.email = input.email;
    if (input.phone !== undefined) updatePayload.phone = input.phone;
    if (input.website_condition !== undefined) updatePayload.website_condition = input.website_condition;
    if (input.identified_opportunity !== undefined)
      updatePayload.identified_opportunity = input.identified_opportunity;
    if (input.suggested_service !== undefined) updatePayload.suggested_service = input.suggested_service;
    if (input.estimated_fit !== undefined) updatePayload.estimated_fit = input.estimated_fit;
    if (input.stage !== undefined) updatePayload.stage = input.stage;
    if (input.is_agency_partner !== undefined) updatePayload.is_agency_partner = input.is_agency_partner;
    if (input.cadence_step !== undefined) updatePayload.cadence_step = input.cadence_step;
    if (input.next_follow_up_at !== undefined) updatePayload.next_follow_up_at = input.next_follow_up_at;
    if (input.notes !== undefined) updatePayload.notes = input.notes;
    if (input.deal_value !== undefined) updatePayload.deal_value = input.deal_value;
    if (input.deal_currency !== undefined) updatePayload.deal_currency = input.deal_currency;

    // Immediate opt-out enforcement: cancel drafts & stop follow-ups
    if (input.opted_out === true || input.stage === "opted_out") {
      updatePayload.opted_out = true;
      updatePayload.opted_out_at = new Date().toISOString();
      updatePayload.stage = "opted_out";
      updatePayload.next_follow_up_at = null;

      await supabase
        .from("acquisition_outreach")
        .update({ status: "cancelled" })
        .eq("prospect_id", id)
        .in("status", ["draft", "approved"]);
    }

    // Recompute priority score
    updatePayload.priority_score = calculatePriorityScore({
      website_condition: (updatePayload.website_condition as string) ?? existing.website_condition,
      estimated_fit: (updatePayload.estimated_fit as "low" | "medium" | "high") ?? existing.estimated_fit,
      email: (updatePayload.email as string | null) ?? existing.email,
      phone: (updatePayload.phone as string | null) ?? existing.phone,
      linkedin_url: existing.linkedin_url,
      instagram_url: existing.instagram_url,
      contact_person: (updatePayload.contact_person as string | null) ?? existing.contact_person,
      is_agency_partner: (updatePayload.is_agency_partner as boolean) ?? existing.is_agency_partner,
      identified_opportunity:
        (updatePayload.identified_opportunity as string) ?? existing.identified_opportunity,
    });

    const { data: updated, error: updateErr } = await supabase
      .from("acquisition_prospects")
      .update(updatePayload)
      .eq("id", id)
      .select()
      .single();

    if (updateErr || !updated) {
      return NextResponse.json(
        { error: updateErr?.message || "Failed to update prospect" },
        { status: 500 }
      );
    }

    if (input.stage && input.stage !== existing.stage) {
      await supabase.from("acquisition_activities").insert({
        prospect_id: id,
        event_type: "stage_changed",
        description: `${existing.business_name} moved from ${existing.stage} to ${input.stage}`,
      });
    }

    return NextResponse.json({ prospect: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;
    const supabase = getSupabaseServerClient();
    const { error } = await supabase.from("acquisition_prospects").delete().eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ deleted: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
