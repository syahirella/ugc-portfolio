import type { Metadata } from "next";
import { getSite } from "@/lib/content";
import PageClientV3 from "@/components/v3/PageClientV3";
import BigPetalOpening from "@/components/v4/BigPetalOpening";
import LookAtYou from "@/components/v5/LookAtYou";

// Copy of the main page with the "made you look" section: she follows the
// visitor's cursor (or finger) using the frames in public/uploads/look.
// Hidden from Google until you decide to make it your main page.
export const dynamic = "force-static";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function LookPage() {
  const site = await getSite();
  return <PageClientV3 site={site} opening={<BigPetalOpening />} afterHero={<LookAtYou />} />;
}
