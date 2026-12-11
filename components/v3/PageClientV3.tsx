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
import Chime from "./Chime";
import { BODY_FONTS, DEFAULT_FONTS, HEADING_FONTS, NAME_FONTS, pick } from "@/lib/fontChoices";

/** A tiny five-petal sakura blossom used as the cursor dot. */
function Sakura() {
  const petal = "M0,0 C-3.4,-2.6 -3.6,-7 -1.3,-9 L0,-7.6 L1.3,-9 C3.6,-7 3.4,-2.6 0,0 Z";
  return (
    <svg viewBox="-10 -10 20 20" className="sakura-spin h-[22px] w-[22px] drop-shadow-[0_1px_2px_rgba(201,74,107,0.35)]">
      {[0, 72, 144, 216, 288].map((r) => (
        <path key={r} d={petal} transform={`rotate(${r})`} fill="#F7A8BD" stroke="#E07A96" strokeWidth="0.5" />
      ))}
      <circle r="1.9" fill="#C94A6B" />
      <circle r="0.8" fill="#FFF1C9" />
    </svg>
  );
}

/** Third design: pastel sakura, strawberry matcha and pistachio. Same content as the other pages. */
export default function PageClientV3({ site, opening, heroPortrait }: { site: SiteContent; opening?: React.ReactNode; heroPortrait?: React.ReactNode }) {
  // Fonts picked in the editor (Look & feel → ✿ fonts).
  const nameF = pick(NAME_FONTS, site.theme?.nameFont, DEFAULT_FONTS.nameFont);
  const headF = pick(HEADING_FONTS, site.theme?.headingFont, DEFAULT_FONTS.headingFont);
  const bodyF = pick(BODY_FONTS, site.theme?.bodyFont, DEFAULT_FONTS.bodyFont);
  const vars: Record<string, string> = {
    ...V3_VARS,
    "--font-display": `var(${headF.css})`,
    "--font-body": `var(${bodyF.css})`,
    "--font-name": `var(${nameF.css})`,
    "--name-style": nameF.italic ? "italic" : "normal",
    "--name-scale": String(nameF.scale ?? 1),
    "--name-tracking": nameF.italic ? "-0.02em" : "0em",
  };

  useEffect(() => {
    const root = document.documentElement;
    Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
    root.dataset.fonts = "soft";
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const stats = (site.stats?.items || []).filter(Boolean) as StatItem[];
  const ribbon = (site.portfolio?.ribbonWords || []).map((w) => w?.trim()).filter(Boolean) as string[];
  const niches = Array.from(new Set((site.portfolio?.items || []).map((w) => w?.videoType?.trim()).filter(Boolean))) as string[];

  return (
    <MotionConfig reducedMotion="user">
      <div data-fonts="soft" style={vars as React.CSSProperties} className="v3 relative font-sans [font-synthesis:none] min-h-screen overflow-x-clip bg-bg text-ink">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-bg">
          Skip to content
        </a>
        {opening}
        <ScrollProgress />
        <Cursor trail={["✿", "❀", "·"]} burst={["✿", "♡", "❀"]} colors={PETAL_COLOURS} dot={<Sakura />} />
        <Petals />
        <Chime />
        <Header site={site} />
        <main id="main">
          <HeroV3 hero={site.hero} stat={stats[0]} portrait={heroPortrait} />
          {site.brands?.enabled !== false && <Brands brands={site.brands} />}
          {site.portfolio?.enabled !== false && <FilmStrip portfolio={site.portfolio} />}
          <Ribbon words={ribbon.length ? ribbon : ["strawberry matcha", ...niches, "made with love"]} />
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
