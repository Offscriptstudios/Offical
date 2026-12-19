"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Globe,
  ShieldAlert,
  CheckCircle2,
  Send,
  Copy,
  Sparkles,
  UserPlus,
  Ban,
  Loader2,
  X,
  ExternalLink,
  AlertTriangle,
} from "lucide-react";
import {
  AcquisitionOutreachRecord,
  AcquisitionProspectRecord,
  AcquisitionStage,
  OutreachChannel,
} from "@/lib/db/supabase";
import {
  OFFSCRIPT_SERVICES,
  WEBSITE_CONDITIONS,
} from "@/lib/acquisition/scoring";
import {
  OUTREACH_TEMPLATE_TYPES,
  inferTemplateType,
} from "@/lib/acquisition/templates";

const STAGES: AcquisitionStage[] = [
  "new",
  "audited",
  "contacted",
  "replied",
  "qualified",
  "discovery_call",
  "proposal_sent",
  "won",
  "lost",
  "opted_out",
];

export default function ProspectsEngineView({
  initialProspects,
  initialOutreach,
  dbError,
}: {
  initialProspects: AcquisitionProspectRecord[];
  initialOutreach: AcquisitionOutreachRecord[];
  dbError?: string | null;
}) {
  const [prospects, setProspects] = useState<AcquisitionProspectRecord[]>(initialProspects);
  const [outreachList, setOutreachList] = useState<AcquisitionOutreachRecord[]>(initialOutreach);
  const [selectedId, setSelectedId] = useState<string | null>(initialProspects[0]?.id || null);

  // Filters
  const [search, setSearch] = useState("");
  const [marketFilter, setMarketFilter] = useState<"all" | "india" | "international">("all");
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [agencyOnly, setAgencyOnly] = useState(false);
  const [dueOnly, setDueOnly] = useState(false);

  // Add Prospect Modal
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState({
    business_name: "",
    website: "",
    country: "India",
    city: "",
    industry: "",
    business_size: "Small Business",
    contact_person: "",
    email: "",
    phone: "",
    linkedin_url: "",
    instagram_url: "",
    contact_source: "Google Maps",
    website_condition: "outdated",
    identified_opportunity: "",
    suggested_service: "Website Development",
    estimated_fit: "high" as "low" | "medium" | "high",
    is_agency_partner: false,
  });

  // Action states
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [actionErr, setActionErr] = useState<string | null>(null);
  const [auditingId, setAuditingId] = useState<string | null>(null);
  const [drafting, setDrafting] = useState(false);
  const [busyOutreachId, setBusyOutreachId] = useState<string | null>(null);

  // Outreach generator controls
  const [channel, setChannel] = useState<OutreachChannel>("email");
  const [cadenceDay, setCadenceDay] = useState<0 | 3 | 7 | 14>(0);
  const [templateType, setTemplateType] = useState<string>("outdated_website");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const nowMs = Date.now();
    return prospects.filter((p) => {
      if (marketFilter !== "all" && p.market !== marketFilter) return false;
      if (stageFilter !== "all" && p.stage !== stageFilter) return false;
      if (agencyOnly && !p.is_agency_partner) return false;
      if (dueOnly) {
        const isDue =
          !p.opted_out &&
          !["won", "lost", "opted_out"].includes(p.stage) &&
          p.next_follow_up_at &&
          new Date(p.next_follow_up_at).getTime() <= nowMs;
        if (!isDue) return false;
      }
      if (q) {
        return (
          p.business_name.toLowerCase().includes(q) ||
          (p.country || "").toLowerCase().includes(q) ||
          (p.city || "").toLowerCase().includes(q) ||
          (p.industry || "").toLowerCase().includes(q) ||
          (p.email || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [prospects, search, marketFilter, stageFilter, agencyOnly, dueOnly]);

  const selected = useMemo(
    () => prospects.find((p) => p.id === selectedId) || null,
    [prospects, selectedId]
  );

  const selectedOutreach = useMemo(
    () => outreachList.filter((o) => o.prospect_id === selected?.id),
    [outreachList, selected]
  );

  const handleSelect = (p: AcquisitionProspectRecord) => {
    setSelectedId(p.id);
    setTemplateType(inferTemplateType(p));
    setActionErr(null);
    setActionMsg(null);
  };

  const handleAddProspect = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    setIsAdding(true);
    try {
      const res = await fetch("/api/private/acquisition/prospects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setAddError(data.error || "Failed to add prospect");
        return;
      }
      setProspects((prev) => [data.prospect, ...prev]);
      setSelectedId(data.prospect.id);
      setIsAddOpen(false);
      setForm({
        ...form,
        business_name: "",
        website: "",
        city: "",
        industry: "",
        contact_person: "",
        email: "",
        phone: "",
        linkedin_url: "",
        instagram_url: "",
        identified_opportunity: "",
      });
    } catch {
      setAddError("Network error while adding prospect");
    } finally {
      setIsAdding(false);
    }
  };

  const handleRunAudit = async (prospect: AcquisitionProspectRecord) => {
    setAuditingId(prospect.id);
    setActionErr(null);
    setActionMsg(null);
    try {
      const res = await fetch(`/api/private/acquisition/prospects/${prospect.id}/audit`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setActionErr(data.error || "Audit failed");
        return;
      }
      setProspects((prev) => prev.map((p) => (p.id === prospect.id ? data.prospect : p)));
      setActionMsg("Live website audit completed and saved.");
    } catch {
      setActionErr("Network error during website audit");
    } finally {
      setAuditingId(null);
    }
  };

  const handleStageChange = async (id: string, stage: AcquisitionStage) => {
    setActionErr(null);
    const res = await fetch(`/api/private/acquisition/prospects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage }),
    });
    const data = await res.json();
    if (!res.ok) {
      setActionErr(data.error || "Failed to update stage");
      return;
    }
    setProspects((prev) => prev.map((p) => (p.id === id ? data.prospect : p)));
  };

  const handleOptOut = async (id: string) => {
    setActionErr(null);
    const res = await fetch(`/api/private/acquisition/prospects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ opted_out: true }),
    });
    const data = await res.json();
    if (!res.ok) {
      setActionErr(data.error || "Failed to opt out prospect");
      return;
    }
    setProspects((prev) => prev.map((p) => (p.id === id ? data.prospect : p)));
    setOutreachList((prev) =>
      prev.map((o) =>
        o.prospect_id === id && (o.status === "draft" || o.status === "approved")
          ? { ...o, status: "cancelled" }
          : o
      )
    );
    setActionMsg("Prospect opted out. All pending outreach cancelled.");
  };

  const handlePromoteToClient = async (id: string) => {
    setActionErr(null);
    const res = await fetch(`/api/private/acquisition/prospects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ promote_to_client: true }),
    });
    const data = await res.json();
    if (!res.ok) {
      setActionErr(data.error || "Failed to promote to CRM client");
      return;
    }
    setProspects((prev) => prev.map((p) => (p.id === id ? data.prospect : p)));
    setActionMsg("Promoted to CRM Client directory.");
  };

  const handleGenerateDraft = async () => {
    if (!selected) return;
    setDrafting(true);
    setActionErr(null);
    setActionMsg(null);
    try {
      const res = await fetch("/api/private/acquisition/outreach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prospect_id: selected.id,
          channel,
          template_type: templateType,
          cadence_day: cadenceDay,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionErr(data.error || "Failed to generate draft");
        return;
      }
      setOutreachList((prev) => [data.outreach, ...prev]);
      setActionMsg("Draft generated. Review and approve before sending.");
    } catch {
      setActionErr("Network error generating draft");
    } finally {
      setDrafting(false);
    }
  };

  const handleOutreachAction = async (
    id: string,
    action: "approve" | "mark_sent" | "send_email" | "mark_replied" | "cancel"
  ) => {
    setBusyOutreachId(id);
    setActionErr(null);
    setActionMsg(null);
    try {
      const res = await fetch("/api/private/acquisition/outreach", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionErr(data.error || "Outreach action failed");
        return;
      }
      setOutreachList((prev) => prev.map((o) => (o.id === id ? data.outreach : o)));
      setActionMsg(`Outreach updated (${action.replace("_", " ")}).`);
    } catch {
      setActionErr("Network error updating outreach");
    } finally {
      setBusyOutreachId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-ivory/10 pb-5">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-widest text-acid">
            Lead Generation · Audit · Approved Outreach
          </div>
          <h1 className="text-2xl font-semibold text-ivory mt-1">Prospecting & Outreach Engine</h1>
        </div>
        <button
          onClick={() => setIsAddOpen(true)}
          className="px-4 py-2 bg-acid text-obsidian text-xs font-mono font-semibold rounded-sm hover:bg-acid/90 transition-colors flex items-center gap-1.5 self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Add Qualified Prospect</span>
        </button>
      </div>

      {dbError && (
        <div className="p-4 border border-amber-500/30 bg-amber-500/10 rounded-sm text-xs font-mono text-amber-200 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
          <span>{dbError}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 bg-[#141414] p-3 border border-ivory/10 rounded-sm">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-ivory/40 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search business, city, country, industry..."
            className="w-full pl-8 pr-3 py-1.5 bg-obsidian border border-ivory/15 rounded-sm text-xs font-mono text-ivory focus:outline-none focus:border-acid"
          />
        </div>

        <select
          value={marketFilter}
          onChange={(e) => setMarketFilter(e.target.value as "all" | "india" | "international")}
          className="px-2.5 py-1.5 bg-obsidian border border-ivory/15 rounded-sm text-xs font-mono text-ivory"
        >
          <option value="all">All Markets</option>
          <option value="india">India</option>
          <option value="international">International</option>
        </select>

        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="px-2.5 py-1.5 bg-obsidian border border-ivory/15 rounded-sm text-xs font-mono text-ivory"
        >
          <option value="all">All Stages</option>
          {STAGES.map((s) => (
            <option key={s} value={s}>
              {s.replace("_", " ")}
            </option>
          ))}
        </select>

        <label className="flex items-center gap-1.5 text-xs font-mono text-ivory/70 cursor-pointer">
          <input
            type="checkbox"
            checked={agencyOnly}
            onChange={(e) => setAgencyOnly(e.target.checked)}
            className="accent-acid"
          />
          <span>Agency Partners</span>
        </label>

        <label className="flex items-center gap-1.5 text-xs font-mono text-ivory/70 cursor-pointer">
          <input
            type="checkbox"
            checked={dueOnly}
            onChange={(e) => setDueOnly(e.target.checked)}
            className="accent-acid"
          />
          <span>Due Follow-ups</span>
        </label>
      </div>

      {/* Main Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left List */}
        <div className="lg:col-span-5 space-y-2 max-h-[75vh] overflow-y-auto pr-1">
          {filtered.length === 0 ? (
            <div className="p-8 text-center border border-dashed border-ivory/15 rounded-sm text-xs font-mono text-ivory/50">
              No prospects match the current filter. Click &ldquo;Add Qualified Prospect&rdquo; to begin.
            </div>
          ) : (
            filtered.map((p) => {
              const active = p.id === selected?.id;
              return (
                <button
                  key={p.id}
                  onClick={() => handleSelect(p)}
                  className={`w-full text-left p-3.5 rounded-sm border transition-all ${
                    active
                      ? "bg-acid/10 border-acid"
                      : "bg-[#141414] border-ivory/10 hover:border-ivory/25"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-medium text-sm text-ivory truncate">{p.business_name}</div>
                    <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-ivory/10 text-acid shrink-0">
                      {p.priority_score}/100
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-ivory/50 mt-1">
                    {p.industry} · {p.city ? `${p.city}, ` : ""}{p.country}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-obsidian border border-ivory/10 text-ivory/70">
                      {p.stage.replace("_", " ")}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-obsidian border border-ivory/10 text-ivory/60">
                      {p.suggested_service}
                    </span>
                    {p.is_agency_partner && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-acid/15 text-acid">
                        Partner
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right Detail / Audit / Outreach */}
        <div className="lg:col-span-7">
          {!selected ? (
            <div className="p-10 text-center bg-[#141414] border border-ivory/10 rounded-sm text-xs font-mono text-ivory/50">
              Select a prospect to view qualification, run a website audit, or draft outreach.
            </div>
          ) : (
            <div className="bg-[#141414] border border-ivory/10 rounded-sm p-5 space-y-6">
              {/* Top Info */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-ivory/10 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-semibold text-ivory">{selected.business_name}</h2>
                    {selected.opted_out && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-500/20 text-red-300">
                        OPTED OUT
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-mono text-ivory/60 mt-1">
                    {selected.industry} · {selected.city ? `${selected.city}, ` : ""}{selected.country} ({selected.market.toUpperCase()})
                  </div>
                  <div className="text-xs font-mono text-ivory/50 mt-1 flex flex-wrap gap-x-4 gap-y-1">
                    <span>Source: {selected.contact_source}</span>
                    {selected.email && <span>Email: {selected.email}</span>}
                    {selected.website && (
                      <a
                        href={selected.website.startsWith("http") ? selected.website : `https://${selected.website}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-acid hover:underline inline-flex items-center gap-1"
                      >
                        <Globe className="w-3 h-3" />
                        <span>Website</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={selected.stage}
                    onChange={(e) => handleStageChange(selected.id, e.target.value as AcquisitionStage)}
                    className="px-2.5 py-1.5 bg-obsidian border border-ivory/15 rounded-sm text-xs font-mono text-ivory"
                  >
                    {STAGES.map((s) => (
                      <option key={s} value={s}>
                        Stage: {s.replace("_", " ")}
                      </option>
                    ))}
                  </select>

                  {!selected.opted_out && (
                    <button
                      onClick={() => handleOptOut(selected.id)}
                      className="px-2.5 py-1.5 border border-red-500/30 text-red-300 hover:bg-red-500/10 text-xs font-mono rounded-sm flex items-center gap-1"
                      title="Stop all outreach immediately"
                    >
                      <Ban className="w-3 h-3" />
                      <span>Opt-Out</span>
                    </button>
                  )}

                  {selected.converted_client_id ? (
                    <Link
                      href={`/private/clients/${selected.converted_client_id}`}
                      className="px-2.5 py-1.5 bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-mono rounded-sm"
                    >
                      View CRM Client →
                    </Link>
                  ) : (
                    <button
                      onClick={() => handlePromoteToClient(selected.id)}
                      className="px-2.5 py-1.5 border border-acid/40 text-acid hover:bg-acid/10 text-xs font-mono rounded-sm flex items-center gap-1"
                    >
                      <UserPlus className="w-3 h-3" />
                      <span>Promote to CRM</span>
                    </button>
                  )}
                </div>
              </div>

              {actionErr && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-sm text-xs font-mono text-red-300">
                  {actionErr}
                </div>
              )}
              {actionMsg && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-sm text-xs font-mono text-emerald-300">
                  {actionMsg}
                </div>
              )}

              {/* Opportunity & Audit Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-mono uppercase tracking-widest text-ivory/50">
                    Website Audit & Opportunity Analysis
                  </h3>
                  <button
                    onClick={() => handleRunAudit(selected)}
                    disabled={auditingId === selected.id}
                    className="px-3 py-1.5 bg-obsidian border border-ivory/20 hover:border-acid text-xs font-mono text-ivory rounded-sm flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {auditingId === selected.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-acid" />
                    ) : (
                      <Globe className="w-3.5 h-3.5 text-acid" />
                    )}
                    <span>Run Live Website Audit</span>
                  </button>
                </div>

                <div className="p-3.5 bg-obsidian border border-ivory/10 rounded-sm text-xs font-mono space-y-2">
                  <div>
                    <span className="text-ivory/40">Identified Opportunity: </span>
                    <span className="text-ivory">{selected.identified_opportunity}</span>
                  </div>
                  <div>
                    <span className="text-ivory/40">Suggested Service: </span>
                    <span className="text-acid">{selected.suggested_service}</span>
                  </div>
                </div>

                {selected.audit_data && (
                  <div className="p-4 bg-obsidian border border-ivory/10 rounded-sm space-y-3 text-xs font-mono">
                    <div className="flex flex-wrap gap-3 text-[11px] text-ivory/60 border-b border-ivory/10 pb-2">
                      <span>Reachable: {selected.audit_data.reachable ? "Yes" : "No"}</span>
                      <span>HTTP: {selected.audit_data.http_status ?? "Unavailable"}</span>
                      <span>HTTPS: {selected.audit_data.https_enabled === null ? "Unavailable" : selected.audit_data.https_enabled ? "Yes" : "No"}</span>
                      <span>TTFB: {selected.audit_data.response_time_ms ? `${selected.audit_data.response_time_ms}ms` : "Unavailable"}</span>
                      <span>Mobile Viewport: {selected.audit_data.has_viewport_meta === null ? "Unavailable" : selected.audit_data.has_viewport_meta ? "Yes" : "No"}</span>
                    </div>

                    {selected.audit_data.working_well.length > 0 && (
                      <div>
                        <div className="text-emerald-400 font-semibold mb-1">1. What is working</div>
                        <ul className="list-disc pl-4 space-y-0.5 text-ivory/75">
                          {selected.audit_data.working_well.map((w, i) => (
                            <li key={i}>{w}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {selected.audit_data.needs_improvement.length > 0 && (
                      <div>
                        <div className="text-amber-300 font-semibold mb-1">2. What needs improvement</div>
                        <ul className="list-disc pl-4 space-y-0.5 text-ivory/75">
                          {selected.audit_data.needs_improvement.map((n, i) => (
                            <li key={i}>{n}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div>
                      <div className="text-acid font-semibold mb-1">3. Business opportunity & Recommendations</div>
                      <p className="text-ivory/80 mb-1.5">{selected.audit_data.business_opportunity}</p>
                      <ul className="list-disc pl-4 space-y-0.5 text-ivory/70">
                        {selected.audit_data.specific_recommendations.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>

                    {selected.audit_data.unavailable_metrics.length > 0 && (
                      <div className="text-[11px] text-ivory/40 pt-2 border-t border-ivory/10">
                        Unavailable (not fabricated): {selected.audit_data.unavailable_metrics.join(" · ")}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Personalized Outreach Generator & Approval Queue */}
              <div className="space-y-3 border-t border-ivory/10 pt-5">
                <h3 className="text-xs font-mono uppercase tracking-widest text-ivory/50">
                  Personalized Outreach Engine (Human Approval Required)
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <select
                    value={channel}
                    onChange={(e) => setChannel(e.target.value as OutreachChannel)}
                    className="px-2.5 py-1.5 bg-obsidian border border-ivory/15 rounded-sm text-xs font-mono text-ivory"
                  >
                    <option value="email">Cold Email</option>
                    <option value="linkedin_connect">LinkedIn Connect</option>
                    <option value="linkedin_followup">LinkedIn Follow-up</option>
                    <option value="instagram">Instagram DM</option>
                    <option value="whatsapp">WhatsApp</option>
                  </select>

                  <select
                    value={templateType}
                    onChange={(e) => setTemplateType(e.target.value)}
                    className="px-2.5 py-1.5 bg-obsidian border border-ivory/15 rounded-sm text-xs font-mono text-ivory"
                  >
                    {OUTREACH_TEMPLATE_TYPES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>

                  <select
                    value={cadenceDay}
                    onChange={(e) => setCadenceDay(Number(e.target.value) as 0 | 3 | 7 | 14)}
                    className="px-2.5 py-1.5 bg-obsidian border border-ivory/15 rounded-sm text-xs font-mono text-ivory"
                  >
                    <option value={0}>Day 0 (Initial)</option>
                    <option value={3}>Day 3 (Follow-up 1)</option>
                    <option value={7}>Day 7 (Value)</option>
                    <option value={14}>Day 14 (Final)</option>
                  </select>

                  <button
                    onClick={handleGenerateDraft}
                    disabled={drafting || selected.opted_out}
                    className="px-3 py-1.5 bg-acid text-obsidian text-xs font-mono font-semibold rounded-sm hover:bg-acid/90 disabled:opacity-50 flex items-center justify-center gap-1.5"
                  >
                    {drafting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    <span>Generate Draft</span>
                  </button>
                </div>

                {/* Outreach List */}
                <div className="space-y-3 mt-3">
                  {selectedOutreach.length === 0 ? (
                    <p className="text-xs font-mono text-ivory/40 py-4 text-center border border-dashed border-ivory/10 rounded-sm">
                      No outreach drafts yet for this prospect.
                    </p>
                  ) : (
                    selectedOutreach.map((o) => (
                      <div
                        key={o.id}
                        className="p-3.5 bg-obsidian border border-ivory/10 rounded-sm space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                          <div className="flex items-center gap-2">
                            <span className="text-acid uppercase">{o.channel.replace("_", " ")}</span>
                            <span className="text-ivory/50">Day {o.cadence_day}</span>
                            <span className="px-1.5 py-0.5 rounded bg-ivory/10 text-ivory/80 uppercase">
                              {o.status}
                            </span>
                          </div>
                          <button
                            onClick={() => navigator.clipboard.writeText(o.body)}
                            className="text-ivory/50 hover:text-acid flex items-center gap-1"
                          >
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </button>
                        </div>

                        {o.subject && (
                          <div className="text-xs font-mono text-ivory font-medium">
                            Subject: {o.subject}
                          </div>
                        )}
                        <pre className="text-xs font-mono text-ivory/80 whitespace-pre-wrap leading-relaxed bg-[#141414] p-3 rounded-sm border border-ivory/5">
                          {o.body}
                        </pre>

                        <div className="flex flex-wrap gap-2">
                          {o.status === "draft" && (
                            <button
                              onClick={() => handleOutreachAction(o.id, "approve")}
                              disabled={busyOutreachId === o.id}
                              className="px-2.5 py-1 bg-acid/15 border border-acid/40 text-acid text-[11px] font-mono rounded-sm hover:bg-acid/25 flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Approve</span>
                            </button>
                          )}

                          {o.status === "approved" && o.channel === "email" && selected.email && (
                            <button
                              onClick={() => handleOutreachAction(o.id, "send_email")}
                              disabled={busyOutreachId === o.id}
                              className="px-2.5 py-1 bg-acid text-obsidian text-[11px] font-mono font-semibold rounded-sm hover:bg-acid/90 flex items-center gap-1"
                            >
                              <Send className="w-3 h-3" />
                              <span>Send via Resend</span>
                            </button>
                          )}

                          {o.status === "approved" && (
                            <button
                              onClick={() => handleOutreachAction(o.id, "mark_sent")}
                              disabled={busyOutreachId === o.id}
                              className="px-2.5 py-1 border border-ivory/20 text-ivory/80 text-[11px] font-mono rounded-sm hover:border-acid"
                            >
                              Mark Sent Manually
                            </button>
                          )}

                          {o.status === "sent" && !o.replied_at && (
                            <button
                              onClick={() => handleOutreachAction(o.id, "mark_replied")}
                              disabled={busyOutreachId === o.id}
                              className="px-2.5 py-1 border border-emerald-500/30 text-emerald-300 text-[11px] font-mono rounded-sm hover:bg-emerald-500/10"
                            >
                              Mark Replied
                            </button>
                          )}

                          {(o.status === "draft" || o.status === "approved") && (
                            <button
                              onClick={() => handleOutreachAction(o.id, "cancel")}
                              disabled={busyOutreachId === o.id}
                              className="px-2.5 py-1 border border-ivory/10 text-ivory/40 text-[11px] font-mono rounded-sm hover:text-red-300"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Prospect Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-ivory/15 rounded-sm w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-ivory/10 pb-3">
              <h2 className="text-base font-semibold text-ivory">Add Qualified Prospect</h2>
              <button onClick={() => setIsAddOpen(false)} className="text-ivory/50 hover:text-ivory">
                <X className="w-4 h-4" />
              </button>
            </div>

            {addError && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-sm text-xs font-mono text-red-300 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{addError}</span>
              </div>
            )}

            <form onSubmit={handleAddProspect} className="space-y-3 text-xs font-mono">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-ivory/60 mb-1">Business Name *</label>
                  <input
                    required
                    value={form.business_name}
                    onChange={(e) => setForm({ ...form, business_name: e.target.value })}
                    className="w-full px-3 py-2 bg-obsidian border border-ivory/15 rounded-sm text-ivory"
                  />
                </div>
                <div>
                  <label className="block text-ivory/60 mb-1">Website URL (if any)</label>
                  <input
                    value={form.website}
                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                    placeholder="https://example.com"
                    className="w-full px-3 py-2 bg-obsidian border border-ivory/15 rounded-sm text-ivory"
                  />
                </div>
                <div>
                  <label className="block text-ivory/60 mb-1">Country *</label>
                  <input
                    required
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                    placeholder="India, USA, UK, Canada, Australia, UAE"
                    className="w-full px-3 py-2 bg-obsidian border border-ivory/15 rounded-sm text-ivory"
                  />
                </div>
                <div>
                  <label className="block text-ivory/60 mb-1">City</label>
                  <input
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="Chandigarh, Mumbai, London..."
                    className="w-full px-3 py-2 bg-obsidian border border-ivory/15 rounded-sm text-ivory"
                  />
                </div>
                <div>
                  <label className="block text-ivory/60 mb-1">Industry *</label>
                  <input
                    required
                    value={form.industry}
                    onChange={(e) => setForm({ ...form, industry: e.target.value })}
                    placeholder="Clinic, SaaS, E-commerce, Real Estate, Agency..."
                    className="w-full px-3 py-2 bg-obsidian border border-ivory/15 rounded-sm text-ivory"
                  />
                </div>
                <div>
                  <label className="block text-ivory/60 mb-1">Contact Source *</label>
                  <input
                    required
                    value={form.contact_source}
                    onChange={(e) => setForm({ ...form, contact_source: e.target.value })}
                    placeholder="Google Maps, LinkedIn, Instagram, Directory"
                    className="w-full px-3 py-2 bg-obsidian border border-ivory/15 rounded-sm text-ivory"
                  />
                </div>
                <div>
                  <label className="block text-ivory/60 mb-1">Contact Person (if public)</label>
                  <input
                    value={form.contact_person}
                    onChange={(e) => setForm({ ...form, contact_person: e.target.value })}
                    className="w-full px-3 py-2 bg-obsidian border border-ivory/15 rounded-sm text-ivory"
                  />
                </div>
                <div>
                  <label className="block text-ivory/60 mb-1">Business Email (if public)</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2 bg-obsidian border border-ivory/15 rounded-sm text-ivory"
                  />
                </div>
                <div>
                  <label className="block text-ivory/60 mb-1">Website Condition</label>
                  <select
                    value={form.website_condition}
                    onChange={(e) => setForm({ ...form, website_condition: e.target.value })}
                    className="w-full px-3 py-2 bg-obsidian border border-ivory/15 rounded-sm text-ivory"
                  >
                    {WEBSITE_CONDITIONS.map((c) => (
                      <option key={c} value={c}>
                        {c.replace(/_/g, " ")}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-ivory/60 mb-1">Suggested Offscript Service *</label>
                  <select
                    value={form.suggested_service}
                    onChange={(e) => setForm({ ...form, suggested_service: e.target.value })}
                    className="w-full px-3 py-2 bg-obsidian border border-ivory/15 rounded-sm text-ivory"
                  >
                    {OFFSCRIPT_SERVICES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-ivory/60 mb-1">Identified Opportunity (Specific Observation) *</label>
                <textarea
                  required
                  rows={3}
                  value={form.identified_opportunity}
                  onChange={(e) => setForm({ ...form, identified_opportunity: e.target.value })}
                  placeholder="e.g. No mobile booking flow; Google Maps links to an HTTP-only page with broken mobile layout."
                  className="w-full px-3 py-2 bg-obsidian border border-ivory/15 rounded-sm text-ivory"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-4">
                  <select
                    value={form.estimated_fit}
                    onChange={(e) => setForm({ ...form, estimated_fit: e.target.value as "low" | "medium" | "high" })}
                    className="px-2.5 py-1.5 bg-obsidian border border-ivory/15 rounded-sm text-ivory"
                  >
                    <option value="high">Fit: High</option>
                    <option value="medium">Fit: Medium</option>
                    <option value="low">Fit: Low</option>
                  </select>
                  <label className="flex items-center gap-1.5 text-ivory/80 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.is_agency_partner}
                      onChange={(e) => setForm({ ...form, is_agency_partner: e.target.checked })}
                      className="accent-acid"
                    />
                    <span>White-Label Agency Partner</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isAdding}
                  className="px-4 py-2 bg-acid text-obsidian font-semibold rounded-sm hover:bg-acid/90 disabled:opacity-50"
                >
                  {isAdding ? "Saving..." : "Save & Score Prospect"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
