"use client";
import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import type { PortfolioItem, SiteContent } from "@/lib/types";
import { fontPairing, themeVars } from "@/lib/theme";
import Grain from "../ui/Grain";
import Header from "../sections/Header";
import Brands from "../sections/Brands";
import Stats from "../sections/Stats";
import About from "../sections/About";
import Services from "../sections/Services";
import Testimonials from "../sections/Testimonials";
import Contact from "../sections/Contact";
import Footer from "../sections/Footer";
import Cursor from "./Cursor";
import ScrollProgress from "./ScrollProgress";
import HeroV2 from "./HeroV2";
import PortfolioV2 from "./PortfolioV2";
import Ribbon from "./Ribbon";

/** The new, more playful version of the page. Uses the same content as the main page. */
export default function PageClientV2({ site }: { site: SiteContent }) {
  const vars = themeVars(site.theme);
  const fonts = fontPairing(site.theme);

  useEffect(() => {
    const root = document.documentElement;
    Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
    root.dataset.fonts = fonts;
  }, [vars["--bg"], vars["--ink"], vars["--accent"], vars["--soft"], vars["--deep"], fonts]); // eslint-disable-line react-hooks/exhaustive-deps

  const work = ((site.portfolio?.items || []).filter((i) => i && i.show !== false) as PortfolioItem[]);
  const niches = Array.from(new Set(work.map((w) => w.videoType?.trim()).filter(Boolean))) as string[];
  const brandNames = ((site.brands?.items || []).map((b) => b?.name?.trim()).filter(Boolean)) as string[];
  const ribbonWords = ["UGC that converts", ...niches, "Fashion", "Beauty", "Travel"].filter((w, i, a) => a.indexOf(w) === i);

  return (
    <MotionConfig reducedMotion="user">
      <div data-fonts={fonts} style={vars as React.CSSProperties} className="relative min-h-screen overflow-x-clip bg-bg text-ink">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-bg">
          Skip to content
        </a>
        <ScrollProgress />
        <Cursor />
        {site.theme?.showGrain !== false && <Grain />}
        <Header site={site} />
        <main id="main">
          <HeroV2 hero={site.hero} work={work} />
          <Ribbon words={ribbonWords} />
          {site.brands?.enabled !== false && <Brands brands={site.brands} />}
          {site.portfolio?.enabled !== false && <PortfolioV2 portfolio={site.portfolio} />}
          {site.stats?.enabled !== false && <Stats stats={site.stats} />}
          {site.about?.enabled !== false && <About about={site.about} />}
          {site.services?.enabled !== false && <Services services={site.services} />}
          {site.testimonials?.enabled !== false && <Testimonials testimonials={site.testimonials} />}
          {brandNames.length > 0 && <Ribbon words={brandNames} />}
          {site.contact?.enabled !== false && <Contact contact={site.contact} />}
        </main>
        <Footer site={site} />
      </div>
    </MotionConfig>
  );
}
