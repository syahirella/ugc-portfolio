"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import type { SiteContent } from "@/lib/types";
import SmartImage from "../ui/SmartImage";
import { Folio, Lines, Rise } from "./motion";

type Step = { title: string; text?: string };

function Holes() {
  return (
    <div aria-hidden className="flex justify-between gap-3 px-3 py-2">
      {Array.from({ length: 14 }).map((_, i) => (
        <span key={i} className="h-3 w-5 shrink-0 rounded-[3px] bg-sk-ivory/85" />
      ))}
    </div>
  );
}

function Frame({ s, i, poster }: { s: Step; i: number; poster?: string }) {
  return (
    <article className="relative w-[min(82vw,440px)] shrink-0 bg-[#1d1416] text-sk-ivory">
      <Holes />
      <div className="relative mx-3 aspect-[4/3] overflow-hidden bg-sk-choco">
        {poster && <SmartImage src={poster} alt="" fill sizes="440px" className="object-cover opacity-55 sepia-[0.35]" />}
        <span className="absolute inset-0 bg-gradient-to-t from-[#1d1416] via-[#1d1416]/30 to-transparent" />
        <span className="absolute left-5 top-4 font-sksans text-[0.55rem] uppercase tracking-[0.3em] text-sk-sakura/80">Scene {String(i + 1).padStart(2, "0")} · Take 1</span>
        <span className="absolute bottom-3 right-5 font-skdisplay text-[6rem] italic leading-none text-sk-sakura/90">{String(i + 1).padStart(2, "0")}</span>
      </div>
      <div className="px-6 pb-4 pt-6">
        <h3 className="font-skdisplay text-[1.9rem] italic leading-tight">{s.title}</h3>
        {s.text && <p className="mt-2 min-h-[3.4em] font-skserif text-[1.12rem] leading-snug text-sk-ivory/70">{s.text}</p>}
      </div>
      <Holes />
    </article>
  );
}

/** "How we'll work" — a strip of film that slides sideways as you scroll. */
export default function Process({ sakura, posters }: { sakura: SiteContent["sakura"]; posters: string[] }) {
  const steps = (sakura?.process || []).filter((p) => p?.title) as Step[];
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0.05, 0.95], ["0%", "-62%"]);
  const reel = useTransform(scrollYProgress, [0, 1], [0, 540]);
  if (!steps.length) return null;
  const heading = (
    <>
      <Folio n="10">The process</Folio>
      <h2 className="mt-6 font-skdisplay text-[clamp(2.8rem,7vw,6rem)] leading-[0.92] tracking-[-0.03em] text-sk-choco">
        <Lines text="From first hello" /> <em className="text-sk-rose"><Lines text="to final edit." delay={0.12} /></em>
      </h2>
    </>
  );
  return (
    <section ref={ref} data-petals="0.3" data-folio="10" data-title="The process" data-bg="#FBF0E8" className="relative lg:h-[300vh]">
      {/* desktop: pinned, horizontal */}
      <div className="sticky top-0 hidden h-screen flex-col justify-center overflow-hidden lg:flex">
        <div className="mx-auto flex w-full max-w-[1440px] items-end justify-between px-10">
          <div>{heading}</div>
          <motion.svg aria-hidden style={{ rotate: reel }} viewBox="0 0 100 100" className="mb-2 h-24 w-24 text-sk-rose">
            <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="2" />
            {[0, 72, 144, 216, 288].map((a) => (
              <circle key={a} cx={50 + 26 * Math.cos((a * Math.PI) / 180)} cy={50 + 26 * Math.sin((a * Math.PI) / 180)} r="10" fill="none" stroke="currentColor" strokeWidth="2" />
            ))}
            <circle cx="50" cy="50" r="5" fill="currentColor" />
          </motion.svg>
        </div>
        <motion.div style={{ x }} className="mt-14 flex gap-0 pl-[max(2.5rem,calc((100vw-1440px)/2+2.5rem))] [filter:drop-shadow(0_40px_50px_rgba(80,56,45,0.35))]">
          {steps.map((s, i) => (
            <Frame key={s.title} s={s} i={i} poster={posters[i % Math.max(1, posters.length)]} />
          ))}
          <div className="flex w-[min(82vw,440px)] shrink-0 items-center justify-center bg-[#1d1416]">
            <span className="font-sksign text-6xl text-sk-sakura">that&rsquo;s a wrap ♡</span>
          </div>
        </motion.div>
      </div>
      {/* phones / tablets: a vertical reel */}
      <div className="px-5 py-28 sm:px-10 lg:hidden">
        {heading}
        <div className="mt-12 flex flex-col items-center">
          {steps.map((s, i) => (
            <Rise key={s.title} delay={0.05}>
              <Frame s={s} i={i} poster={posters[i % Math.max(1, posters.length)]} />
            </Rise>
          ))}
        </div>
      </div>
    </section>
  );
}
