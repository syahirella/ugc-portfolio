import { getSite } from "@/lib/content";
import PageClient from "@/components/PageClient";

// The page is pre-built for speed. Every time you hit Save in the editor,
// Tina commits to GitHub and Vercel rebuilds the site automatically (~1 min).
export const dynamic = "force-static";

export default async function Home() {
  const site = await getSite();
  const name = site.data.site.hero?.name;
  const c = site.data.site.contact;
  const sameAs = [c?.instagram, c?.tiktok, ...(c?.otherLinks || []).map((l) => l?.url)].filter(Boolean);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name,
    jobTitle: "UGC Creator",
    url: site.data.site.seo?.siteUrl || undefined,
    sameAs,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageClient {...site} />
    </>
  );
}
