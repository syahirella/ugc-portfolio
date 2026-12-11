import "server-only";
import { cache } from "react";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { createReader } from "@keystatic/core/reader";
import keystaticConfig from "@/keystatic.config";
import type { SiteContent } from "./types";

/**
 * Reads all website content from the files in content/site/.
 * Those files are what you edit at /admin. Every Save commits them to GitHub
 * and Vercel rebuilds the site automatically.
 */
export const getSite = cache(async (): Promise<SiteContent> => {
  const reader = createReader(process.cwd(), keystaticConfig);
  const s = reader.singletons;
  const [theme, seo, hero, brands, portfolio, stats, about, services, testimonials, contact, footer, sakura] = await Promise.all([
    s.theme.read(),
    s.seo.read(),
    s.hero.read(),
    s.brands.read(),
    s.portfolio.read(),
    s.stats.read(),
    s.about.read(),
    s.services.read(),
    s.testimonials.read(),
    s.contact.read(),
    s.footer.read(),
    s.sakura.read(),
  ]);
  const site = { theme, seo, hero, brands, portfolio, stats, about, services, testimonials, contact, footer, sakura };
  return withFingerprints(site) as SiteContent;
});

/**
 * Keystatic names uploads after their slot (e.g. items/1/video.mp4), so a replaced
 * video keeps the same address. Adding a short fingerprint of the file (?v=ab12cd34)
 * gives every new upload a fresh address, so nobody sees a cached old version.
 */
function withFingerprints<T>(value: T): T {
  // Videos picked in the editor are stored as "public/uploads/…"; the website address is "/uploads/…".
  if (typeof value === "string" && value.startsWith("public/uploads/")) {
    value = value.slice("public".length) as T;
  }
  if (typeof value === "string" && value.startsWith("/uploads/")) {
    try {
      const file = readFileSync(path.join(process.cwd(), "public", value));
      return `${value}?v=${createHash("sha1").update(file).digest("hex").slice(0, 8)}` as T;
    } catch {
      return value;
    }
  }
  if (Array.isArray(value)) return value.map(withFingerprints) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, withFingerprints(v)])) as T;
  }
  return value;
}
