import React from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckSquare,
  Handshake,
  MessageSquare,
  PhoneCall,
  ArrowRight,
} from "lucide-react";
import {
  AGENCY_PARTNERSHIP_KIT,
  CLOSING_AND_ONBOARDING,
  DISCOVERY_CALL_QUESTIONS,
  OBJECTION_HANDLING_SCRIPTS,
  QUALIFICATION_CHECKLIST,
  SERVICE_PRICING_GUIDES,
} from "@/lib/acquisition/playbook";

export default function AcquisitionPlaybookPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-ivory/10 pb-5">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-widest text-acid">
            Sales Conversion & White-Label Partnerships
          </div>
          <h1 className="text-2xl font-semibold text-ivory mt-1">
            Sales Playbook & Agency Partnership Kit
          </h1>
          <p className="text-xs font-mono text-ivory/50 mt-1">
            Discovery scripts, India (INR) & International (USD) pricing guides, objection handling, and white-label packages.
          </p>
        </div>

        <Link
          href="/private/proposals/new"
          className="px-4 py-2 bg-acid text-obsidian text-xs font-mono font-semibold rounded-sm hover:bg-acid/90 flex items-center gap-1.5 self-start"
        >
          <span>Create Proposal in CRM</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Discovery Call & Qualification */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-[#141414] border border-ivory/10 rounded-sm p-5 space-y-3">
          <div className="flex items-center gap-2">
            <PhoneCall className="w-4 h-4 text-acid" />
            <h2 className="text-sm font-semibold text-ivory">Discovery Call Questions</h2>
          </div>
          <ol className="list-decimal pl-5 space-y-2 text-xs font-mono text-ivory/80 leading-relaxed">
            {DISCOVERY_CALL_QUESTIONS.map((q, i) => (
              <li key={i}>{q}</li>
            ))}
          </ol>
        </section>

        <section className="bg-[#141414] border border-ivory/10 rounded-sm p-5 space-y-4">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <CheckSquare className="w-4 h-4 text-acid" />
              <h2 className="text-sm font-semibold text-ivory">Client Qualification Checklist</h2>
            </div>
            <ul className="space-y-2 text-xs font-mono text-ivory/80">
              {QUALIFICATION_CHECKLIST.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-acid">[ ]</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-4 border-t border-ivory/10">
            <h3 className="text-xs font-mono uppercase tracking-widest text-acid mb-2">
              Closing Message & Onboarding
            </h3>
            <p className="text-xs font-mono text-ivory/80 bg-obsidian p-3 rounded-sm border border-ivory/10 leading-relaxed">
              {CLOSING_AND_ONBOARDING.closingMessage}
            </p>
            <ul className="mt-3 space-y-1 text-xs font-mono text-ivory/65">
              {CLOSING_AND_ONBOARDING.onboardingChecklist.map((step, i) => (
                <li key={i}>• {step}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* Pricing & Scope Guide (India vs International) */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-acid" />
          <h2 className="text-sm font-semibold text-ivory">
            Service Scope & Pricing Suggestions (Estimates — Confirm Per Scope)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SERVICE_PRICING_GUIDES.map((g) => (
            <div
              key={g.service}
              className="p-4 bg-[#141414] border border-ivory/10 rounded-sm space-y-3 text-xs font-mono"
            >
              <div className="text-sm font-semibold text-ivory font-sans">{g.service}</div>
              <div className="space-y-1 bg-obsidian p-2.5 rounded-sm border border-ivory/10">
                <div className="text-acid">India: {g.indiaRange}</div>
                <div className="text-ivory/85">Intl: {g.internationalRange}</div>
                <div className="text-ivory/50">Est. Timeline: {g.estimatedTimeline}</div>
              </div>
              <div className="text-ivory/60">Ideal for: {g.idealFor}</div>
              <div>
                <div className="text-ivory/80 font-semibold mb-1">Deliverables:</div>
                <ul className="list-disc pl-4 space-y-0.5 text-ivory/65">
                  {g.coreDeliverables.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              </div>
              <div className="text-[11px] text-ivory/45 border-t border-ivory/5 pt-2">
                Exclusions: {g.exclusions.join(", ")}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Objection Handling */}
      <section className="bg-[#141414] border border-ivory/10 rounded-sm p-5 space-y-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-acid" />
          <h2 className="text-sm font-semibold text-ivory">Objection-Handling Scripts</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {OBJECTION_HANDLING_SCRIPTS.map((o, i) => (
            <div key={i} className="p-3.5 bg-obsidian border border-ivory/10 rounded-sm space-y-2 text-xs font-mono">
              <div className="text-acid font-semibold">{o.objection}</div>
              <p className="text-ivory/75 leading-relaxed">{o.response}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Agency White-Label Partnership Kit */}
      <section className="bg-[#141414] border border-acid/25 rounded-sm p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Handshake className="w-4 h-4 text-acid" />
            <h2 className="text-sm font-semibold text-ivory">
              White-Label Agency Partnership Program
            </h2>
          </div>
          <Link
            href="/private/acquisition/prospects"
            className="text-xs font-mono text-acid hover:underline"
          >
            Filter Agency Partners in Prospects →
          </Link>
        </div>

        <p className="text-xs font-mono text-ivory/80 leading-relaxed bg-obsidian p-3 rounded-sm border border-ivory/10">
          {AGENCY_PARTNERSHIP_KIT.positioning}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {AGENCY_PARTNERSHIP_KIT.whiteLabelPackages.map((pkg) => (
            <div key={pkg.name} className="p-3.5 bg-obsidian border border-ivory/10 rounded-sm text-xs font-mono space-y-1.5">
              <div className="text-acid font-semibold">{pkg.name}</div>
              <div className="text-ivory/50">Turnaround: {pkg.turnaround}</div>
              <p className="text-ivory/75">{pkg.scope}</p>
              <div className="text-ivory/50 pt-1 border-t border-ivory/5">{pkg.model}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
