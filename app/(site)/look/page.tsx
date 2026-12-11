import type { Metadata } from "next";
import { getSite } from "@/lib/content";
import PageClientV3 from "@/components/v3/PageClientV3";
import BigPetalOpening from "@/components/v4/BigPetalOpening";
import HeroPortrait from "@/components/v5/HeroPortrait";

// Copy of the main page where she sits in the hero and her eyes follow the
// visitor's cursor (frames in public/uploads/look-cutout).
// Hidden from Google until you decide to make it your main page.
export const dynamic = "force-static";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function LookPage() {
  const site = await getSite();
  return <PageClientV3 site={site} opening={<BigPetalOpening />} heroPortrait={<HeroPortrait name={site.hero?.name} />} />;
}
