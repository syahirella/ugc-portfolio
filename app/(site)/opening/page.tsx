import type { Metadata } from "next";
import { getSite } from "@/lib/content";
import PageClientV3 from "@/components/v3/PageClientV3";
import PetalNameOpening from "@/components/v4/PetalNameOpening";

// Preview: the main portfolio with a sakura petal opening. Hidden from Google.
export const dynamic = "force-static";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function WithOpening() {
  const site = await getSite();
  return <PageClientV3 site={site} opening={<PetalNameOpening name={site.hero?.name || "Welcome"} line="content & UGC creator ✿" />} />;
}
