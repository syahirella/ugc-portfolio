import type { Metadata } from "next";
import { getSite } from "@/lib/content";
import PageClient from "@/components/PageClient";

// The first design, kept here for reference. Hidden from Google.
export const dynamic = "force-static";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function ClassicDesign() {
  const site = await getSite();
  return <PageClient site={site} />;
}
