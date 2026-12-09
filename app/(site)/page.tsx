import { getSite } from "@/lib/content";
import PageClientV3 from "@/components/v3/PageClientV3";

// Main page: the pastel sakura design. (The first design is kept at /classic.)
// The page is pre-built for speed. Every time you hit Save in the editor,
// Keystatic commits to GitHub and Vercel rebuilds the site automatically (~1 min).
export const dynamic = "force-static";

export default async function Home() {
  const site = await getSite();
  const name = site.hero?.name;
  const c = site.contact;
  const sameAs = [c?.instagram, c?.tiktok, ...(c?.otherLinks || []).map((l) => l?.url)].filter(Boolean);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name,
    jobTitle: "UGC Creator",
    url: site.seo?.siteUrl || undefined,
    sameAs,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageClientV3 site={site} />
    </>
  );
}
