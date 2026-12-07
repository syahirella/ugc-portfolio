import type { MetadataRoute } from "next";
import { getSite } from "@/lib/content";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { data } = await getSite();
  const url = data.site.seo?.siteUrl?.replace(/\/$/, "") || "https://example.com";
  return [{ url, lastModified: new Date(), changeFrequency: "weekly", priority: 1 }];
}
