"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import type { PortfolioItem } from "@/lib/types";
import SmartImage from "../ui/SmartImage";
import { usePlayer } from "./Player";
import { Folio, Lines, Rise } from "./motion";

type Entry = { it: PortfolioItem; idx: number };

/**
 * Featured campaigns. Only the facts that are actually filled in (in the
 * editor) are shown, so nothing is ever invented. Brand + format always exist.
 */
function Case({ e, n, flip }: { e: Entry; n: number; flip: boolean }) {
  const open = usePlayer();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["9%", "-9%"]);
  const clip = useTransform(scrollYProgress, [0.05, 0.35], ["inset(18% 14% 18% 14% round 160px)", "inset(0% 0% 0% 0% round 200px)"]);
  const it = e.it;
  const rows = [
    ["Brand", it.brand],
    ["Format", [it.videoType, "Vertical video (9:16)"].filter(Boolean).join(" · ")],
    ["Objective", it.objective],
    ["Creative direction", it.direction],
    ["My role", it.role],
    ["Deliverables", it.deliverables],
  ].filter(([, v]) => v && String(v).trim()) as [string, string][];
  return (
    <article ref={ref} className="grid items-center gap-10 border-t border-sk-ivory/15 py-16 first:border-t-0 lg:grid-cols-12 lg:gap-16 lg:py-24">
      <div className={`relative lg:col-span-5 ${flip ? "lg:order-2 lg:col-start-8" : ""}`}>
        <motion.button
          type="button"
          data-sk="Play"
          aria-label={`Play the ${it.brand || ""} campaign video`}
          onClick={(ev) => open(e.idx, ev.currentTarget)}
          style={{ clipPath: clip }}
          className="group relative mx-auto block aspect-[9/16] w-[min(70vw,360px)] overflow-hidden bg-sk-choco/40 outline-none focus-visible:ring-2 focus-visible:ring-sk-sakura"
        >
          <motion.span style={{ y }} className="absolute inset-[-10%] block">
            {it.poster && <SmartImage src={it.poster} alt="" fill sizes="360px" className="object-cover transition-transform duration-[1.4s] group-hover:scale-105" />}
          </motion.span>
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid h-16 w-16 place-items-center rounded-full border border-sk-ivory/60 bg-sk-ivory/15 text-sk-ivory backdrop-blur-md transition-transform duration-500 group-hover:scale-110">
              <svg viewBox="0 0 12 12" className="ml-1 h-4 w-4" fill="currentColor"><path d="M3 1.6v8.8c0 .5.5.8.9.5l6.6-4.4a.6.6 0 0 0 0-1L3.9 1.1c-.4-.3-.9 0-.9.5Z" /></svg>
            </span>
          </span>
        </motion.button>
        <span aria-hidden className={`pointer-events-none absolute -top-10 font-skdisplay text-[9rem] italic leading-none text-sk-sakura/15 ${flip ? "right-0" : "left-0"}`}>{String(n).padStart(2, "0")}</span>
      </div>
      <div className={`lg:col-span-6 ${flip ? "lg:order-1 lg:col-start-1" : "lg:col-start-7"}`}>
        <p className="font-sksans text-[0.6rem] uppercase tracking-[0.36em] text-sk-sakura/80">Case study {String(n).padStart(2, "0")}</p>
        <h3 className="mt-4 font-skdisplay text-[clamp(2.4rem,5vw,4.2rem)] italic leading-[0.95] text-sk-ivory">
          <Lines text={it.title || it.brand || "Campaign"} />
        </h3>
        <dl className="mt-10 divide-y divide-sk-ivory/12 border-y border-sk-ivory/12">
          {rows.map(([k, v], i) => (
            <Rise key={k} delay={i * 0.06} className="grid gap-1 py-4 sm:grid-cols-[11rem_1fr] sm:gap-6">
              <dt className="font-sksans text-[0.58rem] uppercase tracking-[0.3em] text-sk-sakura/70 sm:pt-1.5">{k}</dt>
              <dd className="whitespace-pre-line font-skserif text-[1.2rem] leading-snug text-sk-ivory/90">{v}</dd>
            </Rise>
          ))}
        </dl>
        {it.results?.trim() && (
          <Rise delay={0.2} className="mt-8 rounded-[22px] border border-sk-sakura/25 bg-sk-ivory/[0.06] p-6 backdrop-blur-sm">
            <p className="font-sksans text-[0.58rem] uppercase tracking-[0.3em] text-sk-sakura/80">Results</p>
            <p className="mt-2 whitespace-pre-line font-skdisplay text-[1.7rem] italic leading-tight text-sk-ivory">{it.results}</p>
          </Rise>
        )}
      </div>
    </article>
  );
}

export default function Cases({ items }: { items: PortfolioItem[] }) {
  const featured = items.map((it, idx) => ({ it, idx })).filter((e) => e.it.featured);
  if (!featured.length) return null;
  return (
    <section data-petals="0.15" data-folio="05" data-title="Featured campaigns" data-bg="#722F37" className="relative overflow-hidden py-28 text-sk-ivory sm:py-36">
      <div aria-hidden className="pointer-events-none absolute -right-40 top-20 h-[560px] w-[560px] rounded-full bg-sk-rose/40 blur-[140px]" />
      <div className="relative mx-auto max-w-[1280px] px-5 sm:px-10">
        <Folio n="05" light>
          Featured campaigns
        </Folio>
        <h2 className="mt-6 max-w-4xl font-skdisplay text-[clamp(2.8rem,7vw,6.2rem)] leading-[0.92] tracking-[-0.03em]">
          <Lines text="Behind the" /> <em className="text-sk-sakura"><Lines text="campaign." delay={0.15} /></em>
        </h2>
        <div className="mt-10">
          {featured.map((e, i) => (
            <Case key={e.idx} e={e} n={i + 1} flip={i % 2 === 1} />
          ))}
        </div>
      </div>
    </section>
  );
}
