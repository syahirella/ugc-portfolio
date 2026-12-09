import type { Metadata } from "next";
import { getSite } from "@/lib/content";
import PageClientV2 from "@/components/v2/PageClientV2";

// Preview of the new design. Same content as the main page; hidden from Google
// until you decide to make it your main page.
export const dynamic = "force-static";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function NewDesign() {
  const site = await getSite();
  return <PageClientV2 site={site} />;
}
