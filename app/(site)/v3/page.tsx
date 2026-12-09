import type { Metadata } from "next";
import { getSite } from "@/lib/content";
import PageClientV3 from "@/components/v3/PageClientV3";

// Third design preview (pastel sakura · strawberry matcha · pistachio).
// Same content as the main page; hidden from Google while it's a preview.
export const dynamic = "force-static";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function ThirdDesign() {
  const site = await getSite();
  return <PageClientV3 site={site} />;
}
