import { ProjectArchitectureBlueprint } from "./architectureTypes";

export const PROJECT_ARCHITECTURES: Record<string, ProjectArchitectureBlueprint> = {
  zenithflow: {
    slug: "zenithflow",
    projectTitle: "ZenithFlow",
    flowTitle: "TENANT-ISOLATED SAAS & BILLING FLOW",
    verificationLabel: "RLS & WEBHOOK VERIFIED",
    stages: [
      {
        id: "ui",
        stage: "01",
        title: "Velocity & Habit UI",
        shortTitle: "VELOCITY & HABIT UI",
        tech: "Next.js / React",
        responsibility:
          "Modular dashboard rendering real-time habit completion metrics and sprint velocity boards.",
        icon: "chart",
        outgoingLabel: "Session token",
      },
      {
        id: "auth",
        stage: "02",
        title: "Auth & Session Guard",
        shortTitle: "AUTH & SESSION",
        tech: "Supabase Auth",
        responsibility:
          "User onboarding, session validation, and authenticated workspace context.",
        icon: "shield",
        outgoingLabel: "HMAC webhook",
      },
      {
        id: "webhook",
        stage: "03",
        title: "Subscription Webhook Engine",
        shortTitle: "WEBHOOK ENGINE",
        tech: "Razorpay / Next.js",
        responsibility:
          "Verifies Razorpay HMAC-SHA256 signatures and processes subscription events idempotently.",
        icon: "webhook",
        outgoingLabel: "RLS write",
      },
      {
        id: "db",
        stage: "04",
        title: "Tenant-Isolated Data Core",
        shortTitle: "POSTGRESQL + RLS",
        tech: "PostgreSQL / RLS",
        responsibility:
          "Enforces PostgreSQL Row Level Security policies guaranteeing strict workspace isolation.",
        icon: "database",
      },
    ],
  },

  "vesta-ai": {
    slug: "vesta-ai",
    projectTitle: "Vesta AI",
    flowTitle: "MULTI-AGENT RESEARCH & CITATION FLOW",
    verificationLabel: "CITATION HARNESS VERIFIED",
    stages: [
      {
        id: "ingest",
        stage: "01",
        title: "SEC Filing Ingestion",
        shortTitle: "10-K / 10-Q INGEST",
        tech: "Python / XBRL",
        responsibility:
          "Parses 10-K/10-Q HTML/XBRL disclosures and earnings call transcripts into structured records.",
        icon: "document",
        outgoingLabel: "Table & text split",
      },
      {
        id: "parse-rag",
        stage: "02",
        title: "Tabular & Vector Indexing",
        shortTitle: "TABULAR + VECTOR RAG",
        tech: "Pandas / Vector RAG",
        responsibility:
          "Preserves financial table row-column coordinates while indexing risk text into vector chunks.",
        icon: "layers",
        outgoingLabel: "Stateful graph",
      },
      {
        id: "agents",
        stage: "03",
        title: "Multi-Agent Orchestrator",
        shortTitle: "AGENT ORCHESTRATOR",
        tech: "FastAPI / LangGraph",
        responsibility:
          "Coordinates Extractor, Financial Modeling, and Auditor agents with stateful checkpointing.",
        icon: "cpu",
        outgoingLabel: "Claim audit",
      },
      {
        id: "verify",
        stage: "04",
        title: "Citation Verification",
        shortTitle: "CITATION HARNESS",
        tech: "Pydantic / Python",
        responsibility:
          "Validates every synthesized figure against exact filing chunks and rejects uncited claims.",
        icon: "check",
      },
    ],
  },

  campusiq: {
    slug: "campusiq",
    projectTitle: "CampusIQ",
    flowTitle: "ATOMIC CONCURRENCY & ANALYTICS FLOW",
    verificationLabel: "CONCURRENCY VERIFIED",
    stages: [
      {
        id: "portal",
        stage: "01",
        title: "Campus Event Portal",
        shortTitle: "CAMPUS PORTAL",
        tech: "Next.js / Tailwind",
        responsibility:
          "Student registration and campus administrator interface for schedules and capacity tracking.",
        icon: "terminal",
        outgoingLabel: "JWT ingress",
      },
      {
        id: "rbac",
        stage: "02",
        title: "Role-Based Access Matrix",
        shortTitle: "ACCESS MATRIX",
        tech: "JWT / TypeScript",
        responsibility:
          "Granular token-based authorization separating student attendees and faculty administrators.",
        icon: "shield",
        outgoingLabel: "Atomic lock",
      },
      {
        id: "concurrency",
        stage: "03",
        title: "Atomic Concurrency Controller",
        shortTitle: "CONCURRENCY GUARD",
        tech: "Node.js / MongoDB",
        responsibility:
          "Conditional MongoDB session writes preventing auditorium overbooking under concurrent load.",
        icon: "database",
        outgoingLabel: "Indexed query",
      },
      {
        id: "analytics",
        stage: "04",
        title: "Aggregated Analytics",
        shortTitle: "ANALYTICS PIPELINE",
        tech: "MongoDB Aggregation",
        responsibility:
          "Compound-indexed aggregation pipelines computing attendance and facility utilization metrics.",
        icon: "chart",
      },
    ],
  },

  "auto-care-on-wheels": {
    slug: "auto-care-on-wheels",
    projectTitle: "Auto Care On Wheels",
    flowTitle: "BOOKING, PERSISTENCE & DISPATCH FLOW",
    verificationLabel: "LIVE COMMERCIAL SYSTEM",
    stages: [
      {
        id: "booking-ui",
        stage: "01",
        title: "Customer Booking UI",
        shortTitle: "BOOKING INTERFACE",
        tech: "React 18 / Vite",
        responsibility:
          "Mobile-first scheduling canvas collecting vehicle specs, service type, and preferred slots.",
        icon: "calendar",
        outgoingLabel: "Slot query",
      },
      {
        id: "api",
        stage: "02",
        title: "Availability & Booking API",
        shortTitle: "BOOKING API",
        tech: "Node / Express",
        responsibility:
          "Validates incoming requests, checks technician slot availability, and enforces booking rules.",
        icon: "terminal",
        outgoingLabel: "Typed write",
      },
      {
        id: "prisma",
        stage: "03",
        title: "Prisma Persistence Layer",
        shortTitle: "PRISMA ORM",
        tech: "Prisma ORM",
        responsibility:
          "Enforces strict relational schema integrity across customers, vehicles, and appointments.",
        icon: "layers",
        outgoingLabel: "SQL commit",
      },
      {
        id: "mysql",
        stage: "04",
        title: "MySQL Database",
        shortTitle: "MYSQL STORAGE",
        tech: "MySQL",
        responsibility:
          "Transactional persistence for service reservations, vehicle records, and job states.",
        icon: "database",
        outgoingLabel: "Job alert",
      },
      {
        id: "dispatch",
        stage: "05",
        title: "Admin Dispatch Portal",
        shortTitle: "DISPATCH PORTAL",
        tech: "React / Hostinger",
        responsibility:
          "Administrative portal for reviewing, confirming, rescheduling, and dispatching mechanics.",
        icon: "cpu",
      },
    ],
  },

  "star-computer-center": {
    slug: "star-computer-center",
    projectTitle: "Star Computer Center",
    flowTitle: "INTERACTIVE SYSTEM FLOW",
    verificationLabel: "VERIFIED",
    stages: [
      {
        id: "interface",
        stage: "01",
        title: "Student Interface & Catalog",
        shortTitle: "STUDENT INTERFACE",
        tech: "React / Tailwind",
        responsibility:
          "Student-facing interface, interactive course catalog presentation, and mobile-first user interaction.",
        icon: "book",
        outgoingLabel: "Student interaction",
      },
      {
        id: "syllabus",
        stage: "02",
        title: "Syllabus Content",
        shortTitle: "SYLLABUS CONTENT",
        tech: "Modular React / JSON",
        responsibility:
          "Structured curriculum modules presenting weekly topics, practical labs, and certification details.",
        icon: "document",
        outgoingLabel: "Input validation",
      },
      {
        id: "inquiry",
        stage: "03",
        title: "Inquiry Submission",
        shortTitle: "INQUIRY SUBMISSION",
        tech: "Input Validation",
        responsibility:
          "Course-referenced admission inquiry capture with client and server-side input validation.",
        icon: "send",
        outgoingLabel: "REST request",
      },
      {
        id: "backend",
        stage: "04",
        title: "Backend API",
        shortTitle: "BACKEND API",
        tech: "Node / Express",
        responsibility:
          "Inquiry submission handling, backend request processing, and admissions record routing.",
        icon: "cpu",
      },
    ],
  },
};

export function getProjectArchitecture(
  slug: string
): ProjectArchitectureBlueprint | undefined {
  return PROJECT_ARCHITECTURES[slug];
}
