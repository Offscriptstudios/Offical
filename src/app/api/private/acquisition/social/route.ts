import { NextResponse } from "next/server";
import { getPrivateSession } from "@/lib/auth/session";
import { getSupabaseServerClient, isSupabaseConfigured, SocialPlatform } from "@/lib/db/supabase";
import {
  socialPostCreateSchema,
  socialPostUpdateSchema,
} from "@/lib/validations/acquisition";
import { build30DaySocialCampaign } from "@/lib/acquisition/social-campaign";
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
    const platform = searchParams.get("platform")?.trim() || "";
    const category = searchParams.get("category")?.trim() || "";

    const supabase = getSupabaseServerClient();
    let query = supabase
      .from("acquisition_social_posts")
      .select("*")
      .order("day_number", { ascending: true });

    if (platform && platform !== "all") {
      query = query.eq("platform", platform as SocialPlatform);
    }
    if (category && category !== "all") {
      query = query.eq("category", category);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ posts: data || [] });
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
    const supabase = getSupabaseServerClient();

    // Seed 30-day campaign if requested
    if (body?.seed_30_day === true) {
      const { count } = await supabase
        .from("acquisition_social_posts")
        .select("*", { count: "exact", head: true });

      if ((count || 0) > 0) {
        return NextResponse.json(
          { error: "Social campaign posts already exist." },
          { status: 409 }
        );
      }

      const posts = build30DaySocialCampaign(new Date());
      const { data: inserted, error } = await supabase
        .from("acquisition_social_posts")
        .insert(posts)
        .select();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      await supabase.from("acquisition_activities").insert({
        event_type: "social_campaign_seeded",
        description: `Generated 30-day multi-platform social campaign (${inserted?.length || 0} posts)`,
      });

      return NextResponse.json({ posts: inserted || [] }, { status: 201 });
    }

    const parsed = socialPostCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { data: created, error } = await supabase
      .from("acquisition_social_posts")
      .insert(parsed.data)
      .select()
      .single();

    if (error || !created) {
      return NextResponse.json(
        { error: error?.message || "Failed to create social post" },
        { status: 500 }
      );
    }

    return NextResponse.json({ post: created }, { status: 201 });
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
    const parsed = socialPostUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { id, ...updates } = parsed.data;
    const supabase = getSupabaseServerClient();
    const { data: updated, error } = await supabase
      .from("acquisition_social_posts")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error || !updated) {
      return NextResponse.json(
        { error: error?.message || "Failed to update social post" },
        { status: 500 }
      );
    }

    return NextResponse.json({ post: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
