export interface ServiceCapabilityBlock {
  title: string;
  description: string;
}

export interface ServicePageData {
  slug:
    | "website-development"
    | "custom-software-development"
    | "ai-development"
    | "business-automation";
  badge: string;
  serviceName: string;
  seoTitle: string;
  metaDescription: string;
  h1: string;
  intro: string;
  whoItIsFor: string;
  problemSolved: string;
  capabilities: ServiceCapabilityBlock[];
  deliverables: string[];
  techStack: string[];
  relevantProjects: { title: string; slug: string; summary: string }[];
  recommendedPackage: { name: string; href: string };
}

export const DEDICATED_SERVICE_PAGES: ServicePageData[] = [
  {
    slug: "website-development",
    badge: "WEBSITE DEVELOPMENT & DESIGN",
    serviceName: "Website Development",
    seoTitle: "Website Development Company & Custom Web Design",
    metaDescription:
      "OFFSCRIPT Studio builds fast, responsive business websites, landing pages, and conversion-focused web platforms engineered with Next.js and TypeScript.",
    h1: "Website Development Built for Speed, Clarity, and Conversion.",
    intro:
      "Your website is often the first technical proof a prospective client inspects. We design and engineer responsive business websites, product landing pages, and custom web platforms that load fast, communicate clearly, and convert visitors into qualified inquiries.",
    whoItIsFor:
      "Startups launching a flagship presence, growing service businesses replacing dated templates, and founders who need a fast, maintainable codebase they fully own.",
    problemSolved:
      "Slow page-builder themes, generic layouts, weak mobile ergonomics, and unclear messaging quietly cost businesses qualified leads before a conversation even starts.",
    capabilities: [
      {
        title: "Business Websites & Digital Flagships",
        description:
          "Art-directed, custom-coded multi-page websites tailored to your brand positioning—never recycled SaaS templates.",
      },
      {
        title: "High-Converting Landing Pages",
        description:
          "Focused product and campaign pages with clear visual hierarchy, fast load times, and friction-free inquiry paths.",
      },
      {
        title: "Responsive Architecture (320px to 4K)",
        description:
          "Mobile-first layouts engineered and verified across smartphones, tablets, laptops, and desktop viewports with zero horizontal overflow.",
      },
      {
        title: "Website Redesigns & Technical Migration",
        description:
          "Upgrade legacy or sluggish sites to modern Next.js App Router while preserving URL equity, canonical tags, and Core Web Vitals.",
      },
      {
        title: "Performance, Accessibility & SEO Foundations",
        description:
          "Semantic HTML, optimized fonts, clean metadata, sitemap/robots configuration, and WCAG AA contrast targets built in from day one.",
      },
      {
        title: "Inquiry & Conversion Engineering",
        description:
          "Validated contact forms, spam protection, transactional email alerts, and calendar booking flows so leads never get lost.",
      },
    ],
    deliverables: [
      "Custom Next.js + TypeScript production codebase",
      "Responsive design system with Tailwind CSS tokens",
      "Canonical SEO metadata, sitemap.xml, and robots.txt",
      "Validated inquiry form + transactional email routing",
      "Vercel edge deployment and clean repository handover",
    ],
    techStack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Vercel"],
    relevantProjects: [
      {
        title: "Auto Care On Wheels",
        slug: "auto-care-on-wheels",
        summary: "Commercial automotive service website with live booking and dispatch workflow.",
      },
      {
        title: "Star Computer Center",
        slug: "star-computer-center",
        summary: "Educational institute website featuring structured course catalogs and inquiry intake.",
      },
    ],
    recommendedPackage: { name: "Launch Package", href: "/packages#launch" },
  },
  {
    slug: "custom-software-development",
    badge: "CUSTOM SOFTWARE & SAAS ENGINEERING",
    serviceName: "Custom Software Development",
    seoTitle: "Custom Software & Web Application Development",
    metaDescription:
      "Bespoke business applications, internal management systems, custom CRMs, dashboards, SaaS products, and API integrations engineered by OFFSCRIPT Studio.",
    h1: "Custom Software Development for Real Operational Workflows.",
    intro:
      "When off-the-shelf tools force your team into manual workarounds and fragmented spreadsheets, custom software gives you an exact operational fit. We architect full-stack web applications, internal platforms, and multi-tenant SaaS products built on clean relational schemas.",
    whoItIsFor:
      "Businesses outgrowing spreadsheets or rigid SaaS seats, operations teams needing unified internal portals, and founders building scalable SaaS products.",
    problemSolved:
      "Disconnected tools, per-user licensing bloat, data silos across departments, and brittle software that breaks under concurrent usage.",
    capabilities: [
      {
        title: "Custom Business Applications & Portals",
        description:
          "Role-based web applications tailored to your exact approval flows, client portals, and internal team operations.",
      },
      {
        title: "Internal Management Systems & Custom CRMs",
        description:
          "Unified lead intake, client directories, proposal builders, invoicing, and project tracking without redundant SaaS subscriptions.",
      },
      {
        title: "Operational Dashboards & Reporting",
        description:
          "Real-time KPI views, status tracking, and structured CSV exports backed by authoritative PostgreSQL queries.",
      },
      {
        title: "SaaS Product Engineering",
        description:
          "Multi-tenant architecture with Row Level Security (RLS), authentication, subscription webhooks, and usage-ready data models.",
      },
      {
        title: "API Integrations & Data Pipelines",
        description:
          "Connect payment gateways, transactional email providers, storage buckets, and external services with strict validation.",
      },
      {
        title: "Maintainable, Strictly Typed Codebases",
        description:
          "TypeScript strict mode, Zod runtime schemas, and clear modular boundaries so future features ship safely.",
      },
    ],
    deliverables: [
      "Relational PostgreSQL schema & migrations",
      "Authenticated API routes with role-based access control",
      "Responsive admin/client dashboards and workflows",
      "Automated PDF, billing, or reporting pipelines where scoped",
      "Full source ownership and deployment documentation",
    ],
    techStack: ["Next.js", "TypeScript", "PostgreSQL", "Supabase", "Prisma", "Node.js"],
    relevantProjects: [
      {
        title: "ZenithFlow",
        slug: "zenithflow",
        summary: "Multi-tenant SaaS platform with Supabase Auth, RLS isolation, and Razorpay webhooks.",
      },
      {
        title: "CampusIQ",
        slug: "campusiq",
        summary: "Role-based resource management system with ACID-safe booking concurrency.",
      },
    ],
    recommendedPackage: { name: "Scale & Custom Engineering", href: "/packages#scale" },
  },
  {
    slug: "ai-development",
    badge: "AI APPLICATION DEVELOPMENT",
    serviceName: "AI Development",
    seoTitle: "AI Application Development & LLM Integration Services",
    metaDescription:
      "Production AI-powered applications, LLM integrations, RAG pipelines, and practical AI agents engineered with deterministic guardrails by OFFSCRIPT Studio.",
    h1: "AI Application Development Grounded in Reliability.",
    intro:
      "Useful AI software goes far beyond wrapping a chat box around an API key. We build AI-powered applications, retrieval-augmented generation (RAG) systems, and structured agent workflows designed for verifiable outputs and real operational utility.",
    whoItIsFor:
      "Product teams adding practical AI capabilities to existing software and businesses automating research, document analysis, or knowledge retrieval.",
    problemSolved:
      "Unreliable prompt wrappers, hallucinated answers without citations, unpredictable JSON outputs, and AI prototypes that fail outside controlled demos.",
    capabilities: [
      {
        title: "AI-Powered Web Applications",
        description:
          "End-to-end interfaces pairing streaming or structured LLM responses with clean user controls and persistence.",
      },
      {
        title: "LLM Integrations & Structured Extraction",
        description:
          "Schema-validated extraction, classification, and summarization integrated directly into your existing backend.",
      },
      {
        title: "Verifiable RAG & Document Search",
        description:
          "Vector indexing and hybrid retrieval pipelines that ground model answers in your actual documents with source citations.",
      },
      {
        title: "Multi-Step AI Agents & Tool Calling",
        description:
          "Deterministic state workflows where agents invoke validated tools, check boundaries, and surface reviewable outputs.",
      },
      {
        title: "Practical Automation Use Cases",
        description:
          "Triage incoming briefs, draft structured summaries, classify records, and assist analysts without removing human oversight.",
      },
    ],
    deliverables: [
      "Production LLM / RAG backend service or API layer",
      "Vector storage and document chunking/indexing pipeline",
      "Strict Zod/Pydantic output validation and fallback handling",
      "Prompt, latency, and error-boundary instrumentation",
    ],
    techStack: ["Python", "FastAPI", "TypeScript", "pgvector", "LangGraph", "OpenAI / Claude API"],
    relevantProjects: [
      {
        title: "Vesta AI",
        slug: "vesta-ai",
        summary: "Multi-agent research architecture with hybrid RAG and ground-truth citation verification.",
      },
    ],
    recommendedPackage: { name: "Intelligence Package", href: "/packages#intelligence" },
  },
  {
    slug: "business-automation",
    badge: "BUSINESS PROCESS AUTOMATION",
    serviceName: "Business Automation",
    seoTitle: "Business Process Automation & Workflow Integration",
    metaDescription:
      "Eliminate manual work with custom business process automation, internal tools, webhook pipelines, and API integrations from OFFSCRIPT Studio.",
    h1: "Business Automation That Eliminates Manual Bottlenecks.",
    intro:
      "Growing teams lose hours every week copying data between forms, spreadsheets, PDFs, payment gateways, and email. We engineer reliable automation pipelines and internal tools that connect your systems cleanly.",
    whoItIsFor:
      "Founders, agencies, and operations teams handling repetitive intake, invoicing, notifications, reporting, or cross-platform data syncing.",
    problemSolved:
      "Human copy-paste errors, delayed client responses, fragile no-code zaps that silently fail, and manual document generation.",
    capabilities: [
      {
        title: "Repetitive Workflow Automation",
        description:
          "Automate multi-step intake, status transitions, notifications, and follow-ups with explicit audit trails.",
      },
      {
        title: "Internal Operations Tools",
        description:
          "Purpose-built admin dashboards that replace scattered spreadsheets with validated forms and single-click actions.",
      },
      {
        title: "Automated Document & PDF Pipelines",
        description:
          "Generate branded proposals, invoices, and reports dynamically from structured database records.",
      },
      {
        title: "Webhook & API Integrations",
        description:
          "Signature-verified webhooks, idempotent event handlers, and reliable sync across payments, email, and storage.",
      },
      {
        title: "Data Processing & Validation",
        description:
          "Sanitize, transform, and route incoming records with rate limiting, retry handling, and failure alerts.",
      },
    ],
    deliverables: [
      "Event-driven API & webhook automation handlers",
      "Transactional email and notification workflows",
      "Automated PDF or CSV export pipelines",
      "Rate-limiting, error logging, and retry safeguards",
    ],
    techStack: ["TypeScript", "Next.js API Routes", "PostgreSQL", "Upstash Redis", "Resend"],
    relevantProjects: [
      {
        title: "Auto Care On Wheels",
        slug: "auto-care-on-wheels",
        summary: "Automated customer booking availability checks and backend dispatch workflows.",
      },
      {
        title: "ZenithFlow",
        slug: "zenithflow",
        summary: "Automated Razorpay webhook processing and subscription entitlement provisioning.",
      },
    ],
    recommendedPackage: { name: "Scale & Intelligence", href: "/packages#scale" },
  },
];

export function getServicePageBySlug(slug: string): ServicePageData | undefined {
  return DEDICATED_SERVICE_PAGES.find((s) => s.slug === slug);
}
