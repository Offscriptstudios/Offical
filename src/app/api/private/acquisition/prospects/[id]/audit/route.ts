import { NextResponse } from "next/server";
import { getPrivateSession } from "@/lib/auth/session";
import { getSupabaseServerClient, isSupabaseConfigured } from "@/lib/db/supabase";
import { runLightweightWebsiteAudit } from "@/lib/acquisition/audit";
import { validateOrigin } from "@/lib/security";

export async function POST(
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

    const { data: prospect, error: fetchErr } = await supabase
      .from("acquisition_prospects")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchErr || !prospect) {
      return NextResponse.json({ error: "Prospect not found" }, { status: 404 });
    }

    const auditSnapshot = await runLightweightWebsiteAudit({
      website: prospect.website,
      businessName: prospect.business_name,
      suggestedService: prospect.suggested_service,
    });

    const nextStage = prospect.stage === "new" ? "audited" : prospect.stage;

    const { data: updated, error: updateErr } = await supabase
      .from("acquisition_prospects")
      .update({
        audit_data: auditSnapshot,
        stage: nextStage,
      })
      .eq("id", id)
      .select()
      .single();

    if (updateErr || !updated) {
      return NextResponse.json(
        { error: updateErr?.message || "Failed to save audit snapshot" },
        { status: 500 }
      );
    }

    await supabase.from("acquisition_activities").insert({
      prospect_id: id,
      event_type: "website_audited",
      description: `Ran website audit for ${prospect.business_name} (${auditSnapshot.reachable ? `HTTP ${auditSnapshot.http_status}` : "Unreachable/No URL"})`,
    });

    return NextResponse.json({ prospect: updated, audit: auditSnapshot });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
