"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { MotionConfig } from "framer-motion";
import type { PortfolioItem, SiteContent } from "@/lib/types";
import Smooth from "../luxe/Smooth";
import { sakuraFonts } from "./fonts";
import Loader from "./Loader";
import Petals from "./Petals";
import Cursor from "./Cursor";
import Nav from "./Nav";
import SoundPlayer from "./Sound";
import PlayerProvider from "./Player";
import Hero, { type Photo } from "./Hero";
import Brands from "./Brands";
import Stats from "./Stats";
import Archive from "./Archive";
import Cases from "./Cases";
import About from "./About";
import Difference from "./Difference";
import LoveNotes from "./LoveNotes";
import Menu from "./Menu";
import Process from "./Process";
import Contact from "./Contact";
import Footer from "./Footer";

/** The page colour glides between sections (each section names its colour in data-bg). */
function Backdrop() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const secs = Array.from(document.querySelectorAll<HTMLElement>("[data-bg]"));
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) if (e.isIntersecting && ref.current) ref.current.style.backgroundColor = (e.target as HTMLElement).dataset.bg || "";
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    secs.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);
  return <div ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-0 bg-sk-ivory transition-colors duration-[1100ms] ease-out" />;
}

/** A soft white flash across the page when the camera fires. */
function Flash() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const on = () => ref.current?.animate([{ opacity: 0.55 }, { opacity: 0 }], { duration: 650, easing: "ease-out" });
    window.addEventListener("sk:flash", on);
    return () => window.removeEventListener("sk:flash", on);
  }, []);
  return <div ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[90] bg-white opacity-0" />;
}

export default function SakuraPage({ site }: { site: SiteContent }) {
  const name = site.hero?.name || "Syahirella";
  const [ready, setReady] = useState(false);
  const done = useCallback(() => setReady(true), []);
  const items = (site.portfolio?.items || []).filter((i) => i && i.show !== false && i.video) as PortfolioItem[];

  // real photos for the camera's prints — never altered, just framed
  const photos: Photo[] = [];
  if (site.about?.photo) photos.push({ src: site.about.photo, caption: site.about.photoCaption || "hello ♡", alt: site.about.photoAlt || `${name}, portrait` });
  if (site.hero?.poster) photos.push({ src: site.hero.poster, caption: "summer in Japan ✿", alt: site.hero.videoDescription || "A still from the showreel" });
  for (const it of items) if (it.poster) photos.push({ src: it.poster, caption: it.brand ? `with ${it.brand} ♡` : "on set ♡", alt: `A still from “${it.title}”` });
  const posters = [site.hero?.poster, ...items.map((i) => i.poster)].filter(Boolean) as string[];

  return (
    <MotionConfig reducedMotion="user">
      <div className={`${sakuraFonts} sk relative min-h-screen overflow-x-clip font-sksans text-sk-choco antialiased`}>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-sk-cherry focus:px-5 focus:py-3 focus:text-sk-ivory">
          Skip to content
        </a>
        <Smooth />
        <Backdrop />
        <Loader name={name} onDone={done} />
        <Petals />
        <Cursor />
        <Nav name={name} />
        <PlayerProvider items={items}>
          <main id="main" className="relative z-[2]">
            <Hero site={site} photos={photos} ready={ready} />
            {site.brands?.enabled !== false && <Brands brands={site.brands} items={items} />}
            {site.stats?.enabled !== false && <Stats stats={site.stats} />}
            {site.portfolio?.enabled !== false && items.length > 0 && <Archive portfolio={site.portfolio} items={items} />}
            {site.portfolio?.enabled !== false && <Cases items={items} />}
            {site.about?.enabled !== false && <About about={site.about} name={name} />}
            <Difference sakura={site.sakura} />
            <LoveNotes testimonials={site.testimonials} />
            {site.services?.enabled !== false && <Menu services={site.services} sakura={site.sakura} />}
            <Process sakura={site.sakura} posters={posters} />
            {site.contact?.enabled !== false && <Contact contact={site.contact} name={name} />}
          </main>
          <div className="relative z-[2]">
            <Footer site={site} />
          </div>
        </PlayerProvider>
        <Flash />
        <SoundPlayer track={site.sakura?.musicTrack} title={site.sakura?.musicTitle} />
      </div>
    </MotionConfig>
  );
}
