"use client";

import React from "react";
import Link from "next/link";
import {
  Target,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Globe,
  Building2,
  Users,
  Megaphone,
  BookOpen,
} from "lucide-react";
import {
  AcquisitionActivityRecord,
  AcquisitionProspectRecord,
} from "@/lib/db/supabase";

export interface AcquisitionDashboardData {
  targets: {
    qualified_prospects: number;
    first_contacts: number;
    follow_ups_min: number;
    follow_ups_max: number;
    social_posts_min: number;
    social_posts_max: number;
    discovery_calls_min: number;
    discovery_calls_max: number;
    proposals_min: number;
    proposals_max: number;
    won_clients_monthly_min: number;
    won_clients_monthly_max: number;
  };
  actuals: {
    weeklyProspects: number;
    weeklyFirstContacts: number;
    weeklyFollowUps: number;
    weeklySocialPosts: number;
    weeklyDiscoveryCalls: number;
    weeklyProposals: number;
    monthlyWon: number;
  };
  dueFollowUps: AcquisitionProspectRecord[];
  marketSplit: {
    india: number;
    international: number;
    agencyPartners: number;
  };
  funnel: {
    totalProspects: number;
    contacted: number;
    replied: number;
    qualified: number;
    discoveryCalls: number;
    proposals: number;
    won: number;
    lost: number;
    replyRate: number;
    winRate: number;
  };
  pendingApprovals: number;
  activities: AcquisitionActivityRecord[];
  dbError?: string | null;
}

function ProgressBar({ actual, target }: { actual: number; target: number }) {
  const pct = target > 0 ? Math.min(100, Math.round((actual / target) * 100)) : 0;
  return (
    <div className="w-full h-1.5 bg-ivory/10 rounded-full overflow-hidden mt-2">
      <div
        className="h-full bg-acid transition-all"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export default function AcquisitionDashboardView({
  data,
}: {
  data: AcquisitionDashboardData;
}) {
  const { targets, actuals, dueFollowUps, marketSplit, funnel, pendingApprovals, activities, dbError } =
    data;

  const totalMarket = marketSplit.india + marketSplit.international;
  const indiaPct = totalMarket > 0 ? Math.round((marketSplit.india / totalMarket) * 100) : 0;
  const intlPct = totalMarket > 0 ? 100 - indiaPct : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-ivory/10 pb-6">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-widest text-acid mb-1">
            Client Acquisition & Growth Engine
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-ivory">
            Weekly Targets & Pipeline Control
          </h1>
          <p className="text-xs font-mono text-ivory/50 mt-1">
            Budget: ₹0–5,000/mo · Target: 2–3 new paying clients/month · Human-approved outreach only
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/private/acquisition/prospects"
            className="px-3.5 py-2 bg-acid text-obsidian text-xs font-mono font-semibold rounded-sm hover:bg-acid/90 transition-colors flex items-center gap-1.5"
          >
            <Target className="w-3.5 h-3.5" />
            <span>Open Prospecting Engine</span>
          </Link>
          <Link
            href="/private/acquisition/social"
            className="px-3.5 py-2 border border-ivory/15 text-ivory/80 text-xs font-mono rounded-sm hover:bg-ivory/5 transition-colors flex items-center gap-1.5"
          >
            <Megaphone className="w-3.5 h-3.5" />
            <span>30-Day Social</span>
          </Link>
          <Link
            href="/private/acquisition/playbook"
            className="px-3.5 py-2 border border-ivory/15 text-ivory/80 text-xs font-mono rounded-sm hover:bg-ivory/5 transition-colors flex items-center gap-1.5"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Playbook & Partners</span>
          </Link>
        </div>
      </div>

      {dbError && (
        <div className="p-4 border border-amber-500/30 bg-amber-500/10 rounded-sm text-xs font-mono text-amber-200 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
          <div>
            <div className="font-semibold">Database Migration Required</div>
            <p className="text-amber-200/80 mt-1">
              {dbError}. Run <code className="text-acid">supabase/migrations/009_client_acquisition_engine.sql</code> in your Supabase SQL Editor to activate persistent acquisition tables.
            </p>
          </div>
        </div>
      )}

      {/* Weekly KPI Grid (Actual vs Target) */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-mono uppercase tracking-widest text-ivory/50">
            Weekly Acquisition Targets vs. Actuals (Last 7 Days)
          </h2>
          {pendingApprovals > 0 && (
            <Link
              href="/private/acquisition/prospects"
              className="text-xs font-mono text-acid hover:underline flex items-center gap-1"
            >
              <span>{pendingApprovals} outreach draft(s) awaiting approval</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-[#141414] border border-ivory/10 rounded-sm">
            <div className="text-[11px] font-mono text-ivory/50">Qualified Prospects / wk</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-ivory">{actuals.weeklyProspects}</span>
              <span className="text-xs font-mono text-ivory/40">/ {targets.qualified_prospects} target</span>
            </div>
            <ProgressBar actual={actuals.weeklyProspects} target={targets.qualified_prospects} />
          </div>

          <div className="p-4 bg-[#141414] border border-ivory/10 rounded-sm">
            <div className="text-[11px] font-mono text-ivory/50">First Contacts Sent / wk</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-ivory">{actuals.weeklyFirstContacts}</span>
              <span className="text-xs font-mono text-ivory/40">/ {targets.first_contacts} target</span>
            </div>
            <ProgressBar actual={actuals.weeklyFirstContacts} target={targets.first_contacts} />
          </div>

          <div className="p-4 bg-[#141414] border border-ivory/10 rounded-sm">
            <div className="text-[11px] font-mono text-ivory/50">Follow-ups Sent / wk</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-ivory">{actuals.weeklyFollowUps}</span>
              <span className="text-xs font-mono text-ivory/40">
                / {targets.follow_ups_min}–{targets.follow_ups_max} target
              </span>
            </div>
            <ProgressBar actual={actuals.weeklyFollowUps} target={targets.follow_ups_min} />
          </div>

          <div className="p-4 bg-[#141414] border border-ivory/10 rounded-sm">
            <div className="text-[11px] font-mono text-ivory/50">Social Posts Published / wk</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-ivory">{actuals.weeklySocialPosts}</span>
              <span className="text-xs font-mono text-ivory/40">
                / {targets.social_posts_min}–{targets.social_posts_max} target
              </span>
            </div>
            <ProgressBar actual={actuals.weeklySocialPosts} target={targets.social_posts_min} />
          </div>

          <div className="p-4 bg-[#141414] border border-ivory/10 rounded-sm">
            <div className="text-[11px] font-mono text-ivory/50">Discovery Calls / wk</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-ivory">{actuals.weeklyDiscoveryCalls}</span>
              <span className="text-xs font-mono text-ivory/40">
                / {targets.discovery_calls_min}–{targets.discovery_calls_max} target
              </span>
            </div>
            <ProgressBar actual={actuals.weeklyDiscoveryCalls} target={targets.discovery_calls_min} />
          </div>

          <div className="p-4 bg-[#141414] border border-ivory/10 rounded-sm">
            <div className="text-[11px] font-mono text-ivory/50">Proposals Sent / wk</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-ivory">{actuals.weeklyProposals}</span>
              <span className="text-xs font-mono text-ivory/40">
                / {targets.proposals_min}–{targets.proposals_max} target
              </span>
            </div>
            <ProgressBar actual={actuals.weeklyProposals} target={targets.proposals_min} />
          </div>

          <div className="p-4 bg-[#141414] border border-acid/25 rounded-sm">
            <div className="text-[11px] font-mono text-acid">New Clients Won (30d)</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-acid">{actuals.monthlyWon}</span>
              <span className="text-xs font-mono text-ivory/50">
                / {targets.won_clients_monthly_min}–{targets.won_clients_monthly_max} monthly target
              </span>
            </div>
            <ProgressBar actual={actuals.monthlyWon} target={targets.won_clients_monthly_min} />
          </div>

          <div className="p-4 bg-[#141414] border border-ivory/10 rounded-sm">
            <div className="text-[11px] font-mono text-ivory/50">India vs. International Split</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-lg font-semibold text-ivory">
                {indiaPct}% IN / {intlPct}% INTL
              </span>
            </div>
            <div className="text-[11px] font-mono text-ivory/40 mt-1">
              {marketSplit.india} India · {marketSplit.international} Intl · {marketSplit.agencyPartners} Agencies
            </div>
          </div>
        </div>
      </section>

      {/* Due & Overdue Follow-ups + Sales Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Due Follow-Ups Queue */}
        <div className="lg:col-span-2 bg-[#141414] border border-ivory/10 rounded-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-acid" />
              <h2 className="text-sm font-semibold text-ivory">
                Due & Overdue Follow-ups ({dueFollowUps.length})
              </h2>
            </div>
            <Link
              href="/private/acquisition/prospects?due=true"
              className="text-xs font-mono text-acid hover:underline"
            >
              Manage in Prospects →
            </Link>
          </div>

          {dueFollowUps.length === 0 ? (
            <div className="py-8 text-center border border-dashed border-ivory/10 rounded-sm">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto mb-2" />
              <p className="text-xs font-mono text-ivory/60">
                No overdue follow-ups right now. Keep adding prospects or drafting Day 0 outreach.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {dueFollowUps.slice(0, 6).map((p) => (
                <div
                  key={p.id}
                  className="p-3 bg-obsidian border border-ivory/10 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-sm font-medium text-ivory flex items-center gap-2">
                      <span>{p.business_name}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-acid/10 text-acid">
                        Next: Day {p.cadence_step === 0 ? 3 : p.cadence_step === 3 ? 7 : 14}
                      </span>
                    </div>
                    <div className="text-xs font-mono text-ivory/50 mt-0.5">
                      {p.industry} · {p.city ? `${p.city}, ` : ""}{p.country} · Score {p.priority_score}
                    </div>
                  </div>
                  <Link
                    href="/private/acquisition/prospects"
                    className="px-2.5 py-1.5 border border-ivory/15 text-xs font-mono text-ivory/80 hover:border-acid hover:text-acid rounded-sm transition-colors self-start sm:self-center"
                  >
                    Draft Follow-up
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Conversion Funnel */}
        <div className="bg-[#141414] border border-ivory/10 rounded-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-4 h-4 text-acid" />
            <h2 className="text-sm font-semibold text-ivory">Conversion Funnel</h2>
          </div>

          <div className="space-y-2.5 text-xs font-mono">
            {[
              { label: "Total Prospects", val: funnel.totalProspects },
              { label: "Contacted", val: funnel.contacted },
              { label: "Replied", val: funnel.replied },
              { label: "Qualified", val: funnel.qualified },
              { label: "Discovery Calls", val: funnel.discoveryCalls },
              { label: "Proposals Sent", val: funnel.proposals },
              { label: "Won Deals", val: funnel.won, highlight: true },
              { label: "Lost Deals", val: funnel.lost },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between py-1.5 border-b border-ivory/5"
              >
                <span className={row.highlight ? "text-acid font-semibold" : "text-ivory/70"}>
                  {row.label}
                </span>
                <span className={row.highlight ? "text-acid font-semibold" : "text-ivory"}>
                  {row.val}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-ivory/10 grid grid-cols-2 gap-3 text-xs font-mono">
            <div className="p-2.5 bg-obsidian rounded-sm border border-ivory/10">
              <div className="text-ivory/40 text-[10px]">Reply Rate</div>
              <div className="text-base font-semibold text-ivory mt-0.5">{funnel.replyRate}%</div>
            </div>
            <div className="p-2.5 bg-obsidian rounded-sm border border-ivory/10">
              <div className="text-ivory/40 text-[10px]">Proposal Win Rate</div>
              <div className="text-base font-semibold text-ivory mt-0.5">{funnel.winRate}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Market Focus + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#141414] border border-ivory/10 rounded-sm p-5">
          <div className="flex items-center gap-2 mb-3">
            <Globe className="w-4 h-4 text-acid" />
            <h2 className="text-sm font-semibold text-ivory">Target Markets & Cadence Rules</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
            <div className="p-3 bg-obsidian border border-ivory/10 rounded-sm">
              <div className="text-acid font-semibold mb-1">India (INR ₹)</div>
              <p className="text-ivory/60 leading-relaxed">
                Punjab, Chandigarh, Delhi, Mumbai, Bengaluru, Hyderabad. Channels: Email, WhatsApp, Instagram, LinkedIn.
              </p>
            </div>
            <div className="p-3 bg-obsidian border border-ivory/10 rounded-sm">
              <div className="text-acid font-semibold mb-1">International (USD/GBP/AED)</div>
              <p className="text-ivory/60 leading-relaxed">
                USA, UK, Canada, Australia, UAE. Channels: Personalized Cold Email + LinkedIn + Agency Partnerships.
              </p>
            </div>
          </div>
          <div className="mt-3 p-3 bg-obsidian border border-ivory/10 rounded-sm text-xs font-mono text-ivory/70">
            <span className="text-ivory font-semibold">Cadence:</span> Day 0 Initial → Day 3 Follow-up → Day 7 Value-Driven → Day 14 Polite Close. Stops immediately on opt-out.
          </div>
        </div>

        <div className="bg-[#141414] border border-ivory/10 rounded-sm p-5">
          <div className="flex items-center gap-2 mb-3">
            <Building2 className="w-4 h-4 text-acid" />
            <h2 className="text-sm font-semibold text-ivory">Recent Acquisition Activity</h2>
          </div>
          {activities.length === 0 ? (
            <p className="text-xs font-mono text-ivory/40 py-6 text-center">
              No acquisition activity logged yet.
            </p>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {activities.map((a) => (
                <div
                  key={a.id}
                  className="text-xs font-mono py-1.5 border-b border-ivory/5 flex items-start justify-between gap-3"
                >
                  <span className="text-ivory/80">{a.description}</span>
                  <span className="text-[10px] text-ivory/35 shrink-0">
                    {new Date(a.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
