import { AcquisitionMarket } from "@/lib/db/supabase";

export const INDIA_CITIES = [
  "Punjab",
  "Chandigarh",
  "Delhi",
  "Mumbai",
  "Bengaluru",
  "Hyderabad",
] as const;

export const INTERNATIONAL_COUNTRIES = [
  "USA",
  "UK",
  "Canada",
  "Australia",
  "UAE",
] as const;

export const OFFSCRIPT_SERVICES = [
  "Website Development",
  "UI/UX Design",
  "E-commerce Development",
  "SEO",
  "AI & Business Automation",
  "Mobile App Development",
  "White-Label Agency Partnership",
] as const;

export const WEBSITE_CONDITIONS = [
  "no_website",
  "outdated",
  "poor_mobile",
  "slow_performance",
  "missing_forms_or_booking",
  "ecommerce_ux_issues",
  "seo_weak",
  "good_needs_automation",
  "unknown",
] as const;

export function normalizeDomain(website?: string | null): string | null {
  if (!website) return null;
  const trimmed = website.trim();
  if (!trimmed) return null;

  try {
    const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const url = new URL(withProto);
    return url.hostname.replace(/^www\./i, "").toLowerCase();
  } catch {
    return trimmed
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/^www\./, "")
      .split("/")[0] || null;
  }
}

export function inferMarket(country: string): AcquisitionMarket {
  const c = country.trim().toLowerCase();
  if (c === "india" || c === "in") {
    return "india";
  }
  return "international";
}

export function defaultCurrencyForMarket(market: AcquisitionMarket): string {
  return market === "india" ? "INR" : "USD";
}

export interface ScoreInput {
  website_condition: string;
  estimated_fit: "low" | "medium" | "high";
  email?: string | null;
  phone?: string | null;
  linkedin_url?: string | null;
  instagram_url?: string | null;
  contact_person?: string | null;
  is_agency_partner?: boolean;
  identified_opportunity?: string | null;
}

/**
 * Deterministic 0-100 lead priority score based on verifiable prospect attributes.
 */
export function calculatePriorityScore(input: ScoreInput): number {
  let score = 20;

  // Project fit weight
  if (input.estimated_fit === "high") score += 30;
  else if (input.estimated_fit === "medium") score += 18;
  else score += 6;

  // Clear website/digital gap weight
  switch (input.website_condition) {
    case "no_website":
    case "outdated":
    case "ecommerce_ux_issues":
      score += 20;
      break;
    case "poor_mobile":
    case "missing_forms_or_booking":
    case "slow_performance":
      score += 16;
      break;
    case "seo_weak":
    case "good_needs_automation":
      score += 14;
      break;
    default:
      score += 6;
  }

  // Reachability weight (verified public contact channels)
  if (input.email) score += 12;
  if (input.linkedin_url || input.instagram_url) score += 6;
  if (input.phone) score += 4;
  if (input.contact_person) score += 4;

  // Specific observation & agency multiplier potential
  if (input.identified_opportunity && input.identified_opportunity.trim().length > 20) {
    score += 4;
  }
  if (input.is_agency_partner) {
    score += 5;
  }

  return Math.max(0, Math.min(100, score));
}

export function computeNextFollowUpDate(cadenceStep: 0 | 3 | 7 | 14, fromDate = new Date()): string | null {
  const daysMap: Record<number, number | null> = {
    0: 3,  // After Day 0 -> Day 3
    3: 4,  // After Day 3 -> Day 7 (+4 days)
    7: 7,  // After Day 7 -> Day 14 (+7 days)
    14: null, // Cadence complete
  };
  const offsetDays = daysMap[cadenceStep];
  if (offsetDays === null || offsetDays === undefined) return null;

  const next = new Date(fromDate);
  next.setDate(next.getDate() + offsetDays);
  return next.toISOString();
}
