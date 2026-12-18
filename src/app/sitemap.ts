import { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/constants";
import { PROJECTS } from "@/content/projects";
import { DEDICATED_SERVICE_PAGES } from "@/content/servicePages";

const LAST_MODIFIED = "2026-12-18T00:00:00.000Z";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/work",
    "/services",
    "/packages",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
  ].map((route) => ({
    url: `${SITE_CONFIG.url}${route}`,
    lastModified: LAST_MODIFIED,
    changeFrequency:
      route.startsWith("/privacy") || route.startsWith("/terms")
        ? ("monthly" as const)
        : ("weekly" as const),
    priority:
      route === ""
        ? 1.0
        : route.startsWith("/privacy") || route.startsWith("/terms")
          ? 0.5
          : 0.8,
  }));

  const serviceRoutes = DEDICATED_SERVICE_PAGES.map((s) => ({
    url: `${SITE_CONFIG.url}/services/${s.slug}`,
    lastModified: LAST_MODIFIED,
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  const projectRoutes = PROJECTS.map((p) => ({
    url: `${SITE_CONFIG.url}/work/${p.slug}`,
    lastModified: LAST_MODIFIED,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...routes, ...serviceRoutes, ...projectRoutes];
}
