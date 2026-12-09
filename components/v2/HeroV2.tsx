"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import type { PortfolioItem, SiteContent } from "@/lib/types";
import SmartImage from "../ui/SmartImage";
import { ArrowIcon, PauseIcon, PlayIcon } from "../ui/Icons";
import Magnetic from "./Magnetic";
import SpinBadge from "./SpinBadge";

const ease = [0.22, 1, 0.36, 1] as const;

function PhoneCard({ src, className, delay, rotate }: { src?: string | null; className: string; delay: number; rotate: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 60, rotate: 0 }}
      animate={{ opacity: 1, y: 0, rotate }}
      transition={{ duration: 1.1, delay, ease }}
      className={`absolute aspect-[9/16] overflow-hidden rounded-[24px] border-[5px] border-bg bg-soft shadow-[0_30px_60px_-25px_rgb(var(--ink)/0.5)] ${className}`}
    >
      {src && <SmartImage src={src} alt="" fill sizes="220px" className="object-cover" />}
    </motion.div>
  );
}

export default function HeroV2({ hero, work }: { hero: SiteContent["hero"]; work: PortfolioItem[] }) {
  const h = hero || {};
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);

  // Mouse parallax for the floating phones and glow.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 20 });
  const sy = useSpring(my, { stiffness: 60, damping: 20 });
  const farX = useTransform(sx, (v) => v * -28);
  const farY = useTransform(sy, (v) => v * -18);
  const nearX = useTransform(sx, (v) => v * 14);
  const nearY = useTransform(sy, (v) => v * 10);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || prefersReduced) v.pause();
    else v.play().catch(() => {});
  }, [reduce, h.video]);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  const name = h.name || "Your Name";
  const posters = work.map((w) => w.poster).filter(Boolean) as string[];

  return (
    <section
      aria-label="Introduction"
      className="relative overflow-hidden pb-10 pt-28 sm:pt-32"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        mx.set(e.clientX / window.innerWidth - 0.5);
        my.set(e.clientY / window.innerHeight - 0.5);
      }}
    >
      {/* Moving colour glows */}
      <motion.div aria-hidden style={{ x: farX, y: farY }} className="pointer-events-none absolute -right-32 -top-32 h-[560px] w-[560px] rounded-full bg-soft blur-3xl" />
      <motion.div aria-hidden style={{ x: nearX, y: nearY }} className="pointer-events-none absolute -left-40 top-1/3 h-[420px] w-[420px] rounded-full bg-accent/25 blur-3xl" />
      <motion.div aria-hidden style={{ x: farX, y: nearY }} className="pointer-events-none absolute bottom-0 left-1/2 h-[300px] w-[300px] -translate-x-1/2 rounded-full bg-deep/10 blur-3xl" />

      <div className="container-site relative text-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease }}
          className="mx-auto inline-flex items-center gap-2.5 rounded-full border border-ink/10 bg-bg/70 px-4 py-2 text-[0.7rem] font-medium uppercase tracking-[0.16em] text-ink/75 backdrop-blur"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent/60 motion-reduce:hidden" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
          Open for collaborations
        </motion.p>

        {/* Name, letter by letter */}
        <h1 aria-label={name} className="mt-6 font-display text-[clamp(4.2rem,19vw,13rem)] leading-[0.85]">
          {Array.from(name).map((ch, i) => (
            <motion.span
              key={i}
              aria-hidden
              initial={{ opacity: 0, y: "0.4em", rotate: 6 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ duration: 0.9, delay: 0.1 + i * 0.045, ease }}
              className={`inline-block ${ch === " " ? "w-[0.25em]" : ""}`}
            >
              <span className={`hero-letter inline-block ${i % 4 === 3 ? "italic text-accent" : ""}`}>{ch}</span>
            </motion.span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.5, ease }}
          className="eyebrow mx-auto mt-6 max-w-2xl leading-relaxed"
        >
          {h.eyebrow}
        </motion.p>
      </div>

      {/* Floating phones */}
      <div className="relative mx-auto mt-12 h-[440px] w-full max-w-[760px] sm:mt-14 sm:h-[540px]">
        <motion.div style={{ x: farX, y: farY }} className="absolute inset-0">
          <PhoneCard src={posters[0]} rotate={-9} delay={0.35} className="left-[4%] top-[12%] w-[34%] sm:left-[12%] sm:w-[200px]" />
          <PhoneCard src={posters[1]} rotate={8} delay={0.45} className="right-[4%] top-[16%] w-[34%] sm:right-[12%] sm:w-[200px]" />
        </motion.div>
        <motion.div style={{ x: nearX, y: nearY }} className="absolute inset-0 flex justify-center">
          <motion.div
            initial={{ opacity: 0, y: 70 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.25, ease }}
            className="relative aspect-[9/16] h-fit w-[50%] sm:w-[270px]"
          >
            <div className="relative h-full w-full overflow-hidden rounded-[28px] border-[6px] border-bg bg-soft shadow-[0_40px_80px_-30px_rgb(var(--ink)/0.6)]" data-cursor={playing ? "Pause" : "Play"} onClick={toggle}>
              {h.video && (
                <video
                  ref={videoRef}
                  className="absolute inset-0 h-full w-full object-cover"
                  src={h.video}
                  muted
                  loop
                  playsInline
                  preload="auto"
                  aria-label={h.videoDescription || "Showreel"}
                  onPlaying={() => {
                    setPlaying(true);
                    setStarted(true);
                  }}
                  onPause={() => setPlaying(false)}
                />
              )}
              {h.poster && (
                <SmartImage src={h.poster} alt="" fill priority sizes="270px" className={`object-cover transition-opacity duration-700 ${started ? "opacity-0" : "opacity-100"}`} />
              )}
              {h.video && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggle();
                  }}
                  aria-label={playing ? "Pause showreel" : "Play showreel"}
                  className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full bg-bg/85 text-ink backdrop-blur"
                >
                  {playing ? <PauseIcon className="h-4 w-4" /> : <PlayIcon className="h-4 w-4" />}
                </button>
              )}
            </div>
            <SpinBadge text="UGC creator ✦ content creator ✦ " className="absolute -bottom-8 -right-10 sm:-right-16" />
          </motion.div>
        </motion.div>
      </div>

      <div className="container-site relative mt-16 text-center sm:mt-10">
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.6, ease }}
          className="mx-auto max-w-xl font-display text-2xl leading-snug sm:text-3xl"
        >
          {h.headline}
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.7, ease }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <Magnetic>
            <a href="#contact" className="btn-primary group">
              {h.ctaLabel || "Work with me"}
              <ArrowIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </a>
          </Magnetic>
          {h.secondaryCtaLabel && (
            <Magnetic>
              <a href="#work" className="btn-ghost bg-bg/60 backdrop-blur">
                {h.secondaryCtaLabel}
              </a>
            </Magnetic>
          )}
        </motion.div>
        <p className="mt-6 text-sm text-muted">
          {[h.handle, h.location && `Based in ${h.location}`].filter(Boolean).join("  ·  ")}
        </p>
      </div>
    </section>
  );
}
