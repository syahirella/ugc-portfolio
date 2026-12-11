import type { Metadata } from "next";
import { getSite } from "@/lib/content";
import SakuraPage from "@/components/sakura/SakuraPage";

// "The Sakura Edit" — an interactive creative journal, using the same content as the main page.
// Hidden from Google until you decide to make it your main page.
export const dynamic = "force-static";
export const metadata: Metadata = {
  title: "The Sakura Edit — An Interactive Creative Journal by Syahirella",
  description: "Singapore-based UGC & lifestyle content creator. Your brand, through my creative lens.",
  robots: { index: false, follow: false },
};

export default async function Sakura() {
  const site = await getSite();
  return <SakuraPage site={site} />;
}
