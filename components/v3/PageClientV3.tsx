"use client";
import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import type { SiteContent, StatItem } from "@/lib/types";
import Header from "../sections/Header";
import Brands from "../sections/Brands";
import Testimonials from "../sections/Testimonials";
import Contact from "../sections/Contact";
import Footer from "../sections/Footer";
import Cursor from "../v2/Cursor";
import ScrollProgress from "../v2/ScrollProgress";
import Ribbon from "../v2/Ribbon";
import { PETAL_COLOURS, V3_VARS } from "./palette";
import Petals from "./Petals";
import HeroV3 from "./HeroV3";
import FilmStrip from "./FilmStrip";
import Bubbles from "./Bubbles";
import Polaroid from "./Polaroid";
import Menu from "./Menu";
import Wave from "./Wave";

/** Third design: pastel sakura, strawberry matcha and pistachio. Same content as the other pages. */
export default function PageClientV3({ site }: { site: SiteContent }) {
  useEffect(() => {
    const root = document.documentElement;
    Object.entries(V3_VARS).forEach(([k, v]) => root.style.setProperty(k, v));
    root.dataset.fonts = "soft";
  }, []);

  const stats = (site.stats?.items || []).filter(Boolean) as StatItem[];
  const niches = Array.from(new Set((site.portfolio?.items || []).map((w) => w?.videoType?.trim()).filter(Boolean))) as string[];

  return (
    <MotionConfig reducedMotion="user">
      <div data-fonts="soft" style={V3_VARS as React.CSSProperties} className="v3 relative min-h-screen overflow-x-clip bg-bg text-ink">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-bg">
          Skip to content
        </a>
        <ScrollProgress />
        <Cursor trail={["✿", "❀", "·"]} burst={["✿", "♡", "❀"]} colors={PETAL_COLOURS} />
        <Petals />
        <Header site={site} />
        <main id="main">
          <HeroV3 hero={site.hero} stat={stats[0]} />
          {site.brands?.enabled !== false && <Brands brands={site.brands} />}
          {site.portfolio?.enabled !== false && <FilmStrip portfolio={site.portfolio} />}
          <Ribbon words={["strawberry matcha", ...niches, "made with love"]} />
          {site.stats?.enabled !== false && <Bubbles stats={site.stats} />}
          {site.about?.enabled !== false && (
            <>
              <Wave fill="rgb(var(--pista) / 0.45)" />
              <Polaroid about={site.about} />
              <Wave fill="rgb(var(--pista) / 0.45)" flip />
            </>
          )}
          {site.services?.enabled !== false && <Menu services={site.services} />}
          {site.testimonials?.enabled !== false && <Testimonials testimonials={site.testimonials} />}
          {site.contact?.enabled !== false && (
            <div className="bg-gradient-to-b from-bg via-soft/60 to-[rgb(var(--pista)/0.5)]">
              <Contact contact={site.contact} />
            </div>
          )}
        </main>
        <Footer site={site} />
      </div>
    </MotionConfig>
  );
}
