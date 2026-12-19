import { AcquisitionProspectRecord, OutreachChannel } from "@/lib/db/supabase";

export const OUTREACH_TEMPLATE_TYPES = [
  { id: "no_website", label: "No Website" },
  { id: "outdated_website", label: "Outdated Website" },
  { id: "website_redesign", label: "Website Redesign" },
  { id: "ecommerce_improvement", label: "E-commerce Improvement" },
  { id: "seo_opportunities", label: "SEO Opportunities" },
  { id: "ai_automation", label: "AI & Business Automation" },
  { id: "mobile_app_development", label: "Mobile App Development" },
  { id: "white_label_agency", label: "White-Label Agency Partnership" },
] as const;

export type OutreachTemplateType = (typeof OUTREACH_TEMPLATE_TYPES)[number]["id"];

export function inferTemplateType(prospect: AcquisitionProspectRecord): OutreachTemplateType {
  if (prospect.is_agency_partner) return "white_label_agency";
  if (prospect.website_condition === "no_website") return "no_website";
  if (prospect.website_condition === "outdated") return "outdated_website";
  if (prospect.website_condition === "ecommerce_ux_issues") return "ecommerce_improvement";
  if (prospect.website_condition === "seo_weak") return "seo_opportunities";
  if (prospect.website_condition === "good_needs_automation") return "ai_automation";
  const svc = prospect.suggested_service.toLowerCase();
  if (svc.includes("mobile")) return "mobile_app_development";
  if (svc.includes("e-commerce") || svc.includes("ecommerce")) return "ecommerce_improvement";
  if (svc.includes("seo")) return "seo_opportunities";
  if (svc.includes("ai") || svc.includes("automation")) return "ai_automation";
  if (svc.includes("white-label") || svc.includes("agency")) return "white_label_agency";
  return "website_redesign";
}

function getGreeting(prospect: AcquisitionProspectRecord): string {
  if (prospect.contact_person && prospect.contact_person.trim()) {
    const firstName = prospect.contact_person.trim().split(/\s+/)[0];
    return `Hi ${firstName},`;
  }
  return `Hi ${prospect.business_name} team,`;
}

function getSpecificObservation(prospect: AcquisitionProspectRecord): string {
  if (prospect.audit_data && prospect.audit_data.needs_improvement.length > 0) {
    return prospect.audit_data.needs_improvement[0];
  }
  return prospect.identified_opportunity;
}

function getImprovementAngle(templateType: OutreachTemplateType, prospect: AcquisitionProspectRecord): string {
  const isIndia = prospect.market === "india";
  switch (templateType) {
    case "no_website":
      return isIndia
        ? "A fast, mobile-first website with direct WhatsApp and inquiry capture lets local customers verify your work and reach out in seconds."
        : "A clean, conversion-focused website with direct booking and clear service positioning turns searchers into qualified inquiries.";
    case "outdated_website":
      return "Modernizing the layout, mobile responsiveness, and inquiry flow can immediately lift trust and reduce bounce rates from mobile visitors.";
    case "website_redesign":
      return "Refining the visual hierarchy, page speed, and above-the-fold CTA makes it obvious what you do and how prospects can book a call.";
    case "ecommerce_improvement":
      return "Streamlining mobile product discovery, cart clarity, and checkout speed typically recovers drop-offs without increasing ad spend.";
    case "seo_opportunities":
      return "Fixing technical SEO foundations (headings, metadata, canonicals, and local intent pages) helps capture high-intent searchers organically.";
    case "ai_automation":
      return "Automating lead qualification, inquiry routing, and follow-up workflows with custom AI agents saves hours every week and speeds up response times.";
    case "mobile_app_development":
      return "A focused, reliable mobile app (or customer-facing web app) can turn repeat interactions into a frictionless retention channel.";
    case "white_label_agency":
      return "Having a reliable engineering partner behind your brand lets your agency take on custom websites, SaaS builds, and AI automation without adding fixed payroll.";
  }
}

export function generatePersonalizedOutreach(params: {
  prospect: AcquisitionProspectRecord;
  channel: OutreachChannel;
  templateType: OutreachTemplateType;
  cadenceDay: 0 | 3 | 7 | 14;
}): { subject: string | null; body: string } {
  const { prospect, channel, templateType, cadenceDay } = params;
  const greeting = getGreeting(prospect);
  const observation = getSpecificObservation(prospect);
  const improvement = getImprovementAngle(templateType, prospect);
  const location = [prospect.city, prospect.country].filter(Boolean).join(", ");
  const isIndia = prospect.market === "india";

  const signOff = isIndia
    ? `Best,\nParam\nOFFSCRIPT Studio — offscript.param20h.me`
    : `Best regards,\nParam\nOFFSCRIPT Studio — https://offscript.param20h.me`;

  // Cadence Day 3, 7, 14 follow-ups
  if (cadenceDay === 3) {
    const subject = channel === "email" ? `Quick follow-up — ${prospect.business_name}` : null;
    const body = `${greeting}

Following up briefly on my note about ${prospect.business_name}.

I took another look at ${prospect.website || "your online presence"} (${observation.replace(/\.$/, "")}), and I'd be glad to send over a 3-point teardown specific to ${prospect.industry} — no call required.

Worth sharing?

${signOff}`;
    return { subject, body };
  }

  if (cadenceDay === 7) {
    const subject = channel === "email" ? `3-minute idea for ${prospect.business_name}` : null;
    const body = `${greeting}

Wanted to share one practical angle for ${prospect.business_name}: ${improvement}

At OFFSCRIPT Studio, we engineer websites, custom software, and AI workflows for ${isIndia ? "growing businesses across India" : "teams in " + prospect.country}. If improving ${prospect.suggested_service.toLowerCase()} is on your roadmap this quarter, happy to share a scoped roadmap and rough timeline.

If not the right time, no worries at all.

${signOff}`;
    return { subject, body };
  }

  if (cadenceDay === 14) {
    const subject = channel === "email" ? `Closing the loop — ${prospect.business_name}` : null;
    const body = `${greeting}

Last note from me so I don't clutter your inbox. If ${prospect.business_name} ever needs an engineering partner for ${prospect.suggested_service.toLowerCase()}, feel free to reply here anytime.

Wishing you a strong quarter ahead.

${signOff}`;
    return { subject, body };
  }

  // Day 0 Initial Outreach by Channel
  if (channel === "linkedin_connect") {
    return {
      subject: null,
      body: `${greeting} Came across ${prospect.business_name}${location ? ` in ${location}` : ""}. Noticed ${observation.charAt(0).toLowerCase() + observation.slice(1).replace(/\.$/, "")}. Would love to connect — I run OFFSCRIPT Studio (web, UI/UX & AI engineering).`,
    };
  }

  if (channel === "linkedin_followup") {
    return {
      subject: null,
      body: `${greeting} Thanks for connecting! Looking at ${prospect.business_name}, I noticed: ${observation}

${improvement}

If you're open to it, I can send a brief 3-point audit for ${prospect.business_name} — no pitch, just actionable notes.`,
    };
  }

  if (channel === "instagram") {
    return {
      subject: null,
      body: `${greeting} Love what you're building at ${prospect.business_name}${location ? ` (${location})` : ""}. Quick observation: ${observation}

${improvement}

We're OFFSCRIPT Studio — we build high-converting sites & automation for ${prospect.industry} brands. Happy to share 2–3 quick fixes if you're open to it!`,
    };
  }

  if (channel === "whatsapp") {
    return {
      subject: null,
      body: `${greeting} This is Param from OFFSCRIPT Studio. I was looking at ${prospect.business_name} (${location || prospect.country}) and noticed: ${observation}

${improvement}

Would you be open to a quick 10-minute chat or a short written breakdown this week?`,
    };
  }

  // Default: Cold Email (Day 0)
  const subject =
    templateType === "white_label_agency"
      ? `White-label dev capacity for ${prospect.business_name}`
      : `Quick observation on ${prospect.business_name}`;

  const body = `${greeting}

I was researching ${prospect.industry} businesses${location ? ` in ${location}` : ""} and came across ${prospect.business_name}.

One specific thing stood out: ${observation}

${improvement}

I run OFFSCRIPT Studio — we engineer websites, UI/UX, e-commerce, and AI automation with clean code and zero bloat.

If you'd find it useful, I can put together a short, specific 3-point improvement brief for ${prospect.business_name}. Would you like me to send that over?

${signOff}
offscript@param20h.me`;

  return { subject, body };
}
