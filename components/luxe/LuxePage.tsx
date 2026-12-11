"use client";
import { MotionConfig } from "framer-motion";
import type { SiteContent } from "@/lib/types";
import { luxeFonts } from "./fonts";
import Smooth from "./Smooth";
import Cursor from "./Cursor";
import Intro from "./Intro";
import Nav from "./Nav";
import Hero from "./Hero";
import Brands from "./Brands";
import Statement from "./Statement";
import Folder from "./Folder";
import About from "./About";
import Services from "./Services";
import Contact from "./Contact";
import Footer from "./Footer";

/** "Clean girl" luxe edition of the portfolio — same content as the main page. */
export default function LuxePage({ site }: { site: SiteContent }) {
  const name = site.hero?.name || "Your Name";
  const niches = (site.hero?.eyebrow?.split("·")[1] || "Fashion, Beauty, Lifestyle & Travel").replace("&", ",").split(",").map((s) => s.trim()).filter(Boolean);
  return (
    <MotionConfig reducedMotion="user">
      <div className={`${luxeFonts} lx relative min-h-screen overflow-x-clip bg-lx-ivory font-lxsans text-lx-espresso antialiased selection:bg-lx-rose/50`}>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-lx-espresso focus:px-5 focus:py-3 focus:text-lx-ivory">
          Skip to content
        </a>
        <Smooth />
        <Intro name={name} />
        <Cursor />
        <Nav name={name} />
        <main id="main">
          <Hero site={site} delay={0.3} />
          {site.brands?.enabled !== false && <Brands brands={site.brands} />}
          <Statement site={site} />
          {site.portfolio?.enabled !== false && <Folder portfolio={site.portfolio} niches={niches} />}
          {site.about?.enabled !== false && <About about={site.about} />}
          {site.services?.enabled !== false && <Services services={site.services} />}
          {site.contact?.enabled !== false && <Contact contact={site.contact} />}
        </main>
        <Footer site={site} />
        <div aria-hidden className="lx-grain pointer-events-none fixed inset-0 z-[80] opacity-[0.05] mix-blend-multiply" />
      </div>
    </MotionConfig>
  );
}
