"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import type { PortfolioItem, SiteContent } from "@/lib/types";
import VideoCard from "../sections/VideoCard";
import Tilt from "../v2/Tilt";
import Heading from "./Heading";

const tints = ["bg-soft", "bg-[rgb(var(--pista))]", "bg-[rgb(var(--butter))]", "bg-[rgb(var(--berry)/0.35)]"];

/** Portfolio as a film strip that slides sideways while you scroll down (on larger screens). */
export default function FilmStrip({ portfolio }: { portfolio: SiteContent["portfolio"] }) {
  const items = ((portfolio?.items || []).filter((i) => i && i.show !== false) as PortfolioItem[]);
  const wrap = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const [dist, setDist] = useState(0);
  const [wide, setWide] = useState(false);

  useLayoutEffect(() => {
    const measure = () => {
      const isWide = window.matchMedia("(min-width: 768px)").matches;
      setWide(isWide);
      if (track.current) setDist(Math.max(0, track.current.scrollWidth - window.innerWidth));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [items.length]);

  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const x = useSpring(useTransform(scrollYProgress, [0, 1], [0, -dist]), { stiffness: 120, damping: 28, mass: 0.4 });
  const bar = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  const cards = items.map((item, i) => (
    <li key={i} style={wide ? { width: "min(320px, calc((100vh - 330px) * 0.5625))" } : undefined} className={`relative shrink-0 snap-center ${wide ? "" : "w-[72vw] max-w-[320px]"} ${i % 2 ? "md:mt-10" : ""}`}>
      <div aria-hidden className={`absolute -inset-3 -z-10 rounded-[30px] ${tints[i % tints.length]} ${i % 2 ? "rotate-2" : "-rotate-2"}`} />
      <Tilt>
        <div data-cursor="Play">
          <VideoCard item={item} />
        </div>
      </Tilt>
      <p className="mt-5 flex items-baseline gap-3 font-display text-lg italic">
        <span className="text-accent">{String(i + 1).padStart(2, "0")}</span>
        <span className="text-sm not-italic uppercase tracking-[0.14em] text-muted">{item.videoType}</span>
      </p>
    </li>
  ));

  return (
    <section id="work" ref={wrap} aria-labelledby="work-heading" className="relative" style={wide && dist ? { height: `calc(100vh + ${dist}px)` } : undefined}>
      <div className={wide ? "sticky top-0 flex h-screen flex-col justify-center overflow-hidden pt-16" : "py-20"}>
        <div className="container-site mb-8 flex flex-wrap items-end justify-between gap-6">
          <Heading id="work-heading" label="Portfolio" text={portfolio?.heading} />
          <p className="max-w-sm text-muted">{portfolio?.intro}</p>
        </div>
        {wide ? (
          <>
            <motion.ul ref={track} style={{ x }} className="flex w-max items-start gap-12 px-[max(2rem,calc((100vw-1240px)/2+3rem))] pb-8 pt-2">
              {cards}
              <li className="flex w-[260px] shrink-0 items-center">
                <a href="#contact" className="font-display text-4xl italic leading-tight hover:text-accent">
                  Your brand
                  <br />
                  could be next →
                </a>
              </li>
            </motion.ul>
            <div className="container-site">
              <div className="h-1 w-full overflow-hidden rounded-full bg-soft">
                <motion.div className="h-full rounded-full bg-gradient-to-r from-accent to-[rgb(var(--matcha))]" style={{ width: bar }} />
              </div>
            </div>
          </>
        ) : (
          <ul ref={track} className="no-scrollbar flex snap-x snap-mandatory gap-8 overflow-x-auto px-8 pb-6 pt-4">
            {cards}
          </ul>
        )}
      </div>
    </section>
  );
}
