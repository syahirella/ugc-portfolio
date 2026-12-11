"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import type { SiteContent, StatItem } from "@/lib/types";
import { Caps, Count, Lines, Rise } from "./ui";

function Word({ word, i, n, p }: { word: string; i: number; n: number; p: MotionValue<number> }) {
  const start = i / n;
  const o = useTransform(p, [start * 0.8, start * 0.8 + 0.2], [0.14, 1]);
  return (
    <motion.span style={{ opacity: o }} className="inline-block">
      {word}&nbsp;
    </motion.span>
  );
}

/** "Stop blending in / Start standing out", then the bio lights up word by word as you scroll, then the numbers. */
export default function Statement({ site }: { site: SiteContent }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 55%"] });
  const bio = (site.about?.bio || "").split(/\n+/).filter(Boolean);
  const text = bio[1] || bio[0] || site.portfolio?.intro || "";
  const words = text.split(" ");
  const stats = (site.stats?.items || []).filter((s) => s?.value) as StatItem[];

  const head = useRef<HTMLDivElement>(null);
  const { scrollYProgress: hp } = useScroll({ target: head, offset: ["start end", "end start"] });
  const spread = useTransform(hp, [0, 0.5], ["-0.02em", "0.02em"]);
  const tilt = useTransform(hp, [0, 0.5, 1], [-6, 0, 4]);

  return (
    <section className="relative overflow-hidden bg-lx-cream py-28 sm:py-36">
      <div ref={head} className="mx-auto max-w-[1100px] px-6 text-center sm:px-10">
        <Rise>
          <span className="inline-block rotate-[-2deg] border border-lx-espresso/70 bg-lx-ivory px-6 py-2 font-lxsans text-[clamp(0.9rem,2.4vw,1.35rem)] font-normal uppercase tracking-[0.3em] text-lx-espresso shadow-[4px_4px_0_rgba(179,134,139,0.35)]">
            Stop blending in
          </span>
        </Rise>
        <motion.p style={{ letterSpacing: spread }} className="mt-6 font-lxserif text-[clamp(3rem,9vw,7.5rem)] font-light leading-[0.95] text-lx-espresso">
          <Lines text="Start" />{" "}
          <motion.span style={{ rotate: tilt }} className="inline-block font-lxscript text-lx-mauve">
            <Lines text="standing out" delay={0.15} />
          </motion.span>
        </motion.p>
      </div>

      {text && (
        <div ref={ref} className="mx-auto mt-24 max-w-[980px] px-6 sm:px-10">
          <p className="text-center font-lxserif text-[clamp(1.7rem,3.6vw,2.9rem)] font-light leading-[1.25] text-lx-espresso">
            {words.map((w, i) => (
              <Word key={i} word={w} i={i} n={words.length} p={scrollYProgress} />
            ))}
          </p>
        </div>
      )}

      {stats.length > 0 && site.stats?.enabled !== false && (
        <div className="mx-auto mt-28 max-w-[1240px] px-6 sm:px-10">
          <Rise className="mb-12 text-center">
            <Caps className="text-lx-mocha">{site.stats?.heading || "Beyond the visuals"}</Caps>
          </Rise>
          <div className="grid grid-cols-2 border-t border-lx-espresso/15 lg:grid-cols-4">
            {stats.map((s, i) => (
              <Rise key={i} delay={i * 0.1} className={`border-b border-lx-espresso/15 px-4 py-10 text-center sm:px-8 ${i % 2 ? "border-l" : ""} ${i > 0 ? "lg:border-l" : ""}`}>
                <p className="font-lxserif text-[clamp(3rem,6vw,4.8rem)] font-light leading-none text-lx-espresso">
                  <Count value={s.value || ""} />
                </p>
                <p className="mx-auto mt-4 max-w-[16rem] font-lxsans text-[0.66rem] uppercase leading-relaxed tracking-[0.26em] text-lx-mocha">{s.label}</p>
                {s.note && <p className="mt-2 font-lxserif text-base italic text-lx-mocha/80">{s.note}</p>}
              </Rise>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
