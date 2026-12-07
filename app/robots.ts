import type { MetadataRoute } from "next";
import { getSite } from "@/lib/content";

export const dynamic = "force-static";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { data } = await getSite();
  const url = data.site.seo?.siteUrl?.replace(/\/$/, "");
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/admin" },
    sitemap: url ? `${url}/sitemap.xml` : undefined,
  };
}
