import type { Metadata, Viewport } from "next";
import "./globals.css";
import { fontVariables } from "./fonts";
import { getSite } from "@/lib/content";
import { fontPairing, themeVars } from "@/lib/theme";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const seo = site.seo;
  const name = site.hero?.name || "UGC Creator";
  const title = seo?.title || `${name} — UGC Creator`;
  const description = seo?.description || "";
  let base: URL | undefined;
  try {
    base = seo?.siteUrl ? new URL(seo.siteUrl) : undefined;
  } catch {
    base = undefined;
  }
  const images = seo?.ogImage ? [{ url: seo.ogImage, width: 1200, height: 630, alt: title }] : undefined;

  return {
    metadataBase: base,
    title,
    description,
    alternates: base ? { canonical: "/" } : undefined,
    openGraph: { type: "website", title, description, siteName: name, images, url: base ? "/" : undefined },
    twitter: { card: "summary_large_image", title, description, images: images?.map((i) => i.url) },
    robots: { index: true, follow: true },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const site = await getSite();
  return { themeColor: site.theme?.backgroundColor || "#F3EDE3", width: "device-width", initialScale: 1 };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const site = await getSite();
  const theme = site.theme;
  return (
    <html lang="en" className={fontVariables} data-fonts={fontPairing(theme)} style={themeVars(theme) as React.CSSProperties}>
      <body className="bg-bg text-ink">{children}</body>
    </html>
  );
}
