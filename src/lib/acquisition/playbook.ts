export interface ServicePricingGuide {
  service: string;
  indiaRange: string;
  internationalRange: string;
  estimatedTimeline: string;
  idealFor: string;
  coreDeliverables: string[];
  exclusions: string[];
}

export const SERVICE_PRICING_GUIDES: ServicePricingGuide[] = [
  {
    service: "Website Development (Launch)",
    indiaRange: "₹25,000 – ₹60,000 (estimate; confirm on scope)",
    internationalRange: "$1,500 – $3,500 USD (estimate; confirm on scope)",
    estimatedTimeline: "2–3 weeks",
    idealFor: "Local businesses, clinics, restaurants, real estate, consultants",
    coreDeliverables: [
      "Custom responsive design (mobile-first)",
      "Up to 5–7 conversion-focused pages",
      "Inquiry form + WhatsApp/Calendly booking integration",
      "Technical SEO basics (meta, sitemap, schema, speed)",
    ],
    exclusions: ["Paid stock media licenses", "Ongoing ad spend", "Custom backend portals"],
  },
  {
    service: "UI/UX Design & Custom Web App (Scale)",
    indiaRange: "₹65,000 – ₹1,80,000 (estimate; confirm on scope)",
    internationalRange: "$3,500 – $9,000 USD (estimate; confirm on scope)",
    estimatedTimeline: "4–7 weeks",
    idealFor: "SaaS startups, funded founders, B2B platforms",
    coreDeliverables: [
      "Design system & interactive Figma prototypes",
      "Next.js + TypeScript full-stack build",
      "Auth, database, and third-party API integrations",
      "Performance & accessibility QA",
    ],
    exclusions: ["Third-party SaaS/hosting subscriptions", "Post-launch feature retainers"],
  },
  {
    service: "E-commerce Development",
    indiaRange: "₹45,000 – ₹1,40,000 (estimate; confirm on scope)",
    internationalRange: "$2,500 – $7,500 USD (estimate; confirm on scope)",
    estimatedTimeline: "3–6 weeks",
    idealFor: "D2C brands, retail stores upgrading checkout & mobile UX",
    coreDeliverables: [
      "Conversion-optimized storefront & mobile cart UX",
      "Payment gateway (Razorpay/Stripe) & shipping setup",
      "Product filtering, SEO & speed optimization",
    ],
    exclusions: ["Product photography", "ERP warehouse hardware"],
  },
  {
    service: "AI & Business Automation",
    indiaRange: "₹40,000 – ₹1,50,000 (estimate; confirm on scope)",
    internationalRange: "$2,000 – $8,000 USD (estimate; confirm on scope)",
    estimatedTimeline: "2–5 weeks",
    idealFor: "Teams drowning in manual lead intake, support, or reporting",
    coreDeliverables: [
      "Scoped AI agent / RAG knowledge assistant or workflow automation",
      "CRM / email / WhatsApp webhook integrations",
      "Guardrails, logging, and fallback handling",
    ],
    exclusions: ["Ongoing LLM API token usage billed at cost"],
  },
  {
    service: "SEO & Growth Retainer",
    indiaRange: "₹15,000 – ₹35,000 / month (estimate)",
    internationalRange: "$800 – $2,000 USD / month (estimate)",
    estimatedTimeline: "Monthly (3-month minimum recommended)",
    idealFor: "Clinics, real estate, B2B services, e-commerce",
    coreDeliverables: [
      "Technical SEO fixes & Core Web Vitals tuning",
      "Local/service landing page optimization",
      "Monthly transparent ranking & conversion report",
    ],
    exclusions: ["Paid backlink schemes", "Ad media budget"],
  },
  {
    service: "Mobile App Development",
    indiaRange: "₹1,20,000 – ₹3,50,000+ (estimate; confirm on scope)",
    internationalRange: "$6,000 – $18,000+ USD (estimate; confirm on scope)",
    estimatedTimeline: "6–12 weeks",
    idealFor: "Startups & service businesses needing iOS/Android apps",
    coreDeliverables: [
      "Cross-platform iOS/Android app + API backend",
      "Push notifications, auth, and store submission support",
    ],
    exclusions: ["Apple/Google developer account fees"],
  },
];

export const DISCOVERY_CALL_QUESTIONS = [
  "What prompted you to look into improving your website/software/automation right now?",
  "What does a successful outcome look like 90 days after launch (leads, bookings, time saved)?",
  "Who is your ideal customer and how do they currently find and book/buy from you?",
  "What is working well today that we must preserve, and what is frustrating your team or users?",
  "Do you have a target launch window or upcoming campaign/event driving the timeline?",
  "Have you allocated a rough budget range for this project so we can scope the highest-ROI path?",
  "Who else is involved in reviewing and approving the final scope and proposal?",
];

export const QUALIFICATION_CHECKLIST = [
  "Clear business pain or growth bottleneck identified",
  "Decision-maker or direct champion is accessible",
  "Realistic timeline (not 'needed yesterday' without scope flexibility)",
  "Budget aligns with India (₹) or International ($) project tier",
  "Technical scope fits OFFSCRIPT core capabilities",
];

export const OBJECTION_HANDLING_SCRIPTS = [
  {
    objection: "\"Your quote is higher than a local freelancer / template agency.\"",
    response:
      "Totally fair to compare. Templates are cheaper upfront, but usually cost more in lost mobile conversions, slow speed, and rebuilds 6 months later. At OFFSCRIPT, we engineer custom, fast, maintainable systems tied directly to your inquiry/revenue flow — or we can phase the scope so you start with the highest-ROI pages first.",
  },
  {
    objection: "\"We need to think about it / talk to my partner.\"",
    response:
      "Of course. To make that conversation easy, I can send a 1-page scope summary with exact deliverables, timeline, and phased options. When would be a good day to check back in — Thursday or Monday?",
  },
  {
    objection: "\"Can you guarantee #1 Google rankings or X leads?\"",
    response:
      "No honest engineer guarantees rankings or ad outcomes because search algorithms and market demand aren't controlled by any agency. What we do guarantee is clean technical architecture, fast load times, clear conversion UX, and measurable tracking from day one.",
  },
  {
    objection: "\"We already have a website, we just want small tweaks.\"",
    response:
      "Got it — let's check whether targeted UX/speed fixes on your current stack will move the needle, or if the underlying platform is holding you back. I'll be candid after a 10-minute look.",
  },
];

export const CLOSING_AND_ONBOARDING = {
  closingMessage:
    "Based on our call, I've prepared your scoped proposal in our portal with clear milestones, exclusions, and timeline. Once you review and accept it there, we'll issue the advance invoice and lock your kickoff slot for [Day/Date]. Any questions on the scope before we kick off?",
  onboardingChecklist: [
    "Proposal accepted in OFFSCRIPT Client Proposal Portal",
    "Advance invoice issued & payment confirmed",
    "Project created in CRM with milestones & client portal link shared",
    "Collect brand assets, domain/hosting access, and primary point of contact",
    "Run 30-minute Kickoff & confirm Week 1 deliverable date",
  ],
};

export const AGENCY_PARTNERSHIP_KIT = {
  positioning:
    "OFFSCRIPT Studio acts as your invisible, senior engineering bench — delivering custom websites, Next.js/SaaS builds, e-commerce, and AI automation on time, under NDA, with clean handoff.",
  targetPartners: [
    "Branding & Identity Studios (design-heavy, no in-house dev)",
    "Performance Marketing & SEO Agencies (need fast landing pages & CRO)",
    "Independent Consultants & Fractional CMOs",
    "PR & Content Agencies with web/automation client requests",
  ],
  whiteLabelPackages: [
    {
      name: "White-Label Sprint Site",
      turnaround: "2–3 weeks",
      scope: "Figma-to-Next.js/Web build, responsive QA, SEO basics, staging link",
      model: "Fixed project rate (15–25% partner margin built-in)",
    },
    {
      name: "White-Label Web App / SaaS Pod",
      turnaround: "4–8 weeks",
      scope: "Full-stack React/Next.js + Supabase/API build, weekly staging demos",
      model: "Milestone-based or monthly dedicated capacity",
    },
    {
      name: "White-Label AI & Automation",
      turnaround: "2–4 weeks",
      scope: "Custom chatbots, RAG assistants, CRM/webhook workflows",
      model: "Fixed-scope build + optional maintenance",
    },
  ],
};
