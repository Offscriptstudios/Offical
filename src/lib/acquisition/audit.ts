import net from "net";
import { ProspectAuditSnapshot } from "@/lib/db/supabase";

/**
 * Blocks SSRF attempts against private, loopback, or link-local IP ranges.
 */
function isPrivateOrBlockedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === "localhost" ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal") ||
    lower === "0.0.0.0"
  ) {
    return true;
  }

  if (net.isIP(lower)) {
    if (
      lower.startsWith("127.") ||
      lower.startsWith("10.") ||
      lower.startsWith("192.168.") ||
      lower.startsWith("169.254.") ||
      lower === "::1" ||
      lower.startsWith("fc") ||
      lower.startsWith("fd") ||
      lower.startsWith("fe80:")
    ) {
      return true;
    }
    if (lower.startsWith("172.")) {
      const second = parseInt(lower.split(".")[1] || "0", 10);
      if (second >= 16 && second <= 31) return true;
    }
  }

  return false;
}

/**
 * Runs a lightweight, non-fabricated HTTP & HTML inspection on a public prospect website.
 * Any metric that cannot be directly verified is explicitly listed under `unavailable_metrics`.
 */
export async function runLightweightWebsiteAudit(params: {
  website: string | null;
  businessName: string;
  suggestedService: string;
}): Promise<ProspectAuditSnapshot> {
  const now = new Date().toISOString();
  const unavailable: string[] = [
    "Core Web Vitals (LCP/CLS/INP) — requires Lighthouse/CrUX run",
    "Organic search rankings & domain authority — requires Search Console / SEO tool",
    "Actual conversion rate & analytics — private to business",
  ];

  if (!params.website || !params.website.trim()) {
    return {
      audited_at: now,
      target_url: "None",
      reachable: false,
      http_status: null,
      https_enabled: null,
      response_time_ms: null,
      has_viewport_meta: null,
      title: null,
      meta_description: null,
      h1_count: null,
      has_canonical: null,
      has_contact_form_or_link: null,
      has_booking_link: null,
      working_well: ["Business has an active offline/directory presence."],
      needs_improvement: [
        "No dedicated website URL is recorded for this business.",
        "Prospects searching online cannot verify services, pricing, or book directly.",
      ],
      business_opportunity:
        "Establish a fast, mobile-first conversion website with clear service positioning and direct inquiry/booking capture.",
      recommended_service: params.suggestedService || "Website Development",
      specific_recommendations: [
        "Launch a high-contrast, mobile-responsive landing & service website.",
        "Add a structured inquiry/quote form and WhatsApp/Calendly booking CTA.",
        "Implement local SEO schema, Google Business Profile linkage, and clear service pages.",
      ],
      unavailable_metrics: [
        "All live website metrics unavailable (no website URL provided).",
      ],
    };
  }

  let normalizedUrl = params.website.trim();
  if (!/^https?:\/\//i.test(normalizedUrl)) {
    normalizedUrl = `https://${normalizedUrl}`;
  }

  let parsed: URL;
  try {
    parsed = new URL(normalizedUrl);
  } catch {
    return {
      audited_at: now,
      target_url: normalizedUrl,
      reachable: false,
      http_status: null,
      https_enabled: null,
      response_time_ms: null,
      has_viewport_meta: null,
      title: null,
      meta_description: null,
      h1_count: null,
      has_canonical: null,
      has_contact_form_or_link: null,
      has_booking_link: null,
      working_well: [],
      needs_improvement: ["Recorded website URL is malformed and could not be parsed."],
      business_opportunity: "Verify the correct public domain or establish a clean web presence.",
      recommended_service: params.suggestedService || "Website Development",
      specific_recommendations: ["Verify domain DNS and SSL configuration."],
      unavailable_metrics: ["All live website metrics unavailable (invalid URL)."],
    };
  }

  if (isPrivateOrBlockedHost(parsed.hostname)) {
    return {
      audited_at: now,
      target_url: normalizedUrl,
      reachable: false,
      http_status: null,
      https_enabled: null,
      response_time_ms: null,
      has_viewport_meta: null,
      title: null,
      meta_description: null,
      h1_count: null,
      has_canonical: null,
      has_contact_form_or_link: null,
      has_booking_link: null,
      working_well: [],
      needs_improvement: ["Host blocked by SSRF safety policy."],
      business_opportunity: "Audit only public external business domains.",
      recommended_service: params.suggestedService,
      specific_recommendations: [],
      unavailable_metrics: ["Blocked internal/private host."],
    };
  }

  const start = Date.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(parsed.toString(), {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "OffscriptAuditBot/1.0 (+https://offscript.param20h.me)",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    clearTimeout(timeout);

    const responseTimeMs = Date.now() - start;
    const finalUrl = res.url || parsed.toString();
    const httpsEnabled = finalUrl.startsWith("https://");
    const html = (await res.text()).slice(0, 250_000);

    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? titleMatch[1].replace(/\s+/g, " ").trim().slice(0, 160) : null;

    const metaDescMatch =
      html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
    const metaDescription = metaDescMatch ? metaDescMatch[1].trim().slice(0, 240) : null;

    const hasViewportMeta = /<meta[^>]+name=["']viewport["']/i.test(html);
    const h1Matches = html.match(/<h1\b[^>]*>/gi);
    const h1Count = h1Matches ? h1Matches.length : 0;
    const hasCanonical = /<link[^>]+rel=["']canonical["']/i.test(html);
    const hasContactFormOrLink =
      /<form\b/i.test(html) || /mailto:|tel:|contact|inquire|get-in-touch/i.test(html);
    const hasBookingLink =
      /calendly|cal\.com|book-a-call|schedule|appointment|reserve|booking/i.test(html);

    const workingWell: string[] = [];
    const needsImprovement: string[] = [];
    const recs: string[] = [];

    if (res.ok) {
      workingWell.push(`Website responds with HTTP ${res.status} (${responseTimeMs}ms).`);
    } else {
      needsImprovement.push(`Website returned non-200 HTTP status (${res.status}).`);
    }

    if (httpsEnabled) {
      workingWell.push("HTTPS/SSL is active.");
    } else {
      needsImprovement.push("Site is not enforcing HTTPS.");
      recs.push("Enforce HTTPS with automatic SSL redirect to protect trust and SEO.");
    }

    if (hasViewportMeta) {
      workingWell.push("Mobile viewport meta tag is present.");
    } else {
      needsImprovement.push("Missing mobile viewport meta tag — likely poor mobile scaling.");
      recs.push("Implement responsive mobile-first layout and viewport configuration.");
    }

    if (title && title.length >= 10) {
      workingWell.push(`Page title is set ("${title.slice(0, 60)}${title.length > 60 ? "..." : ""}").`);
    } else {
      needsImprovement.push("Page <title> is missing or too short for search clarity.");
      recs.push("Write a clear, keyword-aligned <title> tag for primary service & location.");
    }

    if (!metaDescription) {
      needsImprovement.push("Meta description is missing.");
      recs.push("Add a compelling meta description with a clear value proposition and CTA.");
    } else {
      workingWell.push("Meta description is present.");
    }

    if (h1Count === 0) {
      needsImprovement.push("No <h1> heading detected on the homepage.");
      recs.push("Add a single, clear <h1> headline communicating who you help and the outcome.");
    } else if (h1Count > 1) {
      needsImprovement.push(`Multiple <h1> tags detected (${h1Count}), which weakens semantic hierarchy.`);
      recs.push("Consolidate to one primary <h1> per page for clean accessibility and SEO.");
    } else {
      workingWell.push("Single semantic <h1> heading detected.");
    }

    if (!hasCanonical) {
      needsImprovement.push("No canonical link tag detected.");
    }

    if (!hasContactFormOrLink) {
      needsImprovement.push("No obvious contact form or inquiry link detected in initial HTML.");
      recs.push("Add a visible above-the-fold CTA and a low-friction inquiry form.");
    } else {
      workingWell.push("Contact/inquiry pathway detected.");
    }

    if (!hasBookingLink) {
      needsImprovement.push("No direct booking/appointment scheduling link detected.");
      recs.push("Integrate a direct booking/scheduling flow to capture high-intent visitors.");
    } else {
      workingWell.push("Booking/appointment link detected.");
    }

    if (responseTimeMs > 1800) {
      needsImprovement.push(`Initial HTML response took ${responseTimeMs}ms (elevated TTFB).`);
      recs.push("Optimize server caching, asset delivery, and Core Web Vitals.");
    }

    return {
      audited_at: now,
      target_url: finalUrl,
      reachable: res.ok,
      http_status: res.status,
      https_enabled: httpsEnabled,
      response_time_ms: responseTimeMs,
      has_viewport_meta: hasViewportMeta,
      title,
      meta_description: metaDescription,
      h1_count: h1Count,
      has_canonical: hasCanonical,
      has_contact_form_or_link: hasContactFormOrLink,
      has_booking_link: hasBookingLink,
      working_well: workingWell,
      needs_improvement: needsImprovement,
      business_opportunity:
        needsImprovement.length > 0
          ? `${params.businessName} has ${needsImprovement.length} verifiable conversion/technical gaps that can be resolved to improve lead capture and credibility.`
          : `${params.businessName} has solid technical basics; opportunity lies in conversion UX, automation, or growth optimization.`,
      recommended_service: params.suggestedService,
      specific_recommendations:
        recs.length > 0
          ? recs
          : ["Conduct a manual UX & funnel walkthrough to identify conversion bottlenecks."],
      unavailable_metrics: unavailable,
    };
  } catch (err) {
    clearTimeout(timeout);
    const msg = err instanceof Error ? err.message : "Request timed out or failed";
    return {
      audited_at: now,
      target_url: normalizedUrl,
      reachable: false,
      http_status: null,
      https_enabled: parsed.protocol === "https:",
      response_time_ms: null,
      has_viewport_meta: null,
      title: null,
      meta_description: null,
      h1_count: null,
      has_canonical: null,
      has_contact_form_or_link: null,
      has_booking_link: null,
      working_well: [],
      needs_improvement: [`Website could not be fetched (${msg}).`],
      business_opportunity:
        "Verify whether the site is down, blocking automated requests, or experiencing reliability issues.",
      recommended_service: params.suggestedService,
      specific_recommendations: [
        "Manually inspect the website in a browser before sending outreach.",
      ],
      unavailable_metrics: [
        "Live HTML/speed metrics unavailable (fetch failed or blocked).",
      ],
    };
  }
}
