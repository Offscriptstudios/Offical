import { NextResponse } from "next/server";
import { getPrivateSession } from "@/lib/auth/session";
import {
  getSupabaseServerClient,
  isSupabaseConfigured,
  AcquisitionMarket,
  AcquisitionStage,
} from "@/lib/db/supabase";
import { prospectCreateSchema } from "@/lib/validations/acquisition";
import {
  calculatePriorityScore,
  defaultCurrencyForMarket,
  inferMarket,
  normalizeDomain,
} from "@/lib/acquisition/scoring";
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
    const search = searchParams.get("search")?.trim().toLowerCase() || "";
    const market = searchParams.get("market")?.trim() || "";
    const stage = searchParams.get("stage")?.trim() || "";
    const agencyOnly = searchParams.get("agency_only") === "true";
    const dueOnly = searchParams.get("due_only") === "true";

    const supabase = getSupabaseServerClient();
    let query = supabase
      .from("acquisition_prospects")
      .select("*")
      .order("priority_score", { ascending: false })
      .order("created_at", { ascending: false });

    if (market === "india" || market === "international") {
      query = query.eq("market", market as AcquisitionMarket);
    }
    if (stage && stage !== "all") {
      query = query.eq("stage", stage as AcquisitionStage);
    }
    if (agencyOnly) {
      query = query.eq("is_agency_partner", true);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    let records = data || [];
    if (search) {
      records = records.filter((p) => {
        return (
          p.business_name.toLowerCase().includes(search) ||
          (p.country || "").toLowerCase().includes(search) ||
          (p.city || "").toLowerCase().includes(search) ||
          (p.industry || "").toLowerCase().includes(search) ||
          (p.email || "").toLowerCase().includes(search) ||
          (p.normalized_domain || "").toLowerCase().includes(search)
        );
      });
    }

    if (dueOnly) {
      const nowMs = Date.now();
      records = records.filter(
        (p) =>
          !p.opted_out &&
          p.stage !== "won" &&
          p.stage !== "lost" &&
          p.stage !== "opted_out" &&
          p.next_follow_up_at &&
          new Date(p.next_follow_up_at).getTime() <= nowMs
      );
    }

    return NextResponse.json({ prospects: records });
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
    const parsed = prospectCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const normalizedDomain = normalizeDomain(data.website);
    const market = data.market || inferMarket(data.country);
    const dealCurrency = data.deal_currency || defaultCurrencyForMarket(market);

    const supabase = getSupabaseServerClient();

    // Lead Deduplication Check (domain, email, or exact business_name + country)
    const { data: existingRows } = await supabase
      .from("acquisition_prospects")
      .select("id, business_name, email, normalized_domain, country");

    const duplicate = (existingRows || []).find((row) => {
      if (normalizedDomain && row.normalized_domain === normalizedDomain) return true;
      if (data.email && row.email && row.email.toLowerCase() === data.email.toLowerCase()) return true;
      if (
        row.business_name.trim().toLowerCase() === data.business_name.trim().toLowerCase() &&
        row.country.trim().toLowerCase() === data.country.trim().toLowerCase()
      ) {
        return true;
      }
      return false;
    });

    if (duplicate) {
      return NextResponse.json(
        {
          error: `Duplicate prospect detected: "${duplicate.business_name}" already exists in the pipeline.`,
          duplicate_id: duplicate.id,
        },
        { status: 409 }
      );
    }

    const priorityScore = calculatePriorityScore({
      website_condition: data.website_condition,
      estimated_fit: data.estimated_fit,
      email: data.email,
      phone: data.phone,
      linkedin_url: data.linkedin_url,
      instagram_url: data.instagram_url,
      contact_person: data.contact_person,
      is_agency_partner: data.is_agency_partner,
      identified_opportunity: data.identified_opportunity,
    });

    const { data: created, error: insertError } = await supabase
      .from("acquisition_prospects")
      .insert({
        business_name: data.business_name,
        website: data.website,
        normalized_domain: normalizedDomain,
        country: data.country,
        city: data.city,
        market,
        industry: data.industry,
        business_size: data.business_size,
        contact_person: data.contact_person,
        email: data.email,
        phone: data.phone,
        linkedin_url: data.linkedin_url,
        instagram_url: data.instagram_url,
        contact_source: data.contact_source,
        website_condition: data.website_condition,
        identified_opportunity: data.identified_opportunity,
        suggested_service: data.suggested_service,
        estimated_fit: data.estimated_fit,
        priority_score: priorityScore,
        stage: "new",
        is_agency_partner: data.is_agency_partner,
        notes: data.notes,
        deal_value: data.deal_value ?? null,
        deal_currency: dealCurrency,
      })
      .select()
      .single();

    if (insertError || !created) {
      return NextResponse.json(
        { error: insertError?.message || "Failed to create prospect" },
        { status: 500 }
      );
    }

    await supabase.from("acquisition_activities").insert({
      prospect_id: created.id,
      event_type: "prospect_created",
      description: `Added ${created.business_name} (${created.country}, score ${priorityScore}/100)`,
      metadata: { market, is_agency_partner: created.is_agency_partner },
    });

    return NextResponse.json({ prospect: created }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
