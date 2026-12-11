"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useMotionValue, useSpring, useTransform } from "framer-motion";
import type { PortfolioItem, SiteContent } from "@/lib/types";
import SmartImage from "../ui/SmartImage";
import { usePlayer } from "./Player";
import { Folio, Lines, Rise, ease, easeInOut } from "./motion";

type Entry = { it: PortfolioItem; idx: number };

/** A vertical video card: poster, muted preview on hover, opens the player. */
function Card({ e, n, className = "", sizes = "260px" }: { e: Entry; n: number; className?: string; sizes?: string }) {
  const open = usePlayer();
  const v = useRef<HTMLVideoElement>(null);
  const box = useRef<HTMLButtonElement>(null);
  const [hot, setHot] = useState(false);
  return (
    <motion.figure layout initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.92 }} transition={{ duration: 0.7, ease }} className={className}>
      <button
        ref={box}
        type="button"
        data-sk="Play"
        aria-label={`Play “${e.it.title}”${e.it.brand ? ` for ${e.it.brand}` : ""}`}
        onClick={() => open(e.idx, box.current, v.current?.currentTime || 0)}
        onPointerEnter={(ev) => {
          if (ev.pointerType !== "mouse") return;
          setHot(true);
          v.current?.play().catch(() => {});
        }}
        onPointerLeave={() => {
          setHot(false);
          v.current?.pause();
        }}
        className="group relative block aspect-[9/16] w-full overflow-hidden rounded-[12px] bg-sk-choco/10 shadow-[0_26px_50px_-28px_rgba(80,56,45,0.6)] outline-none focus-visible:ring-2 focus-visible:ring-sk-cherry"
      >
        {e.it.poster && <SmartImage src={e.it.poster} alt="" fill sizes={sizes} className="object-cover transition-transform duration-[1.2s] ease-soft group-hover:scale-[1.04]" />}
        {e.it.video && <video ref={v} src={e.it.video} muted loop playsInline preload="none" className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${hot ? "opacity-100" : "opacity-0"}`} />}
        <span className="absolute inset-0 bg-gradient-to-t from-sk-choco/55 via-transparent to-transparent opacity-80" />
        <span className="absolute left-3 top-3 rounded-full bg-sk-ivory/90 px-2.5 py-1 font-sksans text-[0.5rem] uppercase tracking-[0.24em] text-sk-choco backdrop-blur">{e.it.videoType}</span>
        <span className="absolute bottom-3 left-3 grid h-9 w-9 place-items-center rounded-full bg-sk-ivory/85 text-sk-cherry backdrop-blur transition-transform duration-500 group-hover:scale-110">
          <svg viewBox="0 0 12 12" className="ml-0.5 h-3 w-3" fill="currentColor"><path d="M3 1.6v8.8c0 .5.5.8.9.5l6.6-4.4a.6.6 0 0 0 0-1L3.9 1.1c-.4-.3-.9 0-.9.5Z" /></svg>
        </span>
      </button>
      <figcaption className="mt-3 flex items-baseline gap-3">
        <span className="font-skdisplay text-sm italic text-sk-rose">{String(n).padStart(2, "0")}</span>
        <span>
          <span className="block font-skdisplay text-[1.25rem] italic leading-tight text-sk-choco">{e.it.brand || "Spec work"}</span>
          <span className="mt-0.5 block font-skserif text-[1.02rem] leading-snug text-sk-choco/70">{e.it.title}</span>
        </span>
      </figcaption>
    </motion.figure>
  );
}

/** The featured video inside a 3D smartphone that tilts toward the cursor. */
function Phone({ e }: { e: Entry }) {
  const open = usePlayer();
  const ref = useRef<HTMLDivElement>(null);
  const v = useRef<HTMLVideoElement>(null);
  const seen = useInView(ref, { margin: "-20% 0px" });
  const mx = useSpring(useMotionValue(0), { stiffness: 80, damping: 16 });
  const my = useSpring(useMotionValue(0), { stiffness: 80, damping: 16 });
  const ry = useTransform(mx, [-1, 1], [-22, 4]);
  const rx = useTransform(my, [-1, 1], [8, -6]);
  useEffect(() => {
    const el = v.current;
    if (!el) return;
    if (seen && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) el.play().catch(() => {});
    else el.pause();
  }, [seen, e.idx]);
  return (
    <div
      ref={ref}
      className="relative mx-auto w-[min(72vw,330px)] [perspective:1200px]"
      onPointerMove={(ev) => {
        const r = ref.current?.getBoundingClientRect();
        if (!r || ev.pointerType !== "mouse") return;
        mx.set(((ev.clientX - r.left) / r.width) * 2 - 1);
        my.set(((ev.clientY - r.top) / r.height) * 2 - 1);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
    >
      <motion.div style={{ rotateY: ry, rotateX: rx }} className="relative [transform-style:preserve-3d]">
        {/* phone edge for depth */}
        <div aria-hidden className="absolute inset-0 rounded-[46px] bg-[#3a2a25]" style={{ transform: "translateZ(-10px)" }} />
        <div aria-hidden className="absolute inset-0 rounded-[46px] bg-[linear-gradient(90deg,#e9d3c4,#bfa192,#f3e3d8)]" style={{ transform: "translateZ(-5px)" }} />
        <button
          type="button"
          data-sk="Play"
          onClick={(ev) => open(e.idx, ev.currentTarget.querySelector("video"), v.current?.currentTime || 0)}
          aria-label={`Play “${e.it.title}” with sound`}
          className="relative block w-full rounded-[46px] bg-[#1b1416] p-[3.2%] shadow-[0_60px_90px_-40px_rgba(80,56,45,0.75),inset_0_0_0_2px_rgba(255,255,255,0.08)] outline-none focus-visible:ring-2 focus-visible:ring-sk-cherry"
        >
          <span className="relative block aspect-[9/16] overflow-hidden rounded-[38px] bg-black">
            {e.it.poster && <SmartImage src={e.it.poster} alt="" fill sizes="330px" className="object-cover" />}
            {e.it.video && <video ref={v} key={e.it.video} src={e.it.video} muted loop playsInline preload="none" className="absolute inset-0 h-full w-full object-cover" />}
            <span aria-hidden className="absolute left-1/2 top-[1.6%] h-[3.2%] w-[30%] -translate-x-1/2 rounded-full bg-black" />
            <span aria-hidden className="absolute inset-0 bg-[linear-gradient(120deg,rgba(255,255,255,0.18),transparent_30%)]" />
            <span className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-sk-ivory/85 px-4 py-2 font-sksans text-[0.55rem] uppercase tracking-[0.26em] text-sk-cherry backdrop-blur">▸ Watch with sound</span>
          </span>
        </button>
      </motion.div>
    </div>
  );
}

export default function Archive({ portfolio, items }: { portfolio: SiteContent["portfolio"]; items: PortfolioItem[] }) {
  const entries: Entry[] = items.map((it, idx) => ({ it, idx }));
  const types = Array.from(new Set(items.map((i) => i.videoType?.trim()).filter(Boolean))) as string[];
  const [tab, setTab] = useState("All");
  const shown = tab === "All" ? entries : entries.filter((e) => e.it.videoType?.trim() === tab);
  const [feature, ...rest] = shown;
  const folder = useRef<HTMLDivElement>(null);
  const opened = useInView(folder, { once: true, margin: "-25% 0px" });
  const heading = portfolio?.heading || "The Creative Edit";
  const parts = heading.trim().split(" ");
  const last = parts.length > 1 ? parts.pop()! : "";
  const offsets = ["lg:mt-0", "lg:mt-28", "lg:-mt-6", "lg:mt-20", "lg:mt-6", "lg:mt-32"];

  return (
    <section id="work" data-petals="0.25" data-folio="04" data-title={heading} data-bg="#FBF0E8" className="relative py-28 sm:py-36">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Folio n="04">The archive</Folio>
            <h2 className="mt-6 font-skdisplay text-[clamp(3.2rem,8vw,7.6rem)] leading-[0.88] tracking-[-0.035em] text-sk-choco">
              <Lines text={parts.join(" ")} />{" "}
              {last && (
                <em className="text-sk-rose">
                  <Lines text={last} delay={0.15} />
                </em>
              )}
            </h2>
          </div>
          {portfolio?.intro && (
            <Rise className="lg:col-span-5" delay={0.2}>
              <p className="font-skserif text-[1.4rem] leading-snug text-sk-choco/80">{portfolio.intro}</p>
            </Rise>
          )}
        </div>

        {/* folder */}
        <div ref={folder} className="relative mt-16 [perspective:2200px]">
          {/* tabs = filters */}
          <div role="tablist" aria-label="Filter videos by type" className="sk-noscroll relative z-[2] flex gap-1 overflow-x-auto pl-2 sm:gap-1.5 sm:pl-8">
            {["All", ...types].map((t) => (
              <button
                key={t}
                role="tab"
                type="button"
                aria-selected={tab === t}
                data-sk="Explore"
                onClick={() => setTab(t)}
                className={`relative shrink-0 whitespace-nowrap rounded-t-[14px] px-3.5 pb-3 pt-3 font-sksans text-[0.56rem] uppercase tracking-[0.2em] transition-colors duration-500 sm:px-7 sm:text-[0.6rem] sm:tracking-[0.28em] ${tab === t ? "bg-sk-manila text-sk-choco" : "bg-[#dcc6a8]/70 text-sk-choco/60 hover:bg-[#e3cfb3]"}`}
              >
                {t}
                <span className="ml-1.5 font-skdisplay text-[0.8rem] normal-case italic tracking-normal text-sk-rose">{t === "All" ? items.length : items.filter((i) => i.videoType?.trim() === t).length}</span>
              </button>
            ))}
          </div>

          <div className="relative -mt-px rounded-[4px] rounded-tl-none bg-sk-manila p-5 shadow-[0_50px_90px_-50px_rgba(80,56,45,0.55),inset_0_1px_0_rgba(255,255,255,0.6)] sm:p-10 lg:p-14">
            <div aria-hidden className="sk-paper pointer-events-none absolute inset-0 rounded-[4px] opacity-60" />
            {/* the cover swings open like a book when the folder comes into view */}
            <motion.div
              aria-hidden
              initial={{ rotateY: 0 }}
              animate={opened ? { rotateY: -172, opacity: 0 } : {}}
              transition={{ rotateY: { duration: 1.6, ease: easeInOut, delay: 0.1 }, opacity: { delay: 1.3, duration: 0.4 } }}
              style={{ transformOrigin: "left center" }}
              className="pointer-events-none absolute inset-0 z-[5] flex flex-col justify-between rounded-[4px] bg-[linear-gradient(160deg,#ecdcc4,#e0c9a8)] p-8 shadow-[0_30px_60px_-30px_rgba(80,56,45,0.5)] [backface-visibility:hidden] sm:p-14"
            >
              <span className="font-sksans text-[0.6rem] uppercase tracking-[0.4em] text-sk-choco/60">Archive No. 01 — Brand work</span>
              <span className="font-skdisplay text-[clamp(2.6rem,7vw,6rem)] italic leading-none text-sk-choco/85">{heading}</span>
              <span className="font-skhand text-2xl text-sk-rose">handle with care ♡</span>
            </motion.div>

            <div className="relative grid gap-12 lg:grid-cols-12 lg:gap-10">
              <AnimatePresence mode="popLayout">
                {feature && (
                  <motion.div key={`f${feature.idx}`} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="lg:col-span-5">
                    <Phone e={feature} />
                    <div className="mx-auto mt-8 max-w-[330px] text-center lg:text-left">
                      <p className="font-sksans text-[0.58rem] uppercase tracking-[0.34em] text-sk-rose">No. 01 · Featured · {feature.it.videoType}</p>
                      <p className="mt-2 font-skdisplay text-[2.4rem] italic leading-none text-sk-choco">{feature.it.brand || "Spec work"}</p>
                      <p className="mt-2 font-skserif text-xl text-sk-choco/75">{feature.it.title}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* desktop: staggered editorial spread */}
              <div className="hidden grid-cols-3 gap-x-8 gap-y-10 lg:col-span-7 lg:grid">
                <AnimatePresence mode="popLayout">
                  {rest.map((e, k) => (
                    <Card key={e.idx} e={e} n={k + 2} className={offsets[k % offsets.length]} />
                  ))}
                </AnimatePresence>
              </div>
              {/* phones: a swipeable gallery */}
              {rest.length > 0 && (
                <div className="sk-noscroll -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-2 sm:-mx-10 sm:px-10 lg:hidden">
                  {rest.map((e, k) => (
                    <Card key={e.idx} e={e} n={k + 2} sizes="60vw" className="w-[60vw] max-w-[260px] shrink-0 snap-center" />
                  ))}
                </div>
              )}
            </div>
            {rest.length > 0 && <p className="mt-6 text-center font-skhand text-xl text-sk-rose lg:hidden">swipe for more →</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
