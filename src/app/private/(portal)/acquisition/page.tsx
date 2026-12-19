import React from "react";
import { getSupabaseServerClient, isSupabaseConfigured } from "@/lib/db/supabase";
import { WEEKLY_TARGETS } from "@/app/api/private/acquisition/summary/route";
import AcquisitionDashboardView, {
  AcquisitionDashboardData,
} from "@/components/private/acquisition/AcquisitionDashboardView";

export const dynamic = "force-dynamic";

export default async function AcquisitionOverviewPage() {
  const fallback: AcquisitionDashboardData = {
    targets: WEEKLY_TARGETS,
    actuals: {
      weeklyProspects: 0,
      weeklyFirstContacts: 0,
      weeklyFollowUps: 0,
      weeklySocialPosts: 0,
      weeklyDiscoveryCalls: 0,
      weeklyProposals: 0,
      monthlyWon: 0,
    },
    dueFollowUps: [],
    marketSplit: { india: 0, international: 0, agencyPartners: 0 },
    funnel: {
      totalProspects: 0,
      contacted: 0,
      replied: 0,
      qualified: 0,
      discoveryCalls: 0,
      proposals: 0,
      won: 0,
      lost: 0,
      replyRate: 0,
      winRate: 0,
    },
    pendingApprovals: 0,
    activities: [],
    dbError: null,
  };

  if (!isSupabaseConfigured()) {
    fallback.dbError = "Supabase server credentials are not configured.";
    return <AcquisitionDashboardView data={fallback} />;
  }

  try {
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

    if (prospectsRes.error) {
      fallback.dbError = prospectsRes.error.message;
      return <AcquisitionDashboardView data={fallback} />;
    }

    const prospects = prospectsRes.data || [];
    const outreach = outreachRes.data || [];
    const socialPosts = socialRes.data || [];
    const activities = activitiesRes.data || [];

    const nowMs = now.getTime();
    const dueFollowUps = prospects.filter(
      (p) =>
        !p.opted_out &&
        !["won", "lost", "opted_out"].includes(p.stage) &&
        p.next_follow_up_at &&
        new Date(p.next_follow_up_at).getTime() <= nowMs
    );

    const contacted = prospects.filter((p) =>
      ["contacted", "replied", "qualified", "discovery_call", "proposal_sent", "won"].includes(
        p.stage
      )
    ).length;
    const replied = prospects.filter((p) =>
      ["replied", "qualified", "discovery_call", "proposal_sent", "won"].includes(p.stage)
    ).length;
    const qualified = prospects.filter((p) =>
      ["qualified", "discovery_call", "proposal_sent", "won"].includes(p.stage)
    ).length;
    const discoveryCalls = prospects.filter((p) =>
      ["discovery_call", "proposal_sent", "won"].includes(p.stage)
    ).length;
    const proposals = prospects.filter((p) =>
      ["proposal_sent", "won"].includes(p.stage)
    ).length;
    const won = prospects.filter((p) => p.stage === "won").length;
    const lost = prospects.filter((p) => p.stage === "lost").length;

    const data: AcquisitionDashboardData = {
      targets: WEEKLY_TARGETS,
      actuals: {
        weeklyProspects: prospects.filter((p) => p.created_at >= sevenDaysAgo).length,
        weeklyFirstContacts: outreach.filter(
          (o) => o.status === "sent" && o.cadence_day === 0 && o.sent_at && o.sent_at >= sevenDaysAgo
        ).length,
        weeklyFollowUps: outreach.filter(
          (o) => o.status === "sent" && o.cadence_day > 0 && o.sent_at && o.sent_at >= sevenDaysAgo
        ).length,
        weeklySocialPosts: socialPosts.filter(
          (s) => s.status === "published" && s.updated_at >= sevenDaysAgo
        ).length,
        weeklyDiscoveryCalls: prospects.filter(
          (p) => p.stage === "discovery_call" && p.updated_at >= sevenDaysAgo
        ).length,
        weeklyProposals: prospects.filter(
          (p) => p.stage === "proposal_sent" && p.updated_at >= sevenDaysAgo
        ).length,
        monthlyWon: prospects.filter(
          (p) => p.stage === "won" && p.updated_at >= thirtyDaysAgo
        ).length,
      },
      dueFollowUps,
      marketSplit: {
        india: prospects.filter((p) => p.market === "india").length,
        international: prospects.filter((p) => p.market === "international").length,
        agencyPartners: prospects.filter((p) => p.is_agency_partner).length,
      },
      funnel: {
        totalProspects: prospects.length,
        contacted,
        replied,
        qualified,
        discoveryCalls,
        proposals,
        won,
        lost,
        replyRate: contacted > 0 ? Math.round((replied / contacted) * 100) : 0,
        winRate: proposals > 0 ? Math.round((won / proposals) * 100) : 0,
      },
      pendingApprovals: outreach.filter((o) => o.status === "draft").length,
      activities,
      dbError: null,
    };

    return <AcquisitionDashboardView data={data} />;
  } catch (err) {
    fallback.dbError = err instanceof Error ? err.message : "Failed to load acquisition summary";
    return <AcquisitionDashboardView data={fallback} />;
  }
}
