import type { Metadata } from "next";
import { getSite } from "@/lib/content";
import LuxePage from "@/components/luxe/LuxePage";

// "Clean girl" luxe edition of the portfolio, using the same content as the main page.
// Hidden from Google until you decide to make it your main page.
export const dynamic = "force-static";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function Luxe() {
  const site = await getSite();
  return <LuxePage site={site} />;
}
