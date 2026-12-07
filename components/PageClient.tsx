"use client";
import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { useTina } from "tinacms/dist/react";
import type { SiteResult } from "@/lib/content";
import { fontPairing, themeVars } from "@/lib/theme";
import Grain from "./ui/Grain";
import Header from "./sections/Header";
import Hero from "./sections/Hero";
import Brands from "./sections/Brands";
import Portfolio from "./sections/Portfolio";
import Stats from "./sections/Stats";
import About from "./sections/About";
import Services from "./sections/Services";
import Testimonials from "./sections/Testimonials";
import Contact from "./sections/Contact";
import Footer from "./sections/Footer";

export default function PageClient(props: SiteResult) {
  // useTina makes the page update live while you type in /admin.
  const { data } = useTina(props);
  const site = data.site;
  const vars = themeVars(site.theme);
  const fonts = fontPairing(site.theme);

  // Keep the page edges (overscroll, browser UI) in sync with live colour edits.
  useEffect(() => {
    const root = document.documentElement;
    Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
    root.dataset.fonts = fonts;
  }, [vars["--bg"], vars["--ink"], vars["--accent"], fonts]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <MotionConfig reducedMotion="user">
      <div data-fonts={fonts} style={vars as React.CSSProperties} className="relative min-h-screen overflow-x-clip bg-bg text-ink">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-bg">
          Skip to content
        </a>
        {site.theme?.showGrain !== false && <Grain />}
        <Header site={site} />
        <main id="main">
          <Hero hero={site.hero} />
          {site.brands?.enabled !== false && <Brands brands={site.brands} />}
          {site.portfolio?.enabled !== false && <Portfolio portfolio={site.portfolio} />}
          {site.stats?.enabled !== false && <Stats stats={site.stats} />}
          {site.about?.enabled !== false && <About about={site.about} />}
          {site.services?.enabled !== false && <Services services={site.services} />}
          {site.testimonials?.enabled !== false && <Testimonials testimonials={site.testimonials} />}
          {site.contact?.enabled !== false && <Contact contact={site.contact} />}
        </main>
        <Footer site={site} />
      </div>
    </MotionConfig>
  );
}
