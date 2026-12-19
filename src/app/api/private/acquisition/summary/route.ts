import { NextResponse } from "next/server";
import { getPrivateSession } from "@/lib/auth/session";
import { getSupabaseServerClient, isSupabaseConfigured } from "@/lib/db/supabase";

export const WEEKLY_TARGETS = {
  qualified_prospects: 50,
  first_contacts: 50,
  follow_ups_min: 25,
  follow_ups_max: 40,
  social_posts_min: 8,
  social_posts_max: 12,
  discovery_calls_min: 2,
  discovery_calls_max: 3,
  proposals_min: 1,
  proposals_max: 2,
  won_clients_monthly_min: 2,
  won_clients_monthly_max: 3,
};

export async function GET() {
  try {
    const session = await getPrivateSession();
    if (!session.authenticated) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }
    if (!isSupabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured on server" }, { status: 503 });
    }

    const supabase = getSupabaseServerClient();
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();

    const [prospectsRes, outreachRes, socialRes, activitiesRes] = await Promise.all([
      supabase.from("acquisition_prospects").select("*"),
      supabase.from("acquisition_outreach").select("*"),
      supabase.from("acquisition_social_posts").select("*"),
      supabase
        .from("acquisition_activities")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(20),
    ]);

    const prospects = prospectsRes.data || [];
    const outreach = outreachRes.data || [];
    const socialPosts = socialRes.data || [];
    const activities = activitiesRes.data || [];

    // Weekly Actuals
    const weeklyProspects = prospects.filter((p) => p.created_at >= sevenDaysAgo).length;
    const weeklyFirstContacts = outreach.filter(
      (o) => o.status === "sent" && o.cadence_day === 0 && o.sent_at && o.sent_at >= sevenDaysAgo
    ).length;
    const weeklyFollowUps = outreach.filter(
      (o) => o.status === "sent" && o.cadence_day > 0 && o.sent_at && o.sent_at >= sevenDaysAgo
    ).length;
    const weeklySocialPosts = socialPosts.filter(
      (s) => s.status === "published" && s.updated_at >= sevenDaysAgo
    ).length;
    const weeklyDiscoveryCalls = prospects.filter(
      (p) => p.stage === "discovery_call" && p.updated_at >= sevenDaysAgo
    ).length;
    const weeklyProposals = prospects.filter(
      (p) => p.stage === "proposal_sent" && p.updated_at >= sevenDaysAgo
    ).length;
    const monthlyWon = prospects.filter(
      (p) => p.stage === "won" && p.updated_at >= thirtyDaysAgo
    ).length;

    // Due & Overdue Follow-ups
    const nowMs = now.getTime();
    const dueFollowUps = prospects.filter(
      (p) =>
        !p.opted_out &&
        !["won", "lost", "opted_out"].includes(p.stage) &&
        p.next_follow_up_at &&
        new Date(p.next_follow_up_at).getTime() <= nowMs
    );

    // Market Split
    const indiaCount = prospects.filter((p) => p.market === "india").length;
    const internationalCount = prospects.filter((p) => p.market === "international").length;
    const agencyPartnerCount = prospects.filter((p) => p.is_agency_partner).length;

    // Funnel Totals
    const contactedCount = prospects.filter((p) =>
      ["contacted", "replied", "qualified", "discovery_call", "proposal_sent", "won"].includes(
        p.stage
      )
    ).length;
    const repliedCount = prospects.filter((p) =>
      ["replied", "qualified", "discovery_call", "proposal_sent", "won"].includes(p.stage)
    ).length;
    const qualifiedCount = prospects.filter((p) =>
      ["qualified", "discovery_call", "proposal_sent", "won"].includes(p.stage)
    ).length;
    const discoveryCount = prospects.filter((p) =>
      ["discovery_call", "proposal_sent", "won"].includes(p.stage)
    ).length;
    const proposalCount = prospects.filter((p) =>
      ["proposal_sent", "won"].includes(p.stage)
    ).length;
    const wonCount = prospects.filter((p) => p.stage === "won").length;
    const lostCount = prospects.filter((p) => p.stage === "lost").length;

    const replyRate = contactedCount > 0 ? Math.round((repliedCount / contactedCount) * 100) : 0;
    const winRate = proposalCount > 0 ? Math.round((wonCount / proposalCount) * 100) : 0;

    return NextResponse.json({
      targets: WEEKLY_TARGETS,
      actuals: {
        weeklyProspects,
        weeklyFirstContacts,
        weeklyFollowUps,
        weeklySocialPosts,
        weeklyDiscoveryCalls,
        weeklyProposals,
        monthlyWon,
      },
      dueFollowUps,
      marketSplit: {
        india: indiaCount,
        international: internationalCount,
        agencyPartners: agencyPartnerCount,
      },
      funnel: {
        totalProspects: prospects.length,
        contacted: contactedCount,
        replied: repliedCount,
        qualified: qualifiedCount,
        discoveryCalls: discoveryCount,
        proposals: proposalCount,
        won: wonCount,
        lost: lostCount,
        replyRate,
        winRate,
      },
      pendingApprovals: outreach.filter((o) => o.status === "draft").length,
      activities,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
